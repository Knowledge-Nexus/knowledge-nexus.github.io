import { type DragEvent, useState } from "react";
import { useTranslation } from "react-i18next";
import { Link, useSearchParams } from "react-router";
import { FileBadge } from "../../components/FileBadge";
import { IconDownload, IconGlobe, IconLock, IconSearch, IconStack } from "../../components/icons";
import {
  Badge,
  Button,
  Card,
  EditButton,
  Empty,
  ErrorBox,
  Notice,
  PageHeader,
  Spinner,
  unitColor,
} from "../../components/ui";
import { PublicBadge, TypeVisibility, UnitVisibility } from "../../components/Visibility";
import { useApp } from "../../data/context";
import type { DocumentRow } from "../../data/types";
import { joinBundle, separateBundle, suggestBundleName } from "../../lib/bundles";
import { groupByYear, yearLabel } from "../../lib/docOrder";
import { downloadZip } from "../../lib/download";
import { useLabels } from "../../lib/labels";
import { useRemovals } from "../../lib/removal";
import { documentDate, documentTitle, originalName } from "../../lib/titles";
import { typeColor } from "../../lib/typeColors";
import { searchDocuments, textMatcher } from "../../lib/unitSearch";
import { useFieldSaver } from "../document/DocumentFields";
import { QuestionBank } from "../questions/QuestionBank";
import { CourseCreator } from "./CourseManager";
import { InstitutionManager } from "./InstitutionManager";
import { Shelves } from "./Shelves";
import { UnitCourses } from "./UnitCourses";
import { UnitCreator } from "./UnitCreator";
import { UnitEditor } from "./UnitEditor";

const DOC_DRAG = "application/x-nexus-docs";

/** Arrumado na cadeira certa com o tipo em dúvida (o motor marca-o com `type.to_confirm`). */
export function typeToConfirm(doc: DocumentRow): boolean {
  return (
    doc.classification.document_type?.reasons?.some((r) => r.code === "type.to_confirm") ?? false
  );
}

export function DocumentLink(props: {
  doc: DocumentRow;
  showUnit?: boolean;
  /** Numa lista já agrupada por tipo, o tipo não se repete no título. */
  groupedByType?: boolean;
  selected?: boolean;
  onSelect?: (on: boolean) => void;
  /** Lápis para mudar o nome (quem arruma; na página da cadeira). */
  renamable?: boolean;
}) {
  const { t } = useTranslation();
  const { meta, to, readOnly, can, login } = useApp();
  const labels = useLabels(meta);
  const { doc } = props;
  const [renaming, setRenaming] = useState(false);
  // O nome acabado de gravar (ou o automático, ao voltar a ele) até o índice ser actualizado.
  const [shown, setShown] = useState<string | null>(null);
  const userTitle = doc.classification.title?.value as string | undefined;
  const automatic = documentTitle(
    { ...doc, classification: { ...doc.classification, title: undefined } },
    labels,
    !props.groupedByType,
  );
  const title = shown ?? documentTitle(doc, labels, !props.groupedByType);
  const file = originalName(doc);
  const canRename = Boolean(props.renamable) && !readOnly && doc.owner === login;
  if (renaming)
    return (
      <RenameForm
        doc={doc}
        current={shown ?? userTitle ?? title}
        hasUserTitle={Boolean(userTitle) && shown !== automatic}
        onDone={(next) => {
          if (next !== undefined) setShown(next ?? automatic);
          setRenaming(false);
        }}
      />
    );
  const details = [
    props.showUnit ? (doc.unit ? labels.unit(doc.unit) : t("library.no_unit")) : null,
    documentDate(doc, labels),
    file !== title ? file : null,
  ].filter(Boolean);
  return (
    <div className="group flex items-center gap-2 rounded-xl px-1 transition hover:bg-paper">
      {props.onSelect && (
        <input
          type="checkbox"
          className="ml-1 h-4 w-4 shrink-0 accent-[var(--color-pen)]"
          checked={props.selected ?? false}
          onChange={(e) => props.onSelect?.(e.target.checked)}
          aria-label={t("library.select_doc", { name: title })}
        />
      )}
      <Link
        to={to(`/documento/${doc.id}`)}
        className="flex min-w-0 flex-1 items-center gap-3 py-2"
        title={doc.display_name}
      >
        <FileBadge ext={doc.ext} kind={doc.kind} />
        <span className="min-w-0 flex-1">
          <span className="block truncate text-sm font-medium text-ink">{title}</span>
          {details.length > 0 && (
            <span className="block truncate text-xs text-muted">{details.join(" · ")}</span>
          )}
        </span>
        <span className="flex shrink-0 gap-1">
          {can.visibility && <PublicBadge value={doc.visibility} />}
          {doc.needs_review && <Badge tone="warn">{t("nav.review")}</Badge>}
          {!readOnly && !doc.needs_review && typeToConfirm(doc) && (
            <span title={t("library.type_to_confirm_hint")}>
              <Badge tone="info">{t("library.type_to_confirm")}</Badge>
            </span>
          )}
        </span>
      </Link>
      {canRename && (
        <EditButton
          className="opacity-60 group-hover:opacity-100 focus-visible:opacity-100"
          label={t("edit.rename_doc", { name: title })}
          onClick={() => setRenaming(true)}
        />
      )}
    </div>
  );
}

