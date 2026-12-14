// O tipo de interacção de quem está a ver o site, para os textos que mudam com ela («Como
// funciona», o Início, «Por arrumar»). Vem das capacidades (contas, códigos de acesso e a
// pré-visualização do dono dão as mesmas), não do nome do nível.

import type { Capabilities } from "./ranks";

export const ACCESS_PROFILES = [
  "owner",
  "organizer",
  "contributor",
  "reader",
  "viewer",
  "visitor",
] as const;
export type AccessProfile = (typeof ACCESS_PROFILES)[number];

/**
 * - `owner`: o dono (configura, deposita, arruma, escolhe o que é público, gere os acessos);
 * - `organizer`: arruma («A rever»): Organizador, Editor, Gestor e o código de acesso total;
 * - `contributor`: deposita mas não arruma (Colaborador);
 * - `reader`: vê e descarrega (Leitor, código «só ver e descarregar»);
 * - `viewer`: só vê, sem descarregar (Observador);
 * - `visitor`: a página pública, sem sessão.
 */
export function accessProfile(
  can: Capabilities,
  who: { visitor?: boolean; owner?: boolean },
): AccessProfile {
  if (who.visitor) return "visitor";
  if (who.owner) return "owner";
  if (can.organize) return "organizer";
  if (can.upload) return "contributor";
  if (can.download) return "reader";
  return "viewer";
}
