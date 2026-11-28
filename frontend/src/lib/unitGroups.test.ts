import { describe, expect, it } from "vitest";
import type { CourseRow, CourseUnitRow, InstitutionRow, UnitRow } from "../data/types";
import { filterGroups, unitGroups } from "./unitGroups";

const unit = (institution: string, slug: string, name: string): UnitRow => ({
  key: `${institution}/${slug}`,
  institution,
  slug,
  code: null,
  name,
  acronym: null,
  ects: null,
  lecturers: [],
});
const course = (institution: string, slug: string, name: string, degree: string | null = null) =>
  ({ key: `${institution}/${slug}`, institution, slug, name, degree }) satisfies CourseRow;
const link = (course_key: string, unit_key: string): CourseUnitRow => ({
  course_key,
  unit_key,
  curricular_year: 1,
  semester: 1,
});

const so = unit("isec", "so", "Sistemas Operativos");
const am = unit("isec", "am", "Análise Matemática");
const dpc = unit("isec", "dpc", "Direito Processual Civil");
const solta = unit("isec", "solta", "Bases de Dados");
const isec: InstitutionRow[] = [{ slug: "isec", name: "ISEC", acronym: "ISEC" }];

describe("unitGroups", () => {
  it("agrupa pelo curso, por ordem do nome, e deixa as sem curso no fim", () => {
    const groups = unitGroups(
      [so, am, dpc, solta],
      [
        course("isec", "lei", "Licenciatura em Engenharia Informática"),
        course("isec", "dir", "Direito"),
      ],
      [link("isec/lei", so.key), link("isec/lei", am.key), link("isec/dir", dpc.key)],
      isec,
      "Sem curso",
    );
    expect(groups.map((g) => [g.label, g.units.map((u) => u.slug)])).toEqual([
      ["Direito", ["dpc"]],
      ["Engenharia Informática", ["am", "so"]],
      ["Sem curso", ["solta"]],
    ]);
  });

  it("põe a cadeira de dois cursos nos dois", () => {
    const groups = unitGroups(
      [am],
      [course("isec", "a", "Física"), course("isec", "b", "Química")],
      [link("isec/a", am.key), link("isec/b", am.key)],
      isec,
      "Sem curso",
    );
    expect(groups.map((g) => g.label)).toEqual(["Física", "Química"]);
  });

  it("sem cursos, a lista fica simples", () => {
    const groups = unitGroups([so, am], [], [], isec, "Sem curso");
    expect(groups).toHaveLength(1);
    expect(groups[0]?.label).toBeNull();
    expect(groups[0]?.units.map((u) => u.slug)).toEqual(["am", "so"]);
  });

  it("distingue os cursos com o mesmo nome pelo grau e pela instituição", () => {
    const outra = unit("uc", "x", "Álgebra");
    const groups = unitGroups(
      [so, am, outra],
      [
        course("isec", "lei", "Engenharia Informática", "licenciatura"),
        course("isec", "mei", "Engenharia Informática", "mestrado"),
        course("uc", "mat", "Matemática"),
      ],
      [link("isec/lei", so.key), link("isec/mei", am.key), link("uc/mat", outra.key)],
      [...isec, { slug: "uc", name: "Universidade", acronym: null }],
      "Sem curso",
    );
    expect(groups.map((g) => g.label)).toEqual([
      "Engenharia Informática (Licenciatura, ISEC)",
      "Engenharia Informática (Mestrado, ISEC)",
      "Matemática (Universidade)",
    ]);
    const onlyIsec = filterGroups(groups, (u) => u.institution === "isec");
    expect(onlyIsec.map((g) => g.units.map((u) => u.slug))).toEqual([["so"], ["am"]]);
  });
});
