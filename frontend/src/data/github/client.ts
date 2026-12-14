// Cliente mínimo da API REST do GitHub (só os pontos que a aplicação usa).
// O token nunca sai do browser: é enviado apenas para api.github.com e para o Worker de armazenamento (ver CSP).

export class GitHubError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export type FetchLike = (input: string, init?: RequestInit) => Promise<Response>;

export interface RepoInfo {
  full_name: string;
  private: boolean;
  default_branch: string;
  permissions?: { push?: boolean; admin?: boolean };
  size?: number;
}

export interface WorkflowRun {
  id: number;
  status: "queued" | "in_progress" | "completed" | "waiting" | "requested" | "pending";
  conclusion: string | null;
  head_sha: string;
  created_at: string;
  updated_at: string;
  html_url: string;
  name?: string;
}

/** O GitHub lista no máximo 300 ficheiros numa comparação. */
export const COMPARE_MAX_FILES = 300;

export interface Comparison {
  status: string;
  files: string[];
  truncated: boolean;
}

export interface TreeEntry {
  path: string;
  mode: "100644" | "100755" | "040000";
  type: "blob" | "tree";
  sha: string | null;
}

export function toBase64(bytes: Uint8Array): string {
  let binary = "";
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) {
    binary += String.fromCharCode(...bytes.subarray(i, i + chunk));
  }
  return btoa(binary);
}

const encodePath = (path: string) => path.split("/").map(encodeURIComponent).join("/");

export class GitHubClient {
  tokenExpiration: string | null = null;

  constructor(
    readonly token: string,
    private readonly fetchImpl: FetchLike = (input, init) => fetch(input, init),
    private readonly base = "https://api.github.com",
    private readonly maxAttempts = 5,
    private readonly baseDelayMs = 2000,
    private readonly sleep: (ms: number) => Promise<void> = (ms) =>
      new Promise((resolve) => setTimeout(resolve, ms)),
  ) {}

  /**
   * Um pedido, com novas tentativas para falhas passageiras: rede ("Failed to fetch"),
   * limites de ritmo do GitHub (403/429 com "rate limit", que muitas vezes chegam ao browser
   * como erro de rede) e erros 5xx. Espera o que o GitHub pedir (Retry-After), ou cada vez
   * mais tempo.
   */
  private async send(method: string, path: string, body?: unknown, accept?: string) {
    let lastError: unknown;
    for (let attempt = 0; attempt < this.maxAttempts; attempt++) {
      if (attempt > 0) await this.sleep(this.backoff(attempt, lastError));
      let response: Response;
      try {
        response = await this.fetchImpl(`${this.base}${path}`, {
          method,
          headers: {
            Accept: accept ?? "application/vnd.github+json",
            Authorization: `Bearer ${this.token}`,
            "X-GitHub-Api-Version": "2022-11-28",
            ...(body !== undefined ? { "Content-Type": "application/json" } : {}),
          },
          body: body !== undefined ? JSON.stringify(body) : undefined,
          cache: "no-store",
        });
      } catch (error) {
        lastError = error; // falha de rede (ou resposta sem CORS): tenta outra vez
        continue;
      }
      const expiration = response.headers.get("github-authentication-token-expiration");
      if (expiration) this.tokenExpiration = expiration;
      if (response.ok) return response;
      let message = response.statusText;
      try {
        const data = (await response.json()) as { message?: string };
        message = data.message ?? message;
      } catch {
        // corpo sem JSON
      }
      const error = new GitHubError(response.status, message);
      const limited =
        response.status === 429 || (response.status === 403 && /rate limit/i.test(message));
      if (!limited && response.status < 500) throw error;
      const retryAfter = Number(response.headers.get("retry-after"));
      lastError = Object.assign(error, {
        retryAfterMs: Number.isFinite(retryAfter) && retryAfter > 0 ? retryAfter * 1000 : null,
        limited,
      });
    }
    throw lastError;
  }

  private backoff(attempt: number, error: unknown): number {
    const info = error as { retryAfterMs?: number | null; limited?: boolean } | undefined;
    if (info?.retryAfterMs) return info.retryAfterMs;
    if (info?.limited) return 60_000; // limite secundário do GitHub: esperar um minuto
    return this.baseDelayMs * 2 ** (attempt - 1);
  }

  async json<T>(method: string, path: string, body?: unknown): Promise<T> {
    const response = await this.send(method, path, body);
    return (await response.json()) as T;
  }

  user() {
    return this.json<{ login: string; name: string | null }>("GET", "/user");
  }

  repo(owner: string, name: string) {
    return this.json<RepoInfo>("GET", `/repos/${owner}/${name}`);
  }

  /** Conteúdo em bruto de um ficheiro (até 100 MB). */
  async raw(owner: string, name: string, path: string, ref: string): Promise<Uint8Array> {
    const response = await this.send(
      "GET",
      `/repos/${owner}/${name}/contents/${encodePath(path)}?ref=${encodeURIComponent(ref)}`,
      undefined,
      "application/vnd.github.raw+json",
    );
    return new Uint8Array(await response.arrayBuffer());
  }

  /** Os ficheiros de uma pasta (só o primeiro nível); pasta que não existe: nenhum. */
  async listDir(
    owner: string,
    name: string,
    path: string,
    ref: string,
  ): Promise<{ name: string; path: string; type: string }[]> {
    try {
      const entries = await this.json<unknown>(
        "GET",
        `/repos/${owner}/${name}/contents/${encodePath(path)}?ref=${encodeURIComponent(ref)}`,
      );
      return Array.isArray(entries) ? entries : [];
    } catch (error) {
      if (error instanceof GitHubError && error.status === 404) return [];
      throw error;
    }
  }

