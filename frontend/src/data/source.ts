// Fonte de dados da interface. Fase 1: GitHubDataSource (repositório de dados privado).
// Fase 5: uma ApiDataSource com a mesma interface, sobre o backend próprio.

import { zipSync } from "fflate";
import YAML from "yaml";
import {
  ACCESS_FILE,
  type AccessEntry,
  type AccessState,
  accessState,
  parseAccesses,
  stringifyAccesses,
} from "../lib/access";
import {
  type AnnotationFile,
  parseAnnotations,
  readLocalAnnotations,
  stringifyAnnotations,
  writeLocalAnnotations,
} from "../lib/annotations";
import { sha256Hex } from "../lib/files";
import { guestTrailer } from "../lib/invite";
import { slugify } from "../lib/normalize";
import {
  type OtherPractice,
  PRACTICE_DIR,
  type PracticeFile,
  parsePractice,
  readLocalPractice,
  stringifyPractice,
  writeLocalPractice,
} from "../lib/practice";
import { needsProcessing } from "../lib/processing";
import { type Capabilities, FULL, READ_AND_DOWNLOAD, rankCapabilities, writes } from "../lib/ranks";
import type { AccountSession } from "./accounts";
import { getCached, putCached } from "./cache";
import { type GitHubClient, GitHubError, type RepoInfo, type WorkflowRun } from "./github/client";
import { type Change, commitChanges, type RepoRef } from "./github/commit";
import { type GuestInfo, guestName } from "./session";
import type { CatalogBundle, IndexManifest } from "./types";

export const INDICES_BRANCH = "indices";
export const APP_REPOSITORY = { owner: "Knowledge-Nexus", name: "knowledge-nexus.github.io" };

/** Worker do Cloudflare R2 onde ficam os originais (vazio desactiva). */
export const STORAGE_URL: string =
  (import.meta.env.VITE_STORAGE_URL as string | undefined) ??
  "https://nexus-ficheiros.nightmareftw.workers.dev";
const ORIGINAL_PATH = /^originais\/[0-9a-f]{2}\/([0-9a-f]{64})(?:\.[^/]*)?$/;

/**
 * A API do GitHub recusa blobs grandes ("input too large"). Acima disto, o ficheiro vai em
 * partes (`<nome>.nexus-part-0001`…) com um manifesto `<nome>.nexus-parts.yaml`; o motor
 * junta-as e confirma o SHA-256 (nexus.pipeline.run._intake_parts).
 */
export const UPLOAD_PART_BYTES = 10 * 1024 * 1024;

export function splitUpload(path: string, entry: UploadEntry): Change[] {
  const bytes = entry.bytes!;
  if (bytes.length <= UPLOAD_PART_BYTES) return [{ path, content: bytes }];
  const count = Math.ceil(bytes.length / UPLOAD_PART_BYTES);
  const changes: Change[] = [];
  for (let i = 0; i < count; i++) {
    changes.push({
      path: `${path}.nexus-part-${String(i + 1).padStart(4, "0")}`,
      content: bytes.subarray(i * UPLOAD_PART_BYTES, (i + 1) * UPLOAD_PART_BYTES),
    });
  }
  changes.push({
    path: `${path}.nexus-parts.yaml`,
    content: YAML.stringify({
      path: entry.relativePath,
      size: bytes.length,
      sha256: entry.sha256,
      parts: count,
    }),
  });
  return changes;
}

/**
 * A API do GitHub limita os pedidos que criam conteúdo (cerca de 80 por minuto e 500 por
 * hora): centenas de ficheiros, um blob cada, esbarram nesse limite ("Failed to fetch").
 * A partir de `LOTE_MIN_FILES` ficheiros, o envio vai em lotes zip (`_lote-NNN.nexus-lote.zip`,
 * em partes se forem grandes); o motor abre-os como se os ficheiros tivessem vindo um a um
 * (nexus.pipeline.lotes).
 */
export const LOTE_MIN_FILES = 20;
export const LOTE_MAX_BYTES = 60 * 1024 * 1024;

const refYaml = (entry: UploadEntry) =>
  YAML.stringify({ sha256: entry.sha256, path: entry.relativePath });

