import { describe, expect, it } from "vitest";
import type { Classification, DocumentRow, VocabKind } from "../data/types";
import type { Labels } from "./labels";
import { documentTitle, titleWords } from "./titles";

const TERMS: Record<string, string> = {
  "document_types:enunciados-avaliacao": "Enunciados de avaliação",
  "document_types:fichas-exercicios": "Fichas de exercícios",
  "document_types:bibliografia": "Bibliografia",
  "assessment_types:frequencia": "Frequência",
  "assessment_types:exame": "Exame",
  "exam_seasons:normal": "Época normal",
  "exam_seasons:recurso": "Época de recurso",
};
const labels = {
  term: (kind: VocabKind, slug: string | null | undefined) =>
    TERMS[`${kind}:${slug}`] ?? String(slug),
} as Labels;

const field = (value: unknown) => ({ value, confidence: 1, method: "heuristic", reasons: [] });

function doc(extra: Partial<DocumentRow>, classification: Record<string, unknown> = {}) {
  return {
    display_name: "x.pdf",
    source_path: "deposito/x.pdf",
    document_type: null,
    assessment_type: null,
    assessment_number: null,
    role: null,
    title_parts: null,
    classification: Object.fromEntries(
      Object.entries(classification).map(([k, v]) => [k, field(v)]),
    ) as Classification,
    ...extra,
  } as DocumentRow;
}

describe("títulos nas listas", () => {
  it("põe as avaliações sempre na mesma ordem: prova e número, época e versão", () => {
    const exam = doc(
      {
        document_type: "enunciados-avaliacao",
        assessment_type: "exame",
        assessment_number: 2,
        source_path: "deposito/exame_recurso_ed-2-26.pdf",
      },
      { exam_season: "recurso", variant: "B" },
    );
    expect(documentTitle(exam, labels)).toBe("Exame 2 · Época de Recurso · Versão B");
    const test = doc(
      {
        document_type: "enunciados-avaliacao",
        assessment_type: "frequencia",
        assessment_number: 1,
      },
      { exam_season: "normal", variant: "A" },
    );
    expect(documentTitle(test, labels)).toBe("Frequência 1 · Época Normal · Versão A");
    // O que não se sabe fica de fora (não se inventa a época).
    const plain = doc({ document_type: "enunciados-avaliacao", assessment_type: "frequencia" });
    expect(documentTitle(plain, labels)).toBe("Frequência");
  });

  it("usa as partes que o motor tirou do nome (fichas e obras)", () => {
    const sheet = doc({
      document_type: "fichas-exercicios",
      source_path: "deposito/fichaPL26.pdf",
      title_parts: ["Ficha", "Prática Laboratorial"],
    });
    expect(documentTitle(sheet, labels)).toBe("Ficha · Prática Laboratorial");
    expect(documentTitle(sheet, labels, true)).toBe(
      "Fichas de exercícios · Ficha · Prática Laboratorial",
    );
    const book = doc({
      document_type: "bibliografia",
      title_parts: ["DISCRETE MATHEMATICS and Its Applications", "Kenneth H. Rosen"],
    });
    expect(documentTitle(book, labels)).toBe(
      "Discrete Mathematics and Its Applications · Kenneth H. Rosen",
    );
  });

  it("sem partes (índice antigo ou nada que encaixe), fica o nome do ficheiro", () => {
    const sheet = doc({
      document_type: "fichas-exercicios",
      source_path: "deposito/ficha1tp-26.pdf",
    });
    expect(documentTitle(sheet, labels)).toBe("Ficha 1 tp 26");
  });

  it("o nome dado pelo dono ganha sempre", () => {
    const named = doc({ title_parts: ["Ficha 3"] }, { title: "Revisões" });
    expect(documentTitle(named, labels)).toBe("Revisões");
  });

  it("maiúsculas em cada palavra, fora as de ligação", () => {
    expect(titleWords("Época de recurso")).toBe("Época de Recurso");
    expect(titleWords("época especial")).toBe("Época Especial");
  });
});
