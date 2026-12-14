import type { AccessScope } from "../lib/invite";

// Sessão local: repositório de dados + token. O token fica APENAS neste browser:
// em sessionStorage por defeito, ou em localStorage se o utilizador pedir "lembrar".

export interface StoredSession {
  owner: string;
  name: string;
  branch: string;
  token: string;
  remember: boolean;
  /** Entrada com um código de acesso temporário (ver `lib/invite.ts`). */
  guest?: GuestInfo;
  /**
   * Entrada com uma conta (`data/accounts.ts`): `token` é a sessão da conta e os pedidos ao
   * GitHub passam pelo Worker em `api`.
   */
  account?: { api: string };
}

export interface GuestInfo {
  name: string;
  until?: string;
  /** SHA-256 do token: identifica o acesso no registo `acessos.yaml` (`lib/access.ts`). */
  token_sha256?: string;
  /** «Só ver e descarregar» (`read`) ou acesso total (sem campo). */
  scope?: AccessScope;
  /**
   * O nome actual no registo dos acessos (o dono pode mudá-lo depois de dar o código). O
   * `name` fica o do código: é ele que dá a pasta das marcas de leitura desta pessoa.
   */
  label?: string;
}

/** O nome a mostrar e a pôr nos commits de quem entrou com um código. */
export function guestName(guest: GuestInfo): string {
  return guest.label?.trim() || guest.name;
}

const KEY = "nexus.session";
const FLASH = "nexus.aviso";

/** Mensagem para o ecrã de entrada depois de uma saída forçada (ex.: acesso suspenso). */
export function setFlash(code: string): void {
  try {
    sessionStorage.setItem(FLASH, code);
  } catch {
    // sem armazenamento: a pessoa volta só ao ecrã de entrada
  }
}

/** Há uma mensagem à espera (sem a gastar): a saída vai para o ecrã de entrada. */
export function hasFlash(): boolean {
  try {
    return sessionStorage.getItem(FLASH) !== null;
  } catch {
    return false;
  }
}

/** A mensagem à espera, sem a gastar: lê-se ao montar o ecrã de entrada e só se apaga
 * (`clearFlash`) depois de ele aparecer. Gastá-la logo ao ler perdia-a quando o React deita
 * fora uma renderização e a repete (as navegações correm numa transição). */
export function peekFlash(): string | null {
  try {
    return sessionStorage.getItem(FLASH);
  } catch {
    return null;
  }
}

export function clearFlash(): void {
  try {
    sessionStorage.removeItem(FLASH);
  } catch {
    // sem armazenamento: não havia mensagem
  }
}

function read(storage: Storage | undefined): StoredSession | null {
  try {
    const raw = storage?.getItem(KEY);
    return raw ? (JSON.parse(raw) as StoredSession) : null;
  } catch {
    return null;
  }
}

export function loadSession(): StoredSession | null {
  return read(globalThis.sessionStorage) ?? read(globalThis.localStorage);
}

export function saveSession(session: StoredSession): void {
  clearSession();
  try {
    const storage = session.remember ? localStorage : sessionStorage;
    storage.setItem(KEY, JSON.stringify(session));
  } catch {
    // armazenamento indisponível: a sessão dura só enquanto a página estiver aberta
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(KEY);
    localStorage.removeItem(KEY);
  } catch {
    // nada a fazer
  }
}

export function parseRepo(value: string): { owner: string; name: string } | null {
  const cleaned = value
    .trim()
    .replace(/^https?:\/\/github\.com\//, "")
    .replace(/\.git$/, "")
    .replace(/\/+$/, "");
  const match = /^([A-Za-z0-9-]+)\/([A-Za-z0-9._-]+)$/.exec(cleaned);
  return match ? { owner: match[1]!, name: match[2]! } : null;
}