export async function buildLotes(entries: UploadEntry[], base: string): Promise<Change[]> {
  const encoder = new TextEncoder();
  const changes: Change[] = [];
  let files: Record<string, [Uint8Array, { level: 0 }]> = {};
  let size = 0;
  let count = 0;
  const flush = async () => {
    if (Object.keys(files).length === 0) return;
    count += 1;
    // Sem compressão: PDFs, imagens e Office já vêm comprimidos, e é muito mais rápido.
    const zip = zipSync(files);
    const name = `_lote-${String(count).padStart(3, "0")}.nexus-lote.zip`;
    changes.push(
      ...splitUpload(`${base}/${name}`, {
        relativePath: name,
        sha256: await sha256Hex(zip),
        bytes: zip,
      }),
    );
    files = {};
    size = 0;
  };
  for (const entry of entries) {
    const name = entry.bytes ? entry.relativePath : `${entry.relativePath}.ref.yaml`;
    const data = entry.bytes ?? encoder.encode(refYaml(entry));
    if (size > 0 && size + data.length > LOTE_MAX_BYTES) await flush();
    files[name] = [data, { level: 0 }];
    size += data.length;
  }
  await flush();
  return changes;
}

export interface UploadEntry {
  relativePath: string;
  sha256: string;
  bytes?: Uint8Array; // ausente = conteúdo já existe no repositório (envia-se só referência)
}

/** Opções de um envio (`.nexus-opcoes.yaml` na pasta do lote; `pipeline/intake.py`). */
export interface UploadOptions {
  /** Abrir os arquivos que se guardariam inteiros (o .rar) e tratar cada ficheiro. */
  openArchives?: boolean;
  /** «Enviar como conjunto»: o nome do conjunto onde ficam todos os ficheiros do envio. */
  bundle?: string;
}

/** O conteúdo de `.nexus-opcoes.yaml` (nada quando não há opções). */
export function uploadOptionsYaml(options: UploadOptions): string | null {
  const data: Record<string, unknown> = {};
  if (options.openArchives) data.open_archives = true;
  const bundle = options.bundle?.trim();
  if (bundle) data.bundle = bundle;
  return Object.keys(data).length ? YAML.stringify(data) : null;
}

export const UPLOAD_OPTIONS_FILE = ".nexus-opcoes.yaml";

export interface DataSource {
  readonly repo: RepoRef;
  readonly login: string;
  manifest(): Promise<IndexManifest | null>;
  indexFile(name: string, sha256: string): Promise<Uint8Array>;
  pageText(sha256: string, page: number): Promise<string>;
  binary(path: string): Promise<Uint8Array>;
  /**
   * Bytes [begin, end) de um ficheiro, se o armazenamento aceitar pedidos parciais (PDFs
   * grandes abrem sem os descarregar inteiros); null se não aceitar.
   */
  binaryRange?(path: string, begin: number, end: number): Promise<Uint8Array | null>;
  /** As marcas de leitura de quem tem a sessão aberta (só dessa pessoa). */
  annotations(docId: string): Promise<AnnotationFile | null>;
  saveAnnotations(file: AnnotationFile): Promise<void>;
  /** As resoluções do modo de programação de quem tem a sessão aberta. */
  practice(docId: string): Promise<PracticeFile | null>;
  /** As resoluções ficam só neste browser ou na conta (quem só pode ver, material público). */
  readonly savesPracticeLocally: boolean;
  savePractice(file: PracticeFile): Promise<void>;
  /** As resoluções das outras pessoas com acesso (vazio no material público). */
  otherPractice(docId: string): Promise<OtherPractice[]>;
  upload(
    entries: UploadEntry[],
    batch: string,
    onProgress?: (done: number, total: number) => void,
    options?: UploadOptions,
  ): Promise<string>;
  /** «Tentar de novo» nas notificações: marca os itens de `_erros/` (pelo `.log`) para o
   * motor os devolver ao depósito e os processar outra vez. */
  retryFailed(logs: string[]): Promise<string>;
  patchDocument(
    id: string,
    patch: (doc: Record<string, unknown>) => void,
    message: string,
  ): Promise<string>;
  /** Vários documentos num só commit (ex.: confirmar um grupo em "A rever"). */
  patchDocuments(
    patches: { id: string; patch: (doc: Record<string, unknown>) => void }[],
    message: string,
  ): Promise<string>;
  patchUser(update: (user: Record<string, unknown>) => void): Promise<string>;
  /** Banco de perguntas: confirmar, rejeitar ou desfazer (`null`) a decisão sobre perguntas
   * de um enunciado (pelo número), num só commit. */
  reviewQuestions(
    sha256: string,
    labels: string[],
    status: "confirmed" | "rejected" | null,
  ): Promise<string>;
  catalogRequest(bundle: CatalogBundle, message: string): Promise<string>;
  runs(): Promise<WorkflowRun[]>;
  /**
   * Há alterações que os índices (construídos a partir de `builtFrom`) ainda não têm? Só
   * contam as que o processamento trata (não as marcas de leitura nem os acessos). null se
   * não for possível saber (ex.: o commit dos índices já não existe).
   */
  lag?(builtFrom: string): Promise<IndexLag | null>;
  structureReady(): Promise<boolean>;
  scaffold(): Promise<string>;
}