/**
 * Mudar o nome de um documento na lista (grava `classification.title`, como o lápis na página
 * do documento). `onDone(undefined)`: cancelado; `null`: voltou ao nome automático.
 */
function RenameForm(props: {
  doc: DocumentRow;
  current: string;
  hasUserTitle: boolean;
  onDone: (next?: string | null) => void;
}) {
  const { t } = useTranslation();
  const [value, setValue] = useState(props.current);
  const { save, busy, error } = useFieldSaver(props.doc);
  const name = originalName(props.doc);
  return (
    <form
      className="space-y-2 px-1 py-2"
      aria-label={t("edit.rename_doc", { name: props.current })}
      onSubmit={(e) => {
        e.preventDefault();
        const next = value.trim();
        void save("title", next).then((ok) => ok && props.onDone(next));
      }}
    >
      <input
        className="w-full rounded-lg border border-line-strong bg-white px-2 py-1 text-sm"
        aria-label={t("edit.new_name", { name })}
        value={value}
        autoFocus
        onChange={(e) => setValue(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === "Escape") props.onDone();
        }}
      />
      <div className="flex flex-wrap gap-1.5">
        <Button type="submit" disabled={busy || !value.trim()}>
          {busy ? t("common.saving") : t("common.save")}
        </Button>
        {props.hasUserTitle && (
          <Button
            variant="secondary"
            disabled={busy}
            onClick={() => void save("title", null).then((ok) => ok && props.onDone(null))}
          >
            {t("edit.title_reset")}
          </Button>
        )}
        <Button variant="ghost" disabled={busy} onClick={() => props.onDone()}>
          {t("common.cancel")}
        </Button>
      </div>
      {error ? <ErrorBox error={error} /> : null}
    </form>
  );
}

/** Um conjunto aparece como uma só entrada: o principal, com os outros por baixo. */
export function bundleEntries(docs: DocumentRow[]): { doc: DocumentRow; members: DocumentRow[] }[] {
  const groups = new Map<string, DocumentRow[]>();
  for (const doc of docs) {
    if (doc.bundle_id) groups.set(doc.bundle_id, [...(groups.get(doc.bundle_id) ?? []), doc]);
  }
  const out: { doc: DocumentRow; members: DocumentRow[] }[] = [];
  const seen = new Set<string>();
  for (const doc of docs) {
    if (seen.has(doc.id)) continue;
    const group = doc.bundle_id ? (groups.get(doc.bundle_id) ?? []) : [];
    if (group.length > 1) {
      const lead = group.find((d) => d.id === d.bundle_lead) ?? group[0]!;
      out.push({ doc: lead, members: group.filter((d) => d.id !== lead.id) });
      for (const d of group) seen.add(d.id);
    } else {
      out.push({ doc, members: [] });
      seen.add(doc.id);
    }
  }
  return out;
}

/** Os outros ficheiros de um conjunto, por baixo do principal. */
export function BundleMembers(props: { lead: DocumentRow; members: DocumentRow[] }) {
  const { t } = useTranslation();
  const { to } = useApp();
  if (props.members.length === 0) return null;
  return (
    <div className="mb-2 ml-11 border-l-2 border-gold/50 pl-3">
      <p className="flex items-center gap-1 text-xs text-muted">
        <IconStack size={13} />
        {t("bundle.label", { name: props.lead.bundle_name, count: props.members.length + 1 })}
      </p>
      <ul className="mt-1 space-y-0.5">
        {props.members.map((m) => (
          <li key={m.id}>
            <Link
              to={to(`/documento/${m.id}`)}
              className="flex items-center gap-2 rounded-lg px-1 py-0.5 text-sm text-ink-soft hover:bg-paper hover:text-pen"
              title={m.display_name}
            >
              <span className="scale-75">
                <FileBadge ext={m.ext} kind={m.kind} />
              </span>
              <span className="truncate">{originalName(m)}</span>
            </Link>
          </li>
        ))}
      </ul>
    </div>
  );
}

