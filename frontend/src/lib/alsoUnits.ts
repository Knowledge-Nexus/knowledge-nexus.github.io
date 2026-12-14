// Guardar um documento também noutra cadeira (`classification.also_units`): o documento fica
// arrumado na cadeira principal e aparece também nas outras (lista de chaves). Só o dono as
// escolhe (método "user"); o motor guarda-as e passa-as aos ficheiros do mesmo conjunto.

import type { Classification } from "../data/types";
import type { UnitGroup } from "./unitGroups";

/** As outras cadeiras do documento (sem repetições). */
export function alsoUnitsOf(classification: Classification): string[] {
  const value = classification.also_units?.value;
  const list = Array.isArray(value) ? value : value ? [value] : [];
  return [...new Set(list.map(String).filter(Boolean))];
}

/**
 * Grava as outras cadeiras no registo YAML do documento. Tira as repetições e a cadeira
 * principal; sem nenhuma, apaga o campo.
 */
export function writeAlsoUnits(
  record: Record<string, unknown>,
  keys: string[],
  primary: string | null | undefined,
  login: string,
) {
  const classification = (record.classification as Record<string, unknown> | undefined) ?? {};
  const value = [...new Set(keys.filter((k) => k && k !== primary))];
  if (value.length === 0) delete classification.also_units;
  else
    classification.also_units = {
      value,
      confidence: 1,
      method: "user",
      reasons: [{ code: "user.set", params: { login } }],
    };
  record.classification = classification;
}

/** Os grupos da lista «Cadeira» sem as cadeiras indicadas (e sem grupos vazios). */
export function withoutUnits(groups: UnitGroup[], exclude: (string | null | undefined)[]) {
  const skip = new Set(exclude.filter(Boolean));
  return groups
    .map((group) => ({ ...group, units: group.units.filter((u) => !skip.has(u.key)) }))
    .filter((group) => group.units.length > 0);
}