export interface IndexLag {
  /** O último commit do ramo dos dados. */
  head: string;
  /** Há alterações por processar entre os índices e esse commit. */
  pending: boolean;
}

export function nowIso(): string {
  return new Date().toISOString().replace(/\.\d{3}Z$/, "Z");
}

const pad = (n: number) => String(n).padStart(4, "0");

export function yamlUpdate(
  mutate: (data: Record<string, unknown>) => void,
  fallback?: () => Record<string, unknown>,
) {
  return (current: string | null): string | null => {
    const data = current
      ? (YAML.parse(current) as Record<string, unknown>)
      : fallback
        ? fallback()
        : null;
    if (!data) throw new Error("registo inexistente");
    mutate(data);
    return YAML.stringify(data, { lineWidth: 100 });
  };
}

export class GitHubDataSource implements DataSource {
  constructor(
    readonly client: GitHubClient,
    readonly repo: RepoRef,
    readonly login: string,
    readonly info?: RepoInfo,
    /** Quem entrou com um código de acesso temporário (vai nas mensagens dos commits). */
    readonly guest?: GuestInfo,
    /** Quem entrou com uma conta (os pedidos passam pelo Worker, que impõe o papel). */
    readonly account?: AccountSession,
  ) {}

  /** O que esta sessão pode fazer: o nível da conta, o código de acesso ou tudo (o dono). */
  get capabilities(): Capabilities {
    if (this.account) return rankCapabilities(this.account.user.access);
    if (this.guest?.scope === "read") return READ_AND_DOWNLOAD;
    return FULL;
  }

  /**
   * Não grava nada: código «só ver e descarregar» (o token só tem leitura) ou conta de
   * Observador ou Leitor (o Worker recusa as escritas).
   */
  get viewOnly(): boolean {
    return !writes(this.capabilities);
  }

  /** O dono, com o token dele do GitHub (nem código de acesso nem conta). */
  get isOwner(): boolean {
    return !this.guest && !this.account;
  }

  /** Para quem entrou com conta: como está agora (o dono pode ter mudado o papel). */
  async accountAccess(): Promise<AccountSession["user"] | null> {
    if (!this.account) return null;
    return (await this.account.api.me(this.account.token)).user;
  }

  /** O registo dos acessos temporários (`acessos.yaml`); vazio se ainda não existir. */
  async accesses(): Promise<AccessEntry[]> {
    try {
      return parseAccesses(
        await this.client.rawText(this.repo.owner, this.repo.name, ACCESS_FILE, this.repo.branch),
      );
    } catch (error) {
      if (error instanceof GitHubError && error.status === 404) return [];
      throw error;
    }
  }

  /** Altera o registo dos acessos num commit (sobre a versão mais recente). */
  patchAccesses(update: (entries: AccessEntry[]) => AccessEntry[], message: string) {
    return this.commit(
      [
        {
          path: ACCESS_FILE,
          update: (current) => stringifyAccesses(update(parseAccesses(current))),
        },
      ],
      message,
    );
  }

