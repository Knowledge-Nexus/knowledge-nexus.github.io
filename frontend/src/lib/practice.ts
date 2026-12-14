// Modo de programação: as resoluções de cada pessoa para um documento (o enunciado ou um
// ficheiro de código), em páginas com título («Exercício 1», «Exercício 2»… ou o que lhes
// deres), cada uma com a linguagem, o código e a entrada do programa (o que `input()` lê).
//
// Ficam no repositório de dados em `anotacoes/programar/<documento>/<pessoa>.json`, para quem
// tem acesso as poder ver («Ver resoluções de outras pessoas»). Quem só pode ver guarda-as no
// browser (ou na conta). Como as marcas de leitura, não passam pelo processamento.

import i18n from "../i18n";

export const PRACTICE_VERSION = 1;
export const PRACTICE_DIR = "anotacoes/programar";

export const LANGUAGES = [
  "python",
  "javascript",
  "html",
  "css",
  "sql",
  "java",
  "c",
  "cpp",
  "text",
] as const;
export type PracticeLanguage = (typeof LANGUAGES)[number];

/**
 * As que correm no browser (`public/runner/`); as outras só se escrevem e guardam. O C e o C++
 * compilam-se com o Clang em WebAssembly e o Java com o CheerpJ (`lib/compiled.ts`).
 */
export const RUNNABLE: ReadonlySet<PracticeLanguage> = new Set([
  "python",
  "javascript",
  "html",
  "sql",
  "java",
  "c",
  "cpp",
]);

const EXTENSIONS: Record<string, PracticeLanguage> = {
  py: "python",
  pyw: "python",
  ipynb: "python",
  js: "javascript",
  mjs: "javascript",
  cjs: "javascript",
  html: "html",
  htm: "html",
  css: "css",
  sql: "sql",
  java: "java",
  c: "c",
  h: "c",
  cpp: "cpp",
  cc: "cpp",
  cxx: "cpp",
  hpp: "cpp",
  txt: "text",
};

/** A linguagem de um ficheiro pela extensão (sem correspondência: nenhuma). */
export function languageOfExt(ext: string): PracticeLanguage | null {
  return EXTENSIONS[ext.toLowerCase()] ?? null;
}

const EXT_OF: Record<PracticeLanguage, string> = {
  python: "py",
  javascript: "js",
  html: "html",
  css: "css",
  sql: "sql",
  java: "java",
  c: "c",
  cpp: "cpp",
  text: "txt",
};

/** A extensão habitual de uma linguagem (para descarregar uma página). */
export const extOfLanguage = (language: PracticeLanguage) => EXT_OF[language];

export interface PracticePage {
  id: string;
  title: string;
  language: PracticeLanguage;
  code: string;
  /** O que o programa lê (uma linha por cada `input()`). */
  stdin?: string;
}

export interface PracticeFile {
  version: number;
  document: string;
  /** Quem as fez (o nome que aparece em «Ver resoluções de outras pessoas»). */
  author: string;
  updated_at: string;
  pages: PracticePage[];
}

/** A resolução de outra pessoa (o ficheiro e o nome do ficheiro no repositório). */
export interface OtherPractice {
  who: string;
  file: PracticeFile;
}

export const defaultTitle = (n: number) => i18n.t("practice.default_title", { n });

let counter = 0;
export function pageId(): string {
  counter += 1;
  return `p${Date.now().toString(36)}${counter.toString(36)}${Math.random().toString(36).slice(2, 6)}`;
}

/** Uma página nova, com o primeiro «Exercício N» que ainda não existe. */
export function newPage(
  pages: PracticePage[],
  language: PracticeLanguage,
  code = "",
  title?: string,
): PracticePage {
  const used = new Set(pages.map((p) => p.title));
  let n = pages.length + 1;
  while (used.has(defaultTitle(n))) n += 1;
  return { id: pageId(), title: title ?? defaultTitle(n), language, code, stdin: "" };
}

export function emptyPractice(document: string): PracticeFile {
  return { version: PRACTICE_VERSION, document, author: "", updated_at: "", pages: [] };
}

function isLanguage(value: unknown): value is PracticeLanguage {
  return typeof value === "string" && (LANGUAGES as readonly string[]).includes(value);
}

/** Lê um ficheiro de resoluções (o que não se percebe fica de fora). */
export function parsePractice(text: string | null | undefined): PracticeFile | null {
  if (!text) return null;
  let data: unknown;
  try {
    data = JSON.parse(text);
  } catch {
    return null;
  }
  if (!data || typeof data !== "object") return null;
  const raw = data as Record<string, unknown>;
  if (typeof raw.document !== "string") return null;
  const pages = (Array.isArray(raw.pages) ? raw.pages : []).flatMap((p): PracticePage[] => {
    if (!p || typeof p !== "object") return [];
    const page = p as Record<string, unknown>;
    if (typeof page.code !== "string") return [];
    return [
      {
        id: typeof page.id === "string" && page.id ? page.id : pageId(),
        title: typeof page.title === "string" ? page.title : "",
        language: isLanguage(page.language) ? page.language : "text",
        code: page.code,
        stdin: typeof page.stdin === "string" ? page.stdin : "",
      },
    ];
  });
  return {
    version: typeof raw.version === "number" ? raw.version : PRACTICE_VERSION,
    document: raw.document,
    author: typeof raw.author === "string" ? raw.author : "",
    updated_at: typeof raw.updated_at === "string" ? raw.updated_at : "",
    pages,
  };
}

export function stringifyPractice(file: PracticeFile): string {
  const pages = file.pages.map((p) => ({
    id: p.id,
    title: p.title,
    language: p.language,
    code: p.code,
    ...(p.stdin ? { stdin: p.stdin } : {}),
  }));
  return `${JSON.stringify(
    {
      version: PRACTICE_VERSION,
      document: file.document,
      author: file.author,
      updated_at: file.updated_at,
      pages,
    },
    null,
    2,
  )}\n`;
}

/** As páginas mudaram (o que conta para perguntar se queres guardar)? */
export function samePages(a: PracticePage[], b: PracticePage[]): boolean {
  if (a.length !== b.length) return false;
  return a.every((page, i) => {
    const other = b[i]!;
    return (
      page.id === other.id &&
      page.title === other.title &&
      page.language === other.language &&
      page.code === other.code &&
      (page.stdin ?? "") === (other.stdin ?? "")
    );
  });
}

/** Rascunho no browser (até gravar; também é onde fica quem só pode ver). */
export function readLocalPractice(key: string): PracticeFile | null {
  try {
    return parsePractice(localStorage.getItem(key));
  } catch {
    return null;
  }
}

export function writeLocalPractice(key: string, file: PracticeFile | null): void {
  try {
    if (file) localStorage.setItem(key, stringifyPractice(file));
    else localStorage.removeItem(key);
  } catch {
    // Sem espaço ou sem localStorage: o rascunho perde-se, o resto continua.
  }
}
