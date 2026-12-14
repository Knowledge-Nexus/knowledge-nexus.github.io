import { describe, expect, it } from "vitest";
import pt from "../i18n/pt-PT.json";
import { GUIDE_FAQ, GUIDE_STEPS, guideFor, STEP_LINKS } from "./guide";
import { ACCESS_PROFILES } from "./profile";

describe("guideFor", () => {
  it("cada perfil tem quatro passos e só leva a páginas que pode abrir", () => {
    for (const profile of ACCESS_PROFILES) {
      const { steps } = guideFor(profile);
      expect(steps).toHaveLength(4);
      const links = steps.map((s) => STEP_LINKS[s]).filter(Boolean);
      if (profile !== "owner") expect(links).not.toContain("/configuracao");
      if (!["owner", "organizer"].includes(profile)) expect(links).not.toContain("/rever");
      if (["reader", "viewer", "visitor"].includes(profile))
        expect(links).not.toContain("/depositar");
    }
    expect(guideFor("viewer").steps).not.toContain("download");
    expect(guideFor("reader").steps).toContain("download");
  });

  it("as perguntas do Organizador dependem do que pode fazer", () => {
    expect(guideFor("organizer").faq).toContain("no_visibility");
    const editor = guideFor("organizer", { visibility: true }).faq;
    expect(editor).toContain("visibility");
    expect(editor).not.toContain("accounts");
    expect(guideFor("organizer", { visibility: true, manager: true }).faq).toContain("accounts");
  });

  it("todos os passos e perguntas têm texto", () => {
    const guide = pt.guide as unknown as {
      step: Record<string, { title: string; text: string; cta?: string }>;
      faq: Record<string, { q: string; a: string }>;
      subtitle: Record<string, string>;
    };
    for (const id of GUIDE_STEPS) expect(guide.step[id]?.title).toBeTruthy();
    for (const id of GUIDE_FAQ) expect(guide.faq[id]?.q).toBeTruthy();
    for (const profile of ACCESS_PROFILES) expect(guide.subtitle[profile]).toBeTruthy();
    for (const id of Object.keys(STEP_LINKS)) expect(guide.step[id]?.cta).toBeTruthy();
  });
});