  /**
   * Para quem entrou com um código: o estado do acesso no registo. Um código que não está no
   * registo (feito antes da gestão de acessos) ou um registo que não se consegue ler contam
   * como activos: o corte a sério é apagar o token no GitHub.
   */
  async guestAccess(): Promise<{ state: AccessState; entry?: AccessEntry }> {
    const fingerprint = this.guest?.token_sha256;
    if (!fingerprint) return { state: "active" };
    let entries: AccessEntry[];
    try {
      entries = await this.accesses();
    } catch {
      return { state: "active" };
    }
    const entry = entries.find((e) => e.token_sha256 === fingerprint);
    // O dono pode ter mudado o nome: passa a valer nos commits e na faixa.
    if (entry?.name && this.guest) this.guest.label = entry.name;
    return entry ? { state: accessState(entry), entry } : { state: "active" };
  }

  /** Um commit; com acesso temporário, a mensagem diz quem o fez. */
  private commit(
    changes: Change[],
    message: string,
    maxAttempts?: number,
    onProgress?: (done: number, total: number) => void,
  ): Promise<string> {
    if (this.viewOnly) return Promise.reject(new Error("acesso só para ver e descarregar"));
    // Com conta, é o Worker que acrescenta quem fez o commit (não depende da interface).
    const signed = this.guest ? `${message}\n\n${guestTrailer(guestName(this.guest))}` : message;
    return commitChanges(this.client, this.repo, changes, signed, maxAttempts, onProgress);
  }

  async manifest(): Promise<IndexManifest | null> {
    try {
      const text = await this.client.rawText(
        this.repo.owner,
        this.repo.name,
        "manifest.json",
        INDICES_BRANCH,
      );
      return JSON.parse(text) as IndexManifest;
    } catch (error) {
      if (error instanceof GitHubError && (error.status === 404 || error.status === 409))
        return null;
      throw error;
    }
  }

  async indexFile(name: string, sha256: string): Promise<Uint8Array> {
    const cached = await getCached(sha256);
    if (cached) return cached;
    const bytes = await this.client.raw(this.repo.owner, this.repo.name, name, INDICES_BRANCH);
    await putCached(sha256, bytes);
    return bytes;
  }

  async pageText(sha256: string, page: number): Promise<string> {
    return this.client.rawText(
      this.repo.owner,
      this.repo.name,
      `texto/${sha256}/paginas/${pad(page)}.md`,
      this.repo.branch,
    );
  }

  async binary(path: string): Promise<Uint8Array> {
    const sha = ORIGINAL_PATH.exec(path)?.[1];
    if (sha && STORAGE_URL) {
      try {
        const stored = await this.client.storedBlob(
          STORAGE_URL,
          this.repo.owner,
          this.repo.name,
          sha,
        );
        if (stored) return stored;
      } catch {
        // Worker indisponível: o original ainda pode estar no repositório.
      }
    }
    return this.client.raw(this.repo.owner, this.repo.name, path, this.repo.branch);
  }

  async binaryRange(path: string, begin: number, end: number): Promise<Uint8Array | null> {
    const sha = ORIGINAL_PATH.exec(path)?.[1];
    if (!sha || !STORAGE_URL) return null;
    let lastError: unknown;
    for (let attempt = 0; attempt < 3; attempt++) {
      try {
        return await this.client.storedRange(
          STORAGE_URL,
          this.repo.owner,
          this.repo.name,
          sha,
          begin,
          end,
        );
      } catch (error) {
        lastError = error;
        await new Promise((resolve) => setTimeout(resolve, 500 * 2 ** attempt));
      }
    }
    if (begin === 0) return null; // o primeiro pedido falhou: descarrega-se tudo
    throw lastError;
  }

  /**
   * Pasta das marcas de quem está na sessão. Quem entra com um código de acesso usa o token
   * do dono, por isso fica numa pasta própria (nome + início do SHA-256 do token).
   */
  get annotationsDir(): string {
    if (this.account) return `anotacoes/contas/${this.account.user.id}`;
    if (!this.guest) return `anotacoes/${this.login}`;
    const fingerprint = this.guest.token_sha256?.slice(0, 8);
    const name = slugify(this.guest.name, 30);
    return `anotacoes/convidados/${fingerprint ? `${name}-${fingerprint}` : name}`;
  }