/** Ordem dentro de um tipo: mais recentes primeiro (ano, data da prova), depois o título. */
function UnitDetail(props: { unitKey: string }) {
  const { t } = useTranslation();
  const { meta, login, to, source, readOnly, can, notifyCommit } = useApp();
  const labels = useLabels(meta);
  const [params, setParams] = useSearchParams();
  const removals = useRemovals();
  // Escolher documentos serve para descarregar ou arrumar; o Observador não faz nenhum dos dois.
  const selectable = can.download || !readOnly;
  const [selected, setSelected] = useState<Set<string>>(new Set());
  const [busy, setBusy] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [dropType, setDropType] = useState<string | null>(null);
  const [error, setError] = useState<unknown>(null);
  const [editing, setEditing] = useState(false);
  const [unitSaved, setUnitSaved] = useState(false);
  const year = params.get("ano") ?? "";
  const onlyToConfirm = params.get("confirmar") === "1";
  const query = params.get("procurar") ?? "";
  const match = textMatcher(query);
  if (!meta) return null;
  const unit = labels.units.find((u) => u.key === props.unitKey);
  // O que acabaste de remover já não aparece, mesmo antes de o índice ser actualizado.
  const allDocs = meta
    .documents({
      owner: login,
      unit: props.unitKey,
      filedOnly: true,
      academicYear: year || undefined,
    })
    .filter((d) => !removals.hidden.has(d.id));
  const toConfirm = allDocs.filter(typeToConfirm).length;
  // Banco de perguntas: os enunciados da cadeira com perguntas visíveis (um por conteúdo).
  const questionCounts = meta.questionCounts();
  const exams = allDocs.filter(
    (d, i) =>
      (questionCounts.get(d.sha256) ?? 0) > 0 &&
      allDocs.findIndex((o) => o.sha256 === d.sha256) === i,
  );
  const questionTotal = exams.reduce((n, d) => n + (questionCounts.get(d.sha256) ?? 0), 0);
  const showQuestions = questionTotal > 0 && params.get("ver") === "perguntas";
  const setView = (view: "material" | "perguntas") => {
    const next = new URLSearchParams(params);
    if (view === "perguntas") next.set("ver", "perguntas");
    else next.delete("ver");
    setParams(next);
  };
  // Com mais de um ano lectivo na cadeira, cada cartão separa-os (o mesmo "FT 1" de dois anos
  // parecia repetido).
  const manyYears = new Set(allDocs.map((d) => d.academic_year ?? "")).size > 1;
  const titleOf = (doc: DocumentRow) => documentTitle(doc, labels);
  const shown = onlyToConfirm ? allDocs.filter(typeToConfirm) : allDocs;
  // A pesquisa da cadeira: título, nome do ficheiro, tipo, ano lectivo e conjunto.
  const docs = match
    ? searchDocuments(shown, (d) =>
        match(
          titleOf(d),
          originalName(d),
          d.display_name,
          d.document_type ? labels.term("document_types", d.document_type) : null,
          d.academic_year,
          d.bundle_name,
        ),
      )
    : shown;
  const setQuery = (value: string) => {
    const next = new URLSearchParams(params);
    if (value) next.set("procurar", value);
    else next.delete("procurar");
    setParams(next, { replace: true });
  };
  const byType = new Map<string, DocumentRow[]>();
  for (const doc of docs) {
    const key = doc.document_type ?? "outros";
    byType.set(key, [...(byType.get(key) ?? []), doc]);
  }
  const typeOrder = labels.vocab.document_types.map((v) => v.slug);
  const color = unitColor(props.unitKey);
  const unitName = unit?.acronym ?? unit?.name ?? props.unitKey;
  const chosen = docs.filter((d) => selected.has(d.id));
  const select = (ids: string[], on: boolean) =>
    setSelected((current) => {
      const next = new Set(current);
      for (const id of ids) {
        if (on) next.add(id);
        else next.delete(id);
      }
      return next;
    });

  async function download(list: DocumentRow[], name: string) {
    setError(null);
    setNotice(null);
    try {
      await downloadZip(source, list, labels, name, (done, total) =>
        setBusy(t("library.zipping", { done, total })),
      );
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  }

  async function bundle(list: DocumentRow[], action: "join" | "separate") {
    let name = "";
    if (action === "join") {
      name = window.prompt(t("bundle.name_prompt"), suggestBundleName(list))?.trim() ?? "";
      if (!name) return;
    }
    setError(null);
    setBusy(t("common.saving"));
    try {
      if (action === "join") await joinBundle(source, list, name);
      else await separateBundle(source, list);
      notifyCommit();
      setSelected(new Set());
      setNotice(t(action === "join" ? "bundle.joined" : "bundle.separated"));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  }

  /** Grava o tipo de cada documento como escolha tua (`method: user`). */
  async function writeTypes(
    list: DocumentRow[],
    typeOf: (doc: DocumentRow) => string,
    message: string,
    done: string,
  ) {
    if (list.length === 0) return;
    setError(null);
    setBusy(t("common.saving"));
    try {
      await source.patchDocuments(
        list.map((d) => ({
          id: d.id,
          patch: (record) => {
            const classification = (record.classification as Record<string, unknown>) ?? {};
            classification.document_type = {
              value: typeOf(d),
              confidence: 1,
              method: "user",
              reasons: [{ code: "user.set", params: { login } }],
            };
            record.classification = classification;
          },
        })),
        message,
      );
      notifyCommit();
      setSelected(new Set());
      setNotice(done);
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  }

  /** Arrastar documentos para outro cartão muda o tipo (fica definido por ti). */
  function changeType(ids: string[], type: string) {
    const list = docs.filter((d) => ids.includes(d.id) && d.document_type !== type);
    return writeTypes(
      list,
      () => type,
      `tipo: ${list.length} documento(s) → ${type}`,
      t("library.type_changed", { type: labels.term("document_types", type) }),
    );
  }

  /** O tipo proposto estava certo: fica confirmado (deixa de estar "por confirmar"). */
  function confirmTypes(list: DocumentRow[]) {
    const pending = list.filter((d) => typeToConfirm(d) && d.document_type);
    return writeTypes(
      pending,
      (d) => d.document_type ?? "outros",
      `tipo confirmado: ${pending.length} documento(s)`,
      t("library.types_confirmed", { count: pending.length }),
    );
  }

  function dropOnType(event: DragEvent, type: string) {
    setDropType(null);
    const raw = event.dataTransfer.getData(DOC_DRAG);
    if (!raw) return;
    event.preventDefault();
    void changeType(JSON.parse(raw) as string[], type);
  }

  async function setVisibility(list: DocumentRow[], value: "public" | "private") {
    if (value === "public" && !window.confirm(t("visibility.confirm_text"))) return;
    setError(null);
    setBusy(t("common.saving"));
    try {
      await source.patchDocuments(
        list.map((d) => ({
          id: d.id,
          patch: (record) => {
            record.visibility = value;
          },
        })),
        `visibilidade: ${list.length} documento(s) → ${value}`,
      );
      notifyCommit();
      setSelected(new Set());
      setNotice(t("visibility.saved"));
    } catch (err) {
      setError(err);
    } finally {
      setBusy(null);
    }
  }

  const types = [...byType.entries()].sort(
    ([a], [b]) => typeOrder.indexOf(a) - typeOrder.indexOf(b),
  );
  // Largar um documento num tipo (no cartão ou na lista de tipos) muda-lhe o tipo.
  const dropZone = (type: string) => ({
    onDragOver: (e: DragEvent) => {
      if (readOnly || !e.dataTransfer.types.includes(DOC_DRAG)) return;
      e.preventDefault();
      e.dataTransfer.dropEffect = "move";
      setDropType(type);
    },
    onDragLeave: () => setDropType((h) => (h === type ? null : h)),
    onDrop: (e: DragEvent) => dropOnType(e, type),
  });
  const goTo = (type: string) =>
    document.getElementById(`tipo-${type}`)?.scrollIntoView({ behavior: "smooth", block: "start" });

  return (
    <div className="space-y-5 pb-20">
      <Link to={to("/biblioteca")} className="text-sm text-pen hover:underline">
        ← {t("library.back")}
      </Link>

      <header className="flex overflow-hidden rounded-2xl border border-line bg-sheet">
        <span className="w-2 shrink-0" style={{ backgroundColor: color }} />
        <div className="min-w-0 flex-1">
          <div className="flex flex-wrap items-start justify-between gap-4 px-6 pt-5 pb-4">
            <div className="min-w-0 space-y-1">
              <p className="text-xs font-semibold tracking-wider uppercase" style={{ color }}>
                {unit?.acronym ?? unit?.code ?? ""}
              </p>
              <div className="flex items-start gap-1">
                <h1 className="font-serif text-3xl font-semibold text-ink">
                  {unit?.name ?? props.unitKey}
                </h1>
                {!readOnly && unit && !editing && (
                  <EditButton
                    className="mt-1.5"
                    label={t("unit_edit.pencil", { name: unit.name })}
                    onClick={() => {
                      setEditing(true);
                      setUnitSaved(false);
                    }}
                  />
                )}
              </div>
              {unit?.lecturers.length ? (
                <p className="text-sm text-muted">{unit.lecturers.join(", ")}</p>
              ) : null}
              {unit && (
                <div className="pt-2">
                  <UnitCourses key={props.unitKey} unit={unit} />
                </div>
              )}
            </div>
            <div className="flex flex-wrap items-center gap-2">
              {unitSaved && <span className="text-sm text-sage">✓ {t("common.pending_sync")}</span>}
              {!readOnly && unit && (
                <Button
                  variant="secondary"
                  onClick={() => {
                    setEditing((v) => !v);
                    setUnitSaved(false);
                  }}
                >
                  {t("unit_edit.open")}
                </Button>
              )}
              {docs.length > 0 && can.download && (
                <Button
                  variant="secondary"
                  disabled={busy !== null}
                  onClick={() => void download(docs, unitName)}
                >
                  <IconDownload size={16} /> {t("library.download_all", { count: docs.length })}
                </Button>
              )}
            </div>
          </div>
          {editing && unit && (
            <div className="border-t border-line px-6 py-4">
              <UnitEditor
                key={props.unitKey}
                unit={unit}
                onClose={() => setEditing(false)}
                onSaved={() => {
                  setEditing(false);
                  setUnitSaved(true);
                }}
              />
            </div>
          )}
          {!readOnly && (
            <div className="border-t border-line bg-paper/60 px-6 py-3">
              <UnitVisibility key={props.unitKey} unitKey={props.unitKey} />
            </div>
          )}
        </div>
      </header>

      {questionTotal > 0 && (
        <div
          role="tablist"
          aria-label={t("questions.tabs")}
          className="flex gap-1 border-b border-line"
        >
          {(["material", "perguntas"] as const).map((view) => {
            const active = (view === "perguntas") === showQuestions;
            return (
              <button
                key={view}
                type="button"
                role="tab"
                aria-selected={active}
                onClick={() => setView(view)}
                className={`-mb-px border-b-2 px-4 py-2 text-sm font-medium transition ${active ? "border-pen text-pen" : "border-transparent text-ink-soft hover:text-ink"}`}
              >
                {view === "material"
                  ? t("questions.tab_material")
                  : t("questions.tab_questions", { count: questionTotal })}
              </button>
            );
          })}
        </div>
      )}

      <div className="flex flex-wrap items-center gap-2">
        <label className="search-field flex min-w-56 flex-1 items-center gap-2 rounded-full border border-line-strong bg-sheet px-3 py-1.5 text-sm focus-within:border-pen focus-within:ring-2 focus-within:ring-pen/30 sm:max-w-sm">
          <IconSearch size={15} className="shrink-0 text-muted" />
          <input
            type="search"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder={
              showQuestions ? t("library.search_questions") : t("library.search_placeholder")
            }
            aria-label={
              showQuestions ? t("library.search_questions") : t("library.search_placeholder")
            }
            className="min-w-0 flex-1 bg-transparent outline-none placeholder:text-muted"
          />
        </label>
        {match && !showQuestions && (
          <span className="text-sm text-muted" aria-live="polite">
            {t("library.search_count", { count: docs.length })}
          </span>
        )}
        <select
          aria-label={t("library.all_years")}
          className="rounded-full border border-line-strong bg-sheet px-3 py-1.5 text-sm"
          value={year}
          onChange={(e) => {
            const next = new URLSearchParams(params);
            if (e.target.value) next.set("ano", e.target.value);
            else next.delete("ano");
            setParams(next);
          }}
        >
          <option value="">{t("library.all_years")}</option>
          {meta.academicYears().map((y) => (
            <option key={y}>{y}</option>
          ))}
        </select>
        {!readOnly && !showQuestions && (toConfirm > 0 || onlyToConfirm) && (
          <label className="flex items-center gap-2 rounded-full border border-line-strong bg-sheet px-3 py-1.5 text-sm">
            <input
              type="checkbox"
              className="h-4 w-4 accent-[var(--color-pen)]"
              checked={onlyToConfirm}
              onChange={(e) => {
                const next = new URLSearchParams(params);
                if (e.target.checked) next.set("confirmar", "1");
                else next.delete("confirmar");
                setParams(next);
              }}
            />
            {t("library.only_to_confirm", { count: toConfirm })}
          </label>
        )}
        {!readOnly && !showQuestions && types.length > 1 && (
          <p className="text-xs text-muted sm:ml-auto">{t("library.drag_type_hint")}</p>
        )}
      </div>

      {error ? <ErrorBox error={error} /> : null}
      {notice && <Notice>{notice}</Notice>}
      {showQuestions ? (
        <QuestionBank docs={exams} focus={params.get("exame")} match={match} />
      ) : (
        <>
          {docs.length === 0 && (
            <Empty>
              {match ? t("library.search_empty", { query: query.trim() }) : t("library.empty")}
            </Empty>
          )}

          {types.length > 0 && (
            <div className="grid grid-cols-[minmax(0,1fr)] items-start gap-6 lg:grid-cols-[15rem_minmax(0,1fr)]">
              <nav aria-label={t("library.types_nav")} className="min-w-0 lg:sticky lg:top-4">
                <p className="mb-2 hidden text-xs font-semibold tracking-wider text-muted uppercase lg:block">
                  {t("library.types_nav")}
                </p>
                <ul className="flex gap-2 overflow-x-auto pb-1 lg:flex-col lg:gap-1 lg:overflow-visible lg:pb-0">
                  {types.map(([type, list]) => (
                    <li key={type} className="shrink-0">
                      <button
                        type="button"
                        {...dropZone(type)}
                        onClick={() => goTo(type)}
                        className={`flex w-full items-center justify-between gap-3 rounded-xl border px-3 py-2 text-left text-sm whitespace-nowrap transition hover:border-line-strong hover:bg-sheet ${dropType === type ? "border-gold bg-marker-soft" : "border-transparent"}`}
                      >
                        <span className="flex min-w-0 items-center gap-2">
                          <span
                            aria-hidden="true"
                            className="h-2.5 w-2.5 shrink-0 rounded-[3px]"
                            style={{ background: typeColor(labels.vocab.document_types, type) }}
                          />
                          <span
                            className="truncate text-ink"
                            title={labels.term("document_types", type)}
                          >
                            {labels.term("document_types", type)}
                          </span>
                        </span>
                        <span className="rounded-full bg-paper px-2 text-xs text-muted">
                          {list.length}
                        </span>
                      </button>
                    </li>
                  ))}
                </ul>
              </nav>

              <div className="space-y-6">
                {types.map(([type, list]) => {
                  const years = groupByYear(list, titleOf);
                  const sorted = years.flatMap((g) => g.docs);
                  const ids = sorted.map((d) => d.id);
                  const all = ids.every((id) => selected.has(id));
                  const label = labels.term("document_types", type);
                  return (
                    // biome-ignore lint/a11y/useSemanticElements: zona de largar, não um formulário
                    <div
                      key={type}
                      id={`tipo-${type}`}
                      role="group"
                      aria-label={label}
                      {...dropZone(type)}
                      className={`scroll-mt-4 rounded-2xl border-l-4 transition ${dropType === type ? "ring-2 ring-gold ring-offset-4 ring-offset-paper" : ""}`}
                      style={{ borderLeftColor: typeColor(labels.vocab.document_types, type) }}
                    >
                      <Card
                        title={
                          <span className="flex items-center gap-2">
                            {selectable && (
                              <input
                                type="checkbox"
                                className="h-4 w-4 accent-[var(--color-pen)]"
                                checked={all}
                                onChange={() => select(ids, !all)}
                                aria-label={t("library.select_type", { type: label })}
                              />
                            )}
                            {label}
                            <span className="font-sans text-xs font-normal text-muted">
                              {list.length}
                            </span>
                          </span>
                        }
                        actions={
                          <div className="flex flex-wrap items-center justify-end gap-2 text-xs text-muted">
                            {can.visibility && (
                              <>
                                <span className="hidden sm:inline">{t("visibility.type_row")}</span>
                                <TypeVisibility unitKey={props.unitKey} documentType={type} />
                              </>
                            )}
                            {can.download && (
                              <button
                                type="button"
                                className="rounded-full p-1.5 text-muted hover:bg-paper hover:text-pen"
                                title={t("library.download_type", { type: label })}
                                aria-label={t("library.download_type", { type: label })}
                                disabled={busy !== null}
                                onClick={() => void download(sorted, `${unitName} - ${label}`)}
                              >
                                <IconDownload size={16} />
                              </button>
                            )}
                          </div>
                        }
                      >
                        <div className="space-y-4">
                          {years.map((group) => (
                            <div key={group.year ?? "sem-ano"}>
                              {manyYears && (
                                <h3 className="mb-1 text-xs font-semibold tracking-wider text-muted uppercase">
                                  {group.year
                                    ? t("library.academic_year", { year: yearLabel(group.year) })
                                    : t("library.no_academic_year")}
                                </h3>
                              )}
                              <div className="grid grid-cols-[repeat(auto-fill,minmax(min(100%,20rem),1fr))] gap-x-6 border-t border-line">
                                {bundleEntries(group.docs).map(({ doc, members }) => {
                                  const ids = [doc.id, ...members.map((m) => m.id)];
                                  return (
                                    // biome-ignore lint/a11y/noStaticElementInteractions: o documento arrasta-se para outro tipo
                                    <div
                                      key={doc.id}
                                      className="min-w-0 border-b border-line"
                                      draggable={!readOnly}
                                      onDragStart={(e) => {
                                        // A seleccionar texto ao mudar um nome, não se arrasta.
                                        const active = document.activeElement;
                                        if (
                                          active?.tagName === "INPUT" &&
                                          e.currentTarget.contains(active)
                                        ) {
                                          e.preventDefault();
                                          return;
                                        }
                                        const moving = ids.some((id) => selected.has(id))
                                          ? [...new Set([...selected, ...ids])]
                                          : ids;
                                        e.dataTransfer.setData(DOC_DRAG, JSON.stringify(moving));
                                        e.dataTransfer.effectAllowed = "all";
                                      }}
                                    >
                                      <DocumentLink
                                        doc={doc}
                                        groupedByType
                                        renamable
                                        selected={ids.every((id) => selected.has(id))}
                                        onSelect={selectable ? (on) => select(ids, on) : undefined}
                                      />
                                      <BundleMembers lead={doc} members={members} />
                                    </div>
                                  );
                                })}
                              </div>
                            </div>
                          ))}
                        </div>
                      </Card>
                    </div>
                  );
                })}
              </div>
            </div>
          )}
          {(chosen.length > 0 || busy) && (
            <div className="leather fixed inset-x-0 bottom-0 z-20 border-t border-gold/40 px-4 py-3 text-white lg:left-[17rem]">
              <div className="mx-auto flex max-w-6xl flex-wrap items-center gap-2">
                <span className="flex-1 text-sm">
                  {busy ?? t("library.selected", { count: chosen.length })}
                </span>
                {chosen.length > 0 && !busy && (
                  <>
                    {can.download && (
                      <Button onClick={() => void download(chosen, `${unitName} - selecção`)}>
                        <IconDownload size={16} /> {t("library.download_selected")}
                      </Button>
                    )}
                    {!readOnly && chosen.some(typeToConfirm) && (
                      <Button variant="secondary" onClick={() => void confirmTypes(chosen)}>
                        {t("library.confirm_types", {
                          count: chosen.filter(typeToConfirm).length,
                        })}
                      </Button>
                    )}
                    {can.visibility && (
                      <>
                        <Button
                          variant="secondary"
                          onClick={() => void setVisibility(chosen, "public")}
                        >
                          <IconGlobe size={15} /> {t("library.make_public")}
                        </Button>
                        <Button
                          variant="secondary"
                          onClick={() => void setVisibility(chosen, "private")}
                        >
                          <IconLock size={15} /> {t("library.make_private")}
                        </Button>
                      </>
                    )}
                    {!readOnly && chosen.length >= 2 && (
                      <Button variant="secondary" onClick={() => void bundle(chosen, "join")}>
                        <IconStack size={15} /> {t("bundle.join")}
                      </Button>
                    )}
                    {!readOnly && chosen.some((d) => d.bundle_id) && (
                      <Button variant="secondary" onClick={() => void bundle(chosen, "separate")}>
                        {t("bundle.separate")}
                      </Button>
                    )}
                    <Button variant="ghost" onClick={() => setSelected(new Set())}>
                      <span className="text-gold-light">{t("library.clear_selection")}</span>
                    </Button>
                  </>
                )}
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
}

export function LibraryPage() {
  const { t } = useTranslation();
  const { meta, login, indexLoading, indexError, to, readOnly } = useApp();
  const labels = useLabels(meta);
  const [params] = useSearchParams();
  const [organizing, setOrganizing] = useState(false);
  const [creating, setCreating] = useState(false);
  const [creatingCourse, setCreatingCourse] = useState(false);
  const [institutionsOpen, setInstitutionsOpen] = useState(false);
  const [institutionToEdit, setInstitutionToEdit] = useState<string | null>(null);
  const selectedUnit = params.get("uc") ?? "";

  if (indexError) return <ErrorBox error={indexError} />;
  if (indexLoading) return <Spinner />;
  if (!meta) return <Empty>{t("pipeline.no_indices")}</Empty>;
  if (selectedUnit) return <UnitDetail unitKey={selectedUnit} />;

  const unfiled = meta.unfiled(login);
  return (
    <div className="space-y-8">
      <PageHeader
        title={t("library.title")}
        actions={
          !readOnly ? (
            <div className="flex flex-wrap gap-2">
              <Button variant="secondary" onClick={() => setInstitutionsOpen((v) => !v)}>
                {t("institution_edit.open")}
              </Button>
              <Button variant="secondary" onClick={() => setCreatingCourse((v) => !v)}>
                {t("course_create.open")}
              </Button>
              <Button variant="secondary" onClick={() => setCreating((v) => !v)}>
                {t("unit_create.open")}
              </Button>
              {labels.units.length > 0 && (
                <Button variant="secondary" onClick={() => setOrganizing((v) => !v)}>
                  {t(organizing ? "courses.organize_close" : "courses.organize")}
                </Button>
              )}
            </div>
          ) : undefined
        }
      />
      {institutionsOpen && (
        <InstitutionManager
          key={institutionToEdit ?? ""}
          initial={institutionToEdit}
          onDone={() => {
            setInstitutionsOpen(false);
            setInstitutionToEdit(null);
          }}
        />
      )}
      {creatingCourse && <CourseCreator onDone={() => setCreatingCourse(false)} />}
      {creating && <UnitCreator onDone={() => setCreating(false)} />}
      {organizing && (
        <Card title={t("courses.organize_title")}>
          <p className="mb-3 text-sm text-ink-soft">{t("courses.organize_help")}</p>
          <ul className="divide-y divide-line">
            {labels.units.map((unit) => (
              <li key={unit.key} className="py-3">
                <p className="mb-1 font-serif font-semibold text-ink">
                  {unit.acronym ? `${unit.acronym} · ` : ""}
                  {unit.name}
                </p>
                <UnitCourses unit={unit} />
              </li>
            ))}
          </ul>
        </Card>
      )}
      {unfiled.length > 0 && readOnly && (
        <Card title={t("library.unfiled_view_only")}>
          <p className="mb-2 text-sm text-ink-soft">{t("library.unfiled_view_only_help")}</p>
          <div className="divide-y divide-line">
            {unfiled.map((doc) => (
              <DocumentLink key={doc.id} doc={doc} showUnit />
            ))}
          </div>
        </Card>
      )}
      {unfiled.length > 0 && !readOnly && (
        <Link
          to={to("/rever")}
          className="block rounded-2xl border border-marker/60 bg-marker-soft px-5 py-4 text-sm text-ink"
        >
          <strong>{t("library.unfiled")}</strong> ({unfiled.length}): {t("library.unfiled_help")}
        </Link>
      )}
      {labels.units.length === 0 && <Empty>{t("library.empty")}</Empty>}
      <Shelves
        units={labels.units}
        onEditInstitution={(slug) => {
          setInstitutionToEdit(slug);
          setInstitutionsOpen(true);
          window.scrollTo({ top: 0, behavior: "smooth" });
        }}
      />
    </div>
  );
}
