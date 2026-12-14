// «Guardar também noutra cadeira»: um interruptor e, ligado, uma lista «Cadeira» por cada
// cadeira a mais (agrupadas pelo curso, sem a principal nem as já escolhidas).

import { useTranslation } from "react-i18next";
import { withoutUnits } from "../lib/alsoUnits";
import type { UnitGroup } from "../lib/unitGroups";
import { IconClose } from "./icons";
import { UnitOptions } from "./UnitOptions";

export function AlsoUnitsPicker(props: {
  /** As outras cadeiras escolhidas (uma linha vazia, "", enquanto se escolhe). */
  value: string[];
  onChange: (value: string[]) => void;
  /** A cadeira principal (não aparece nas listas). */
  primary: string | null | undefined;
  groups: UnitGroup[];
  label: (key: string) => string;
}) {
  const { t } = useTranslation();
  const { value, onChange } = props;
  const on = value.length > 0;
  const select =
    "w-full min-w-0 rounded-xl border border-line-strong bg-white py-1.5 pr-2 pl-2 text-sm";
  return (
    <div className="space-y-2">
      <label className="flex cursor-pointer items-center gap-2 text-sm text-ink-soft">
        <button
          type="button"
          role="switch"
          aria-checked={on}
          onClick={() => onChange(on ? [] : [""])}
          className={`relative inline-flex h-5 w-9 shrink-0 items-center rounded-full transition ${on ? "bg-pen" : "bg-line-strong"}`}
        >
          <span
            aria-hidden="true"
            className={`inline-block h-4 w-4 rounded-full bg-white shadow transition ${on ? "translate-x-4" : "translate-x-0.5"}`}
          />
        </button>
        <span>{t("also_units.toggle")}</span>
      </label>
      {on && (
        <div className="space-y-1.5 border-l-2 border-pen/30 pl-3">
          {value.map((key, index) => {
            const others = value.filter((_, i) => i !== index);
            const groups = withoutUnits(props.groups, [props.primary, ...others]);
            return (
              // biome-ignore lint/suspicious/noArrayIndexKey: linhas sem id (podem estar vazias)
              <div key={index} className="flex items-center gap-1.5">
                <select
                  className={select}
                  aria-label={t("also_units.unit", { n: index + 1 })}
                  value={key}
                  onChange={(e) =>
                    onChange(value.map((k, i) => (i === index ? e.target.value : k)))
                  }
                >
                  <option value="">{t("review.choose")}</option>
                  <UnitOptions groups={groups} label={props.label} />
                </select>
                <button
                  type="button"
                  className="shrink-0 rounded-lg p-1 text-muted hover:bg-paper hover:text-ink"
                  aria-label={t("also_units.remove")}
                  title={t("also_units.remove")}
                  onClick={() => onChange(value.filter((_, i) => i !== index))}
                >
                  <IconClose size={16} />
                </button>
              </div>
            );
          })}
          {value.every(Boolean) && (
            <button
              type="button"
              className="text-xs font-medium text-pen hover:underline"
              onClick={() => onChange([...value, ""])}
            >
              {t("also_units.add")}
            </button>
          )}
          <p className="text-xs text-muted">{t("also_units.hint")}</p>
        </div>
      )}
    </div>
  );
}