  async rawText(owner: string, name: string, path: string, ref: string): Promise<string> {
    return new TextDecoder().decode(await this.raw(owner, name, path, ref));
  }

  /** Original guardado no R2, pelo Worker (que valida este token no repositório privado). */
  async storedBlob(
    storageUrl: string,
    owner: string,
    name: string,
    sha256: string,
  ): Promise<Uint8Array | null> {
    const response = await this.fetchImpl(`${storageUrl}/blob/${sha256}`, {
      headers: { Authorization: `Bearer ${this.token}`, "X-Nexus-Repo": `${owner}/${name}` },
    });
    if (response.status === 404) return null;
    if (!response.ok) throw new GitHubError(response.status, response.statusText);
    return new Uint8Array(await response.arrayBuffer());
  }

  /**
   * Bytes [begin, end) de um original no R2 (pedido parcial). null se não estiver lá ou se o
   * Worker não aceitar pedidos parciais (aí descarrega-se tudo, com `storedBlob`).
   */
  async storedRange(
    storageUrl: string,
    owner: string,
    name: string,
    sha256: string,
    begin: number,
    end: number,
  ): Promise<Uint8Array | null> {
    const controller = new AbortController();
    const response = await this.fetchImpl(`${storageUrl}/blob/${sha256}`, {
      headers: {
        Authorization: `Bearer ${this.token}`,
        "X-Nexus-Repo": `${owner}/${name}`,
        Range: `bytes=${begin}-${end - 1}`,
      },
      signal: controller.signal,
    });
    if (response.status === 404) return null;
    if (response.status !== 206) {
      controller.abort(); // o ficheiro inteiro: não vale a pena trazê-lo por aqui
      if (response.ok) return null;
      throw new GitHubError(response.status, response.statusText);
    }
    return new Uint8Array(await response.arrayBuffer());
  }

  /**
   * O token pode escrever no repositório? Cria o blob vazio (que não muda nada: não fica
   * em nenhum commit). Um token só de leitura recebe 403. Serve para confirmar o tipo de
   * um código de acesso antes de o dar.
   */
  async canWrite(owner: string, name: string): Promise<boolean> {
    try {
      await this.createBlob(owner, name, new Uint8Array());
      return true;
    } catch (error) {
      if (error instanceof GitHubError && (error.status === 403 || error.status === 404))
        return false;
      throw error;
    }
  }

  async headSha(owner: string, name: string, branch: string): Promise<string> {
    const ref = await this.json<{ object: { sha: string } }>(
      "GET",
      `/repos/${owner}/${name}/git/ref/heads/${encodeURIComponent(branch)}`,
    );
    return ref.object.sha;
  }

  /**
   * Os ficheiros que mudaram de `base` para `head` (o GitHub dá no máximo 300; `truncated`
   * diz se havia mais). `status`: `ahead`, `identical`, `behind` ou `diverged`.
   */
  async compare(owner: string, name: string, base: string, head: string): Promise<Comparison> {
    // `per_page=1`: só interessa a lista dos ficheiros (vem sempre na primeira página).
    const data = await this.json<{ status: string; files?: { filename: string }[] }>(
      "GET",
      `/repos/${owner}/${name}/compare/${base}...${head}?per_page=1`,
    );
    const files = (data.files ?? []).map((f) => f.filename);
    return { status: data.status, files, truncated: files.length >= COMPARE_MAX_FILES };
  }

  async commitTree(owner: string, name: string, sha: string): Promise<string> {
    const commit = await this.json<{ tree: { sha: string } }>(
      "GET",
      `/repos/${owner}/${name}/git/commits/${sha}`,
    );
    return commit.tree.sha;
  }

  async createBlob(owner: string, name: string, content: Uint8Array): Promise<string> {
    const blob = await this.json<{ sha: string }>("POST", `/repos/${owner}/${name}/git/blobs`, {
      content: toBase64(content),
      encoding: "base64",
    });
    return blob.sha;
  }

  async createTree(owner: string, name: string, baseTree: string | null, tree: TreeEntry[]) {
    const result = await this.json<{ sha: string }>("POST", `/repos/${owner}/${name}/git/trees`, {
      ...(baseTree ? { base_tree: baseTree } : {}),
      tree,
    });
    return result.sha;
  }

  /** Entradas directas de uma árvore (sem recursão). */
  async listTree(owner: string, name: string, sha: string) {
    const result = await this.json<{ tree: { path: string; type: string; sha: string }[] }>(
      "GET",
      `/repos/${owner}/${name}/git/trees/${sha}`,
    );
    return result.tree;
  }

  async createCommit(owner: string, name: string, message: string, tree: string, parent: string) {
    const result = await this.json<{ sha: string }>("POST", `/repos/${owner}/${name}/git/commits`, {
      message,
      tree,
      parents: [parent],
    });
    return result.sha;
  }

  async updateRef(owner: string, name: string, branch: string, sha: string) {
    await this.json(
      "PATCH",
      `/repos/${owner}/${name}/git/refs/heads/${encodeURIComponent(branch)}`,
      {
        sha,
        force: false,
      },
    );
  }

  /** Cria um ficheiro com a API de conteúdos (única forma de escrever num repo vazio). */
  async putFile(owner: string, name: string, path: string, content: Uint8Array, message: string) {
    await this.json("PUT", `/repos/${owner}/${name}/contents/${encodePath(path)}`, {
      message,
      content: toBase64(content),
    });
  }

  async runs(owner: string, name: string, perPage = 10): Promise<WorkflowRun[]> {
    const data = await this.json<{ workflow_runs: WorkflowRun[] }>(
      "GET",
      `/repos/${owner}/${name}/actions/runs?per_page=${perPage}`,
    );
    return data.workflow_runs;
  }
}