  /** Com «só ver e descarregar», as marcas ficam só no browser de quem lê. */
  private localAnnotationsKey(docId: string): string {
    return `nexus.marcas.${this.repo.owner}/${this.repo.name}.${this.annotationsDir}.${docId}`;
  }

  async annotations(docId: string): Promise<AnnotationFile | null> {
    // Com conta, as marcas são da pessoa e ficam nas contas (não no repositório).
    if (this.account)
      return parseAnnotations(await this.account.api.marks(this.account.token, docId));
    if (this.viewOnly) return readLocalAnnotations(this.localAnnotationsKey(docId));
    try {
      return parseAnnotations(
        await this.client.rawText(
          this.repo.owner,
          this.repo.name,
          `${this.annotationsDir}/${docId}.json`,
          this.repo.branch,
        ),
      );
    } catch (error) {
      if (error instanceof GitHubError && error.status === 404) return null;
      throw error;
    }
  }

  async saveAnnotations(file: AnnotationFile): Promise<void> {
    if (this.account) {
      await this.account.api.saveMarks(
        this.account.token,
        file.document,
        stringifyAnnotations(file),
      );
      return;
    }
    if (this.viewOnly) {
      writeLocalAnnotations(this.localAnnotationsKey(file.document), file);
      return;
    }
    await this.commit(
      [
        {
          path: `${this.annotationsDir}/${file.document}.json`,
          content: stringifyAnnotations(file),
        },
      ],
      `marcas de leitura: ${file.document}`,
    );
  }

  /**
   * O nome do ficheiro das resoluções de quem tem a sessão aberta: o login do dono, o código
   * de acesso (nome + início do SHA-256 do token) ou a conta.
   */
  get practiceWho(): string {
    if (this.account) return `conta-${this.account.user.id}`;
    if (!this.guest) return this.login;
    return `convidado-${this.annotationsDir.split("/").at(-1)}`;
  }

  get savesPracticeLocally(): boolean {
    return this.viewOnly;
  }

  private get practiceAuthor(): string {
    if (this.account) return this.account.user.name;
    if (this.guest) return guestName(this.guest);
    return this.login;
  }

  private practicePath(docId: string): string {
    return `${PRACTICE_DIR}/${docId}/${this.practiceWho}.json`;
  }

  private get practiceLocalKey(): string {
    return `nexus.programar.${this.repo.owner}/${this.repo.name}.${this.practiceWho}`;
  }

  async practice(docId: string): Promise<PracticeFile | null> {
    // Quem não grava no repositório: na conta (Observador, Leitor) ou só neste browser.
    if (this.viewOnly) {
      if (this.account)
        return parsePractice(
          await this.account.api.marks(this.account.token, `programar.${docId}`),
        );
      return readLocalPractice(`${this.practiceLocalKey}.${docId}`);
    }
    try {
      return parsePractice(
        await this.client.rawText(
          this.repo.owner,
          this.repo.name,
          this.practicePath(docId),
          this.repo.branch,
        ),
      );
    } catch (error) {
      if (error instanceof GitHubError && error.status === 404) return null;
      throw error;
    }
  }

  async savePractice(file: PracticeFile): Promise<void> {
    const signed: PracticeFile = { ...file, author: this.practiceAuthor, updated_at: nowIso() };
    if (this.viewOnly) {
      if (this.account) {
        await this.account.api.saveMarks(
          this.account.token,
          `programar.${file.document}`,
          stringifyPractice(signed),
        );
        return;
      }
      writeLocalPractice(`${this.practiceLocalKey}.${file.document}`, signed);
      return;
    }
    await this.commit(
      [{ path: this.practicePath(file.document), content: stringifyPractice(signed) }],
      `resoluções: ${file.document}`,
    );
  }

  async otherPractice(docId: string): Promise<OtherPractice[]> {
    const dir = `${PRACTICE_DIR}/${docId}`;
    const mine = `${this.practiceWho}.json`;
    const entries = (
      await this.client.listDir(this.repo.owner, this.repo.name, dir, this.repo.branch)
    ).filter((e) => e.type === "file" && e.name.endsWith(".json") && e.name !== mine);
    const files = await Promise.all(
      entries.map(async (entry) => {
        const text = await this.client
          .rawText(this.repo.owner, this.repo.name, `${dir}/${entry.name}`, this.repo.branch)
          .catch(() => null);
        const file = parsePractice(text);
        return file && file.pages.length > 0
          ? [{ who: entry.name.replace(/\.json$/, ""), file }]
          : [];
      }),
    );
    return files
      .flat()
      .sort(
        (a, b) =>
          (a.file.author || a.who).localeCompare(b.file.author || b.who, "pt") ||
          a.who.localeCompare(b.who),
      );
  }

