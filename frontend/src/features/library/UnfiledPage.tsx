// «Por arrumar»: o material que ainda não está arrumado numa cadeira, para quem não arruma
// (quem arruma tem «A rever»). Só para ver, abrir e (com essa capacidade) descarregar.

import { useTranslation } from "react-i18next";
import { useSearchParams } from "react-router";
import { Card, Empty, ErrorBox, PageHeader, SearchField, Spinner } from "../../components/ui";
import { useApp } from "../../data/context";
import type { DocumentRow } from "../../data/types";
import { useLabels } from "../../lib/labels";
import { documentTitle, originalName } from "../../lib/titles";
import { searchDocuments, textMatcher } from "../../lib/unitSearch";
import { DocumentLink } from "./LibraryPage";

export function UnfiledPage() {
  const { t } = useTranslation();
  const { meta, login, indexLoading, indexError, can } = useApp();
  const labels = useLabels(meta);
  const [params, setParams] = useSearchParams();
  const query = params.get("procurar") ?? "";
  if (indexError) return <ErrorBox error={indexError} />;
  if (indexLoading) return <Spinner />;
  if (!meta) return <Empty>{t("pipeline.no_indices")}</Empty>;

  const all = meta.unfiled(login);
  const match = textMatcher(query);
  const docs = match
    ? searchDocuments(all, (d) =>
        match(
          documentTitle(d, labels, true),
          originalName(d),
          d.display_name,
          d.unit ? labels.unit(d.unit) : null,
          d.academic_year,
          d.bundle_name,
        ),
      )
    : all;
  // Agrupados pela cadeira sugerida (pelo nome); os que não têm nenhuma, no fim.
  const groups = new Map<string, DocumentRow[]>();
  for (const doc of docs) groups.set(doc.unit ?? "", [...(groups.get(doc.unit ?? "") ?? []), doc]);
  const ordered = [...groups.entries()].sort(([a], [b]) =>
    a === "" ? 1 : b === "" ? -1 : labels.unit(a).localeCompare(labels.unit(b), "pt"),
  );
  const setQuery = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set("procurar", value);
    else next.delete("procurar");
    setParams(next, { replace: true });
  };

  return (
    <div className="space-y-6">
      <PageHeader
        title={t("unfiled.title")}
        subtitle={`${t("unfiled.intro")} ${t(can.download ? "unfiled.open_download" : "unfiled.open_read")}${
          can.upload ? ` ${t("unfiled.yours")}` : ""
        }`}
      />
      {all.length === 0 ? (
        <Empty>{t("unfiled.empty")}</Empty>
      ) : (
        <>
          <div className="flex flex-wrap items-center gap-2">
            <SearchField value={query} onChange={setQuery} label={t("unfiled.search")} />
            <span className="text-sm text-muted" aria-live="polite">
              {t("library.search_count", { count: docs.length })}
            </span>
          </div>
          {docs.length === 0 && <Empty>{t("library.search_empty", { query })}</Empty>}
          {ordered.map(([unit, list]) => (
            <Card
              key={unit || "sem-cadeira"}
              title={unit ? labels.unit(unit) : t("unfiled.no_unit")}
            >
              <div className="divide-y divide-line">
                {list.map((doc) => (
                  <DocumentLink key={doc.id} doc={doc} noStatus />
                ))}
              </div>
            </Card>
          ))}
        </>
      )}
    </div>
  );
}
