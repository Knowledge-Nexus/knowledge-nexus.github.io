// As cadeiras agrupadas pelo curso a que pertencem, para as listas de escolha («Cadeira» em
// «A rever», na página do documento, na revisão em conjunto e na pesquisa). Uma cadeira de
// dois cursos aparece nos dois; as que não são de nenhum ficam em «Sem curso», no fim.

import type { CourseRow, CourseUnitRow, InstitutionRow, UnitRow } from "../data/types";
import { normalize } from "./normalize";
import { courseTitle, DEGREES } from "./reference";

export interface UnitGroup {
  /** Chave do curso ("" no grupo sem curso). */
  key: string;
  /** Nome do grupo; `null` quando não há cursos (a lista fica simples, sem grupos). */
  label: string | null;
  units: UnitRow[];
}

const byName = (a: UnitRow, b: UnitRow) =>
  a.name.localeCompare(b.name, "pt") || a.key.localeCompare(b.key);

export function unitGroups(
  units: UnitRow[],
  courses: CourseRow[],
  links: CourseUnitRow[],
  institutions: InstitutionRow[],
  noCourse: string,
): UnitGroup[] {
  const unitMap = new Map(units.map((u) => [u.key, u]));
  const titles = new Map(courses.map((c) => [c.key, courseTitle(c.name)]));
  // Dois cursos com o mesmo nome na mesma instituição (licenciatura e mestrado) levam o grau.
  const sameName = new Map<string, number>();
  const nameKey = (c: CourseRow) => `${c.institution}/${normalize(titles.get(c.key) ?? c.name)}`;
  for (const course of courses)
    sameName.set(nameKey(course), (sameName.get(nameKey(course)) ?? 0) + 1);
  const institutionOf = (slug: string) => {
    const inst = institutions.find((i) => i.slug === slug);
    return inst?.acronym ?? inst?.name ?? slug;
  };

  const placed = new Set<string>();
  const groups: UnitGroup[] = [];
  for (const course of courses) {
    const keys = new Set(links.filter((l) => l.course_key === course.key).map((l) => l.unit_key));
    const members = [...keys]
      .map((key) => unitMap.get(key))
      .filter((u): u is UnitRow => Boolean(u))
      .sort(byName);
    if (members.length === 0) continue;
    for (const unit of members) placed.add(unit.key);
    const extra = [
      (sameName.get(nameKey(course)) ?? 0) > 1 && course.degree
        ? (DEGREES.find((d) => d.slug === course.degree)?.label ?? course.degree)
        : null,
      institutions.length > 1 ? institutionOf(course.institution) : null,
    ].filter(Boolean);
    const title = titles.get(course.key) ?? course.name;
    groups.push({
      key: course.key,
      label: extra.length ? `${title} (${extra.join(", ")})` : title,
      units: members,
    });
  }
  groups.sort(
    (a, b) => (a.label ?? "").localeCompare(b.label ?? "", "pt") || a.key.localeCompare(b.key),
  );
  const rest = units.filter((u) => !placed.has(u.key)).sort(byName);
  if (groups.length === 0) return rest.length ? [{ key: "", label: null, units: rest }] : [];
  if (rest.length) groups.push({ key: "", label: noCourse, units: rest });
  return groups;
}

/** Só as cadeiras que passam no filtro (ex.: as de uma instituição); os grupos vazios saem. */
export function filterGroups(groups: UnitGroup[], keep: (unit: UnitRow) => boolean): UnitGroup[] {
  return groups
    .map((g) => ({ ...g, units: g.units.filter(keep) }))
    .filter((g) => g.units.length > 0);
}