  async upload(
    entries: UploadEntry[],
    batch: string,
    onProgress?: (done: number, total: number) => void,
    options: UploadOptions = {},
  ): Promise<string> {
    const base = `deposito/${this.login}/${batch}`;
    const optionsYaml = uploadOptionsYaml(options);
    const extra: Change[] = optionsYaml
      ? [{ path: `${base}/${UPLOAD_OPTIONS_FILE}`, content: optionsYaml }]
      : [];
    if (entries.length >= LOTE_MIN_FILES) {
      const changes = [...(await buildLotes(entries, base)), ...extra];
      return this.commit(
        changes,
        `depósito: ${entries.length} ficheiro(s) num lote (${batch})`,
        undefined,
        onProgress,
      );
    }
    const changes: Change[] = [
      ...entries.flatMap((entry): Change[] =>
        entry.bytes
          ? splitUpload(`${base}/${entry.relativePath}`, entry)
          : [
              {
                path: `${base}/${entry.relativePath}.ref.yaml`,
                content: refYaml(entry),
              },
            ],
      ),
      ...extra,
    ];
    return this.commit(
      changes,
      `depósito: ${entries.length} ficheiro(s) (${batch})`,
      undefined,
      onProgress,
    );
  }

  patchDocument(
    id: string,
    patch: (doc: Record<string, unknown>) => void,
    message: string,
  ): Promise<string> {
    return this.commit([{ path: `documentos/${id}.yaml`, update: yamlUpdate(patch) }], message);
  }

  retryFailed(logs: string[]): Promise<string> {
    const at = nowIso();
    return this.commit(
      logs.map(
        (path): Change => ({
          path,
          update: (current) => {
            // Já tratado entretanto (o motor apaga o .log quando o devolve ao depósito).
            if (current === null) return null;
            return /^repetir:/m.test(current)
              ? current
              : `${current.replace(/\n*$/, "\n")}repetir: ${at}\n`;
          },
        }),
      ),
      `depósito: tentar de novo ${logs.length} ficheiro(s) que deram erro`,
    );
  }

  patchDocuments(
    patches: { id: string; patch: (doc: Record<string, unknown>) => void }[],
    message: string,
  ): Promise<string> {
    return this.commit(
      patches.map((p) => ({ path: `documentos/${p.id}.yaml`, update: yamlUpdate(p.patch) })),
      message,
    );
  }

  reviewQuestions(
    sha256: string,
    labels: string[],
    status: "confirmed" | "rejected" | null,
  ): Promise<string> {
    const by = this.guest ? guestName(this.guest) : (this.account?.user.name ?? this.login);
    const at = nowIso();
    const verb =
      status === "confirmed" ? "confirmar" : status === "rejected" ? "rejeitar" : "repor";
    return this.commit(
      [
        {
          path: `gerado/${sha256}/perguntas.yaml`,
          update: yamlUpdate((set) => {
            const questions = (set.questions as Record<string, unknown>[] | undefined) ?? [];
            for (const label of labels) {
              const question = questions.find((q) => q.label === label);
              if (!question) throw new Error(`pergunta inexistente: ${label}`);
              if (status) question.review = { status, by, at };
              else delete question.review;
            }
          }),
        },
      ],
      `perguntas: ${verb} ${labels.length === 1 ? `a ${labels[0]}` : `${labels.length} perguntas`}`,
    );
  }

  patchUser(update: (user: Record<string, unknown>) => void): Promise<string> {
    return this.commit(
      [
        {
          path: `utilizadores/${this.login}.yaml`,
          update: yamlUpdate(update, () => ({ login: this.login, created_at: nowIso() })),
        },
      ],
      `utilizador: preferências de ${this.login}`,
    );
  }

