import { describe, expect, it } from "vitest";
import { searchDocuments, textMatcher } from "./unitSearch";

describe("textMatcher", () => {
  it("sem pesquisa não filtra", () => {
    expect(textMatcher("")).toBeNull();
    expect(textMatcher("  · ")).toBeNull();
  });

  it("cada palavra tem de começar uma palavra do texto", () => {
    const match = textMatcher("ficha 3")!;
    expect(match("Ficha 3 · Prática Laboratorial")).toBe(true);
    expect(match("FT3", "Ficha")).toBe(true);
    expect(match("Ficha 1 · 2023/2024")).toBe(false);
    expect(textMatcher("lab")!("Prática Laboratorial")).toBe(true);
    expect(textMatcher("orio")!("Prática Laboratorial")).toBe(false);
  });

  it("ignora acentos, maiúsculas e a grafia", () => {
    expect(textMatcher("correção")!("Correcção do Exame")).toBe(true);
    expect(textMatcher("EXAME epoca")!("exame · Época Normal")).toBe(true);
    expect(textMatcher("exame")!(null, undefined, "")).toBe(false);
  });
});

describe("searchDocuments", () => {
  const docs = [
    { id: "a", bundle_id: null, name: "Exame 2024" },
    { id: "b", bundle_id: "c1", name: "projecto.pdf" },
    { id: "c", bundle_id: "c1", name: "main.py" },
    { id: "d", bundle_id: null, name: "Ficha 2" },
  ];
  it("um ficheiro de um conjunto traz o conjunto inteiro", () => {
    const match = textMatcher("main")!;
    expect(searchDocuments(docs, (d) => match(d.name)).map((d) => d.id)).toEqual(["b", "c"]);
  });
  it("mantém a ordem", () => {
    const match = textMatcher("2")!;
    expect(searchDocuments(docs, (d) => match(d.name)).map((d) => d.id)).toEqual(["a", "d"]);
  });
});
