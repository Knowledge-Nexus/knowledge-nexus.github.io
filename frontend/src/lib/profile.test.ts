import { describe, expect, it } from "vitest";
import { previewCapabilities } from "./preview";
import { accessProfile } from "./profile";
import { FULL, READ_AND_DOWNLOAD, rankCapabilities } from "./ranks";

describe("accessProfile", () => {
  it("dá o perfil de cada nível pelas capacidades", () => {
    expect(accessProfile(FULL, { owner: true })).toBe("owner");
    expect(accessProfile(READ_AND_DOWNLOAD, { visitor: true })).toBe("visitor");
    expect(accessProfile(rankCapabilities("viewer"), {})).toBe("viewer");
    expect(accessProfile(rankCapabilities("reader"), {})).toBe("reader");
    expect(accessProfile(rankCapabilities("contributor"), {})).toBe("contributor");
    for (const rank of ["organizer", "editor", "manager"] as const)
      expect(accessProfile(rankCapabilities(rank), {})).toBe("organizer");
  });

  it("os códigos de acesso e a pré-visualização seguem as mesmas regras", () => {
    expect(accessProfile(previewCapabilities("code_full"), {})).toBe("organizer");
    expect(accessProfile(previewCapabilities("code_read"), {})).toBe("reader");
    // Na pré-visualização a fonte não é a do dono: o perfil é o do nível escolhido.
    expect(accessProfile(previewCapabilities("viewer"), { owner: false })).toBe("viewer");
  });
});
