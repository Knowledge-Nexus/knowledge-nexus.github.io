// As opções de uma lista «Cadeira», agrupadas pelo curso (`lib/unitGroups.ts`).

import { Fragment } from "react";
import type { UnitGroup } from "../lib/unitGroups";

export function UnitOptions(props: { groups: UnitGroup[]; label: (key: string) => string }) {
  return (
    <>
      {props.groups.map((group) => {
        const options = group.units.map((unit) => (
          <option key={unit.key} value={unit.key}>
            {props.label(unit.key)}
          </option>
        ));
        return group.label === null ? (
          <Fragment key={group.key || "_"}>{options}</Fragment>
        ) : (
          <optgroup key={group.key || "_"} label={group.label}>
            {options}
          </optgroup>
        );
      })}
    </>
  );
}
