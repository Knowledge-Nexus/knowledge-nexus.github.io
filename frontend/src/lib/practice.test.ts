import { describe, expect, it } from "vitest";
import {
  languageOfExt,
  newPage,
  type PracticePage,
  parsePractice,
  samePages,
  stringifyPractice,
} from "./practice";

describe("resoluções do modo de programação", () => {
  it("dá «Exercício N» às páginas novas, sem repetir títulos", () => {
    const first = newPage([], "python");
    expect(first.title).toBe("Exercício 1");
    const second = newPage([first], "python");
    expect(second.title).toBe("Exercício 2");
    const renamed = { ...first, title: "Exercício 2" };
    expect(newPage([renamed], "python").title).toBe("Exercício 3");
  });

  it("lê e escreve o ficheiro (o que não se percebe fica de fora)", () => {
    const pages: PracticePage[] = [
      { id: "a", title: "Ex. 1", language: "python", code: "print(1)\n", stdin: "2\n" },
      { id: "b", title: "Ex. 2", language: "sql", code: "SELECT 1;" },
    ];
    const text = stringifyPractice({
      version: 1,
      document: "doc",
      author: "Aluna",
      updated_at: "2026-12-14T10:00:00Z",
      pages,
    });
    const back = parsePractice(text)!;
    expect(back.author).toBe("Aluna");
    expect(samePages(back.pages, pages)).toBe(true);
    expect(parsePractice("não é json")).toBeNull();
    expect(
      parsePractice('{"document": "d", "pages": [{"code": 1}, {"code": "x"}]}')?.pages,
    ).toEqual([expect.objectContaining({ code: "x", language: "text" })]);
  });

  it("reconhece a linguagem pela extensão", () => {
    expect(languageOfExt("PY")).toBe("python");
    expect(languageOfExt("java")).toBe("java");
    expect(languageOfExt("pdf")).toBeNull();
  });
});
