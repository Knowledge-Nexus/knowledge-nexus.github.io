import { useTranslation } from "react-i18next";
import { useNavigate } from "react-router";
import { IconEye } from "../../components/icons";
import { isPreviewRole, PREVIEW_ROLES } from "../../lib/preview";
import { usePreview } from "./previewContext";

/** Faixa no topo durante a pré-visualização: como quem se está a ver, trocar e sair. */
export function PreviewBanner() {
  const { t } = useTranslation();
  const preview = usePreview();
  const navigate = useNavigate();
  if (!preview?.role) return null;
  return (
    <div
      role="status"
      className="mb-6 flex flex-wrap items-center gap-x-4 gap-y-2 rounded-xl border border-clay/60 bg-clay-soft px-4 py-3 text-sm text-ink"
    >
      <span className="flex items-center gap-2 font-semibold text-clay">
        <IconEye size={16} /> {t("preview.banner", { role: t(`preview.roles.${preview.role}`) })}
      </span>
      <span className="text-ink-soft">{t("preview.banner_hint")}</span>
      <span className="ml-auto flex items-center gap-2">
        <select
          aria-label={t("preview.switch")}
          className="rounded-full border border-clay/40 bg-sheet px-3 py-1 text-sm"
          value={preview.role}
          onChange={(e) => {
            if (isPreviewRole(e.target.value)) preview.start(e.target.value);
          }}
        >
          {PREVIEW_ROLES.map((role) => (
            <option key={role} value={role}>
              {t(`preview.roles.${role}`)}
            </option>
          ))}
        </select>
        <button
          type="button"
          className="rounded-full bg-clay px-3 py-1 font-semibold text-white hover:bg-clay/90"
          onClick={() => {
            preview.stop();
            navigate("/admin?sec=ver-como");
          }}
        >
          {t("preview.exit")}
        </button>
      </span>
    </div>
  );
}
