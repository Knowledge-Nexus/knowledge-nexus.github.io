// Pré-visualização (Administração → «Ver como»): o dono vê o site como o veria outra pessoa,
// com as capacidades desse nível ou código de acesso. É só a interface: a sessão continua a
// ser a do dono, mas os pedidos que gravam são recusados antes de saírem do browser
// (`data/preview.ts`), por isso experimentar um botão nunca muda nada.

import {
  ACCOUNT_RANKS,
  type Capabilities,
  FULL,
  READ_AND_DOWNLOAD,
  rankCapabilities,
} from "./ranks";

/** Os níveis das contas e os dois tipos de código de acesso. */
export const PREVIEW_ROLES = [...ACCOUNT_RANKS, "code_full", "code_read"] as const;
export type PreviewRole = (typeof PREVIEW_ROLES)[number];

export function isPreviewRole(value: unknown): value is PreviewRole {
  return typeof value === "string" && (PREVIEW_ROLES as readonly string[]).includes(value);
}

/** Um nível de conta (e não um código de acesso): as Definições mostram o mesmo que a uma conta. */
export function isAccountPreview(role: PreviewRole): boolean {
  return role !== "code_full" && role !== "code_read";
}

/** O que essa pessoa pode fazer na interface (o mesmo que a sessão dela teria). */
export function previewCapabilities(role: PreviewRole): Capabilities {
  if (role === "code_full") return FULL;
  if (role === "code_read") return READ_AND_DOWNLOAD;
  return rankCapabilities(role);
}

const KEY = "nexus.preview";

/** A pré-visualização sobrevive a recarregar a página, mas não a um separador novo. */
export function loadPreview(): PreviewRole | null {
  try {
    const value = sessionStorage.getItem(KEY);
    return isPreviewRole(value) ? value : null;
  } catch {
    return null;
  }
}

export function savePreview(role: PreviewRole | null): void {
  try {
    if (role) sessionStorage.setItem(KEY, role);
    else sessionStorage.removeItem(KEY);
  } catch {
    // sem sessionStorage: a pré-visualização dura até recarregar
  }
}