  catalogRequest(bundle: CatalogBundle, message: string): Promise<string> {
    const name = `${nowIso().replace(/[-:]/g, "")}-${Math.random().toString(36).slice(2, 6)}.yaml`;
    return this.commit(
      [{ path: `catalogo/_importar/${name}`, content: YAML.stringify(bundle) }],
      message,
    );
  }

  runs(): Promise<WorkflowRun[]> {
    return this.client.runs(this.repo.owner, this.repo.name, 5);
  }

  // A comparação de dois commits nunca muda: guarda-se a resposta (com o último commit
  // igual, cada verificação custa um só pedido, o do ramo).
  private readonly lagByPair = new Map<string, boolean | null>();

  async lag(builtFrom: string): Promise<IndexLag | null> {
    const { owner, name, branch } = this.repo;
    const head = await this.client.headSha(owner, name, branch);
    if (head === builtFrom) return { head, pending: false };
    const key = `${builtFrom}...${head}`;
    if (!this.lagByPair.has(key)) {
      let pending: boolean | null;
      try {
        const diff = await this.client.compare(owner, name, builtFrom, head);
        pending =
          diff.status !== "identical" &&
          diff.status !== "behind" &&
          (diff.truncated || needsProcessing(diff.files));
      } catch (error) {
        // 404: o commit dos índices já não existe; 403: um Worker antigo sem a comparação.
        if (!(error instanceof GitHubError) || error.status >= 500) throw error;
        pending = null;
      }
      this.lagByPair.set(key, pending);
    }
    const pending = this.lagByPair.get(key);
    return pending === null || pending === undefined ? null : { head, pending };
  }

  async structureReady(): Promise<boolean> {
    try {
      await this.client.rawText(this.repo.owner, this.repo.name, "nexus.yaml", this.repo.branch);
      return true;
    } catch (error) {
      if (error instanceof GitHubError && (error.status === 404 || error.status === 409))
        return false;
      throw error;
    }
  }

  /** Cria a estrutura do repositório de dados a partir do template público do motor. */
  async scaffold(): Promise<string> {
    const { owner, name } = APP_REPOSITORY;
    const templateRoot = "backend/nexus/scaffold/template/";
    const tree = await this.client.json<{ tree: { path: string; type: string }[] }>(
      "GET",
      `/repos/${owner}/${name}/git/trees/main?recursive=1`,
    );
    const renames: Record<string, string> = {
      gitignore: ".gitignore",
      gitattributes: ".gitattributes",
    };
    const changes: Change[] = [];
    for (const item of tree.tree) {
      if (item.type !== "blob" || !item.path.startsWith(templateRoot)) continue;
      const rel = item.path.slice(templateRoot.length);
      const text = await this.client.rawText(owner, name, item.path, "main");
      const rendered = text
        .replaceAll("__OWNER__", this.login)
        .replaceAll("__APP_REPOSITORY__", `${owner}/${name}`)
        .replaceAll("__APP_REF__", "main");
      changes.push({ path: renames[rel] ?? rel, content: rendered });
    }
    const vocab = await this.client.rawText(owner, name, "config/vocabularios.yaml", "main");
    changes.push({ path: "catalogo/vocabularios.yaml", content: vocab });
    changes.push({
      path: `utilizadores/${this.login}.yaml`,
      content: YAML.stringify({
        login: this.login,
        created_at: nowIso(),
        preferences: { tutor_mode: true },
      }),
    });
    try {
      await this.client.headSha(this.repo.owner, this.repo.name, this.repo.branch);
    } catch (error) {
      // Repositório vazio: a Git Data API só funciona depois do primeiro commit.
      if (!(error instanceof GitHubError) || (error.status !== 409 && error.status !== 404))
        throw error;
      const readme = changes.find((c) => c.path === "README.md");
      const content = readme && "content" in readme ? readme.content : "# Dados\n";
      await this.client.putFile(
        this.repo.owner,
        this.repo.name,
        "README.md",
        typeof content === "string"
          ? new TextEncoder().encode(content)
          : (content ?? new Uint8Array()),
        "estrutura inicial do repositório de dados",
      );
    }
    return this.commit(changes, "estrutura do repositório de dados (Knowledge Nexus)");
  }
}
