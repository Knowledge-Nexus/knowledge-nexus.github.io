import { describe, expect, it } from "vitest";
import type { UnitRow } from "../data/types";
import { alsoUnitsOf, withoutUnits, writeAlsoUnits } from "./alsoUnits";

const unit = (key: string) => ({ key, name: key }) as UnitRow;

describe("outras cadeiras do documento", () => {
  it("lê a lista sem repetições", () => {
    expect(alsoUnitsOf({})).toEqual([]);
    expect(
      alsoUnitsOf({
        also_units: { value: ["ufe/alga", "ufe/alga", "ufe/ed"], confidence: 1, method: "user" },
      }),
    ).toEqual(["ufe/alga", "ufe/ed"]);
  });

  it("grava sem a principal e apaga quando fica vazia", () => {
    const record: Record<string, unknown> = { classification: { unit: { value: "ufe/fg" } } };
    writeAlsoUnits(record, ["ufe/fg", "ufe/alga", "", "ufe/alga"], "ufe/fg", "aluna");
    const classification = record.classification as Record<string, { value: unknown }>;
    expect(classification.also_units).toMatchObject({ value: ["ufe/alga"], method: "user" });
    writeAlsoUnits(record, [], "ufe/fg", "aluna");
    expect(classification.also_units).toBeUndefined();
    expect(classification.unit).toEqual({ value: "ufe/fg" });
  });

  it("tira das listas a principal e as já escolhidas", () => {
    const groups = [
      { key: "lei", label: "Informática", units: [unit("a"), unit("b")] },
      { key: "", label: "Sem curso", units: [unit("c")] },
    ];
    expect(withoutUnits(groups, ["a", "c", null])).toEqual([
      { key: "lei", label: "Informática", units: [unit("b")] },
    ]);
  });
});
