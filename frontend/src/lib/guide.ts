// «Como funciona» (`/ajuda`): os passos e as perguntas de cada perfil (`lib/profile.ts`). Os
// textos estão em `guide.step.<id>` e `guide.faq.<id>`; aqui fica só o que cada um vê.

import type { AccessProfile } from "./profile";

export const GUIDE_STEPS = [
  "configure",
  "deposit",
  "review",
  "study",
  "deposit_shared",
  "review_shared",
  "send",
  "unfiled",
  "library",
  "search",
  "read",
  "download",
  "practice",
] as const;
export type GuideStep = (typeof GUIDE_STEPS)[number];

export const GUIDE_FAQ = [
  "who_sees",
  "duplicates",
  "safe",
  "why_review",
  "how_long",
  "organizer_safe",
  "signed",
  "visibility",
  "no_visibility",
  "accounts",
  "send_where",
  "why_not_organize",
  "unfiled_why",
  "marks",
  "practice",
  "change",
  "no_download",
  "what_public",
  "marks_local",
  "more_access",
] as const;
export type GuideFaq = (typeof GUIDE_FAQ)[number];

/** Para onde leva cada passo (sem ligação: o passo explica, não há página própria). */
export const STEP_LINKS: Partial<Record<GuideStep, string>> = {
  configure: "/configuracao",
  deposit: "/depositar",
  review: "/rever",
  study: "/biblioteca",
  deposit_shared: "/depositar",
  review_shared: "/rever",
  send: "/depositar",
  unfiled: "/por-arrumar",
  library: "/biblioteca",
  search: "/pesquisa",
};

const STEPS: Record<AccessProfile, GuideStep[]> = {
  owner: ["configure", "deposit", "review", "study"],
  organizer: ["deposit_shared", "review_shared", "library", "search"],
  contributor: ["send", "unfiled", "library", "read"],
  reader: ["library", "search", "read", "download"],
  viewer: ["library", "search", "read", "practice"],
  visitor: ["library", "search", "read", "download"],
};

export function guideFor(
  profile: AccessProfile,
  extra: { visibility?: boolean; manager?: boolean } = {},
): { steps: GuideStep[]; faq: GuideFaq[] } {
  const faq: Record<AccessProfile, GuideFaq[]> = {
    owner: ["who_sees", "duplicates", "safe", "why_review", "how_long"],
    organizer: [
      "why_review",
      "organizer_safe",
      "signed",
      extra.visibility ? "visibility" : "no_visibility",
      ...(extra.manager ? (["accounts"] as const) : []),
      "how_long",
    ],
    contributor: ["send_where", "why_not_organize", "signed", "marks", "practice"],
    reader: ["unfiled_why", "marks", "practice", "change"],
    viewer: ["no_download", "unfiled_why", "marks", "practice", "change"],
    visitor: ["what_public", "unfiled_why", "marks_local", "more_access"],
  };
  return { steps: STEPS[profile], faq: faq[profile] };
}
