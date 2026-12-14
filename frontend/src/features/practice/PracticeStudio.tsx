// Modo de programação («Programar» na página do documento, `?programar=1`): o enunciado (ou o
// ficheiro de código) e um editor como o do VS Code, com páginas de exercícios («Exercício 1»,
// «Exercício 2»… ou o título que lhes deres), a correr no browser (Python, JavaScript, HTML e
// SQL; ver `useRunner.ts`). Quatro vistas: original e resoluções lado a lado, só o original,
// só as tuas resoluções e as resoluções de outras pessoas (só para ver, correr e copiar).
// Antes de passar a outro exercício ou de sair com alterações por guardar, pergunta se as
// queres guardar; até lá ficam num rascunho neste browser.

import { useQuery, useQueryClient } from "@tanstack/react-query";
import { type ReactNode, useCallback, useEffect, useMemo, useRef, useState } from "react";
import { createPortal } from "react-dom";
import { useTranslation } from "react-i18next";
import { hasOriginalView, OriginalPane, TextPane } from "../../components/DocumentViewer";
import { IconClose, IconCode, IconPen, IconTrash } from "../../components/icons";
import { Modal } from "../../components/Modal";
import { Button, ErrorBox, Spinner } from "../../components/ui";
import { useApp } from "../../data/context";
import type { DataSource } from "../../data/source";
import type { DocumentRow } from "../../data/types";
import {
  emptyPractice,
  LANGUAGES,
  languageOfExt,
  newPage,
  type OtherPractice,
  type PracticeFile,
  type PracticeLanguage,
  type PracticePage,
  pageId,
  RUNNABLE,
  readLocalPractice,
  samePages,
  writeLocalPractice,
} from "../../lib/practice";
import { originalName } from "../../lib/titles";
import { CodeEditor } from "./CodeEditor";
import { type OutputChunk, RUNNER_URL, type RunState, useRunner } from "./useRunner";

export type PracticeView = "both" | "original" | "mine" | "others";
const VIEWS: PracticeView[] = ["both", "original", "mine", "others"];
const LAST_LANGUAGE = "nexus.programar.linguagem";

/** O texto de um ficheiro de código (num caderno Jupyter, as células de código). */
export async function codeText(source: DataSource, doc: DocumentRow): Promise<string> {
  const text = new TextDecoder().decode(await source.binary(doc.original_path));
  if (doc.ext !== "ipynb") return text;
  try {
    const notebook = JSON.parse(text) as { cells?: { cell_type?: string; source?: unknown }[] };
    return (notebook.cells ?? [])
      .filter((c) => c.cell_type === "code")
      .map((c) => (Array.isArray(c.source) ? c.source.join("") : String(c.source ?? "")))
      .join("\n\n");
  } catch {
    return text;
  }
}

function lastLanguage(): PracticeLanguage {
  try {
    const value = localStorage.getItem(LAST_LANGUAGE);
    if (value && (LANGUAGES as readonly string[]).includes(value)) return value as PracticeLanguage;
  } catch {
    // sem localStorage
  }
  return "python";
}

type Ask =
  | { kind: "switch"; to: string }
  | { kind: "leave" }
  | { kind: "delete"; id: string }
  | null;

export function PracticeStudio(props: {
  doc: DocumentRow;
  title: string;
  view: PracticeView;
  onView: (view: PracticeView) => void;
  onClose: () => void;
}) {
  return createPortal(<Studio {...props} />, document.body);
}

function Studio(props: {
  doc: DocumentRow;
  title: string;
  view: PracticeView;
  onView: (view: PracticeView) => void;
  onClose: () => void;
}) {
  const { t } = useTranslation();
  const { source, login, meta } = useApp();
  const queryClient = useQueryClient();
  const { doc, view } = props;
  const codeLanguage = languageOfExt(doc.ext);
  const isCode = codeLanguage !== null && !hasOriginalView(doc);
  const draftKey = `nexus.programar.rascunho.${source.repo.owner}/${source.repo.name}.${login}.${doc.id}`;
  const runner = useRunner();
  const [page, setPage] = useState(1);

  // --- o original ----------------------------------------------------------------------
  const original = useQuery({
    queryKey: ["practice-original", doc.id],
    enabled: isCode,
    staleTime: Number.POSITIVE_INFINITY,
    queryFn: () => codeText(source, doc),
  });
  const originalPages = useMemo<PracticePage[]>(
    () =>
      isCode && original.data !== undefined
        ? [
            {
              id: "original",
              title: originalName(doc),
              language: codeLanguage ?? "text",
              code: original.data,
            },
          ]
        : [],
    [isCode, original.data, doc, codeLanguage],
  );

  // --- as minhas resoluções --------------------------------------------------------------
  const savedQuery = useQuery({
    queryKey: ["practice", doc.id],
    staleTime: 0,
    queryFn: () => source.practice(doc.id),
  });
  const [pages, setPages] = useState<PracticePage[] | null>(null);
  const [saved, setSaved] = useState<PracticePage[]>([]);
  const [active, setActive] = useState<string | null>(null);
  const [restored, setRestored] = useState(false);
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState<unknown>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [ask, setAsk] = useState<Ask>(null);
  // O conteúdo de cada exercício na última vez que se perguntou (para não perguntar outra vez).
  const asked = useRef(new Map<string, string>());

  useEffect(() => {
    if (pages !== null || savedQuery.isLoading || (isCode && original.isLoading)) return;
    const file = savedQuery.data ?? null;
    const base = file?.pages.length
      ? file.pages
      : isCode
        ? originalPages.map((p) => ({ ...p, id: pageId() }))
        : [newPage([], lastLanguage())];
    const draft = readLocalPractice(draftKey);
    const start = draft?.pages.length && !samePages(draft.pages, base) ? draft.pages : base;
    setRestored(start !== base);
    setSaved(file?.pages ?? (isCode ? [] : base));
    setPages(start);
    setActive(start[0]?.id ?? null);
  }, [
    pages,
    savedQuery.isLoading,
    savedQuery.data,
    isCode,
    original.isLoading,
    originalPages,
    draftKey,
  ]);

  const dirty =
    pages !== null && !samePages(pages, saved) && !(saved.length === 0 && untouched(pages));
  function untouched(list: PracticePage[]) {
    return list.every((p) => !p.code.trim() && !p.stdin?.trim());
  }

  // Rascunho neste browser enquanto não se guarda.
  useEffect(() => {
    if (pages === null) return;
    const timer = setTimeout(() => {
      writeLocalPractice(
        draftKey,
        dirty ? { ...emptyPractice(doc.id), pages, updated_at: new Date().toISOString() } : null,
      );
    }, 400);
    return () => clearTimeout(timer);
  }, [pages, dirty, draftKey, doc.id]);

  useEffect(() => {
    if (!dirty) return;
    const onUnload = (event: BeforeUnloadEvent) => event.preventDefault();
    window.addEventListener("beforeunload", onUnload);
    return () => window.removeEventListener("beforeunload", onUnload);
  }, [dirty]);

  const save = useCallback(async (): Promise<boolean> => {
    if (!pages) return true;
    setSaving(true);
    setSaveError(null);
    try {
      const file: PracticeFile = { ...emptyPractice(doc.id), pages };
      await source.savePractice(file);
      setSaved(pages);
      setRestored(false);
      writeLocalPractice(draftKey, null);
      await queryClient.invalidateQueries({ queryKey: ["practice", doc.id] });
      setNotice(t("practice.saved"));
      return true;
    } catch (error) {
      setSaveError(error);
      return false;
    } finally {
      setSaving(false);
    }
  }, [pages, doc.id, source, draftKey, queryClient, t]);

  const pageChanged = (id: string) => {
    const now = pages?.find((p) => p.id === id);
    if (!now) return false;
    const before = saved.find((p) => p.id === id);
    const content = JSON.stringify([now.title, now.language, now.code, now.stdin ?? ""]);
    if (asked.current.get(id) === content) return false;
    if (!before) return Boolean(now.code.trim());
    return (
      JSON.stringify([before.title, before.language, before.code, before.stdin ?? ""]) !== content
    );
  };
  const remember = (id: string) => {
    const now = pages?.find((p) => p.id === id);
    if (now)
      asked.current.set(id, JSON.stringify([now.title, now.language, now.code, now.stdin ?? ""]));
  };

  /** Passar a outro exercício: com alterações por guardar neste, pergunta primeiro. */
  function selectPage(id: string) {
    if (id === active) return;
    if (active && pageChanged(active)) setAsk({ kind: "switch", to: id });
    else setActive(id);
  }

  function close() {
    if (dirty) setAsk({ kind: "leave" });
    else props.onClose();
  }
  const closeRef = useRef(close);
  closeRef.current = close;

  useEffect(() => {
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && !document.querySelector("dialog[open]")) closeRef.current();
    };
    window.addEventListener("keydown", onKey);
    return () => {
      document.body.style.overflow = previous;
      window.removeEventListener("keydown", onKey);
    };
  }, []);

  useEffect(() => {
    if (!notice) return;
    const timer = setTimeout(() => setNotice(null), 3000);
    return () => clearTimeout(timer);
  }, [notice]);

  // Ao mudar de vista, o resultado anterior deixa de fazer sentido.
  const clearOutput = runner.clear;
  // biome-ignore lint/correctness/useExhaustiveDependencies: só quando a vista muda
  useEffect(() => clearOutput(), [view]);

  const updatePage = (id: string, change: Partial<PracticePage>) =>
    setPages((list) => list?.map((p) => (p.id === id ? { ...p, ...change } : p)) ?? list);
  const addPage = (page?: PracticePage) => {
    if (!pages) return;
    const next =
      page ?? newPage(pages, pages.find((p) => p.id === active)?.language ?? lastLanguage());
    setPages([...pages, next]);
    if (active && pageChanged(active)) setAsk({ kind: "switch", to: next.id });
    else setActive(next.id);
  };

  // --- outras pessoas ------------------------------------------------------------------
  const others = useQuery({
    queryKey: ["practice-others", doc.id],
    enabled: view === "others",
    queryFn: () => source.otherPractice(doc.id),
  });
  const [person, setPerson] = useState<string | null>(null);
  const [otherActive, setOtherActive] = useState<string | null>(null);
  const chosen: OtherPractice | undefined =
    others.data?.find((o) => o.who === person) ?? others.data?.[0];

  // --- ficheiros de código do mesmo conjunto -------------------------------------------
  const bundleCode =
    doc.bundle_id && meta
      ? meta
          .bundleMembers(doc.bundle_id)
          .filter((d) => d.id !== doc.id && languageOfExt(d.ext) && !hasOriginalView(d))
      : [];
  const [loadingBundle, setLoadingBundle] = useState(false);
  async function openBundleFiles() {
    if (!pages) return;
    setLoadingBundle(true);
    try {
      const have = new Set(pages.map((p) => p.title));
      const added: PracticePage[] = [];
      for (const member of bundleCode) {
        const title = originalName(member);
        if (have.has(title)) continue;
        added.push({
          id: pageId(),
          title,
          language: languageOfExt(member.ext) ?? "text",
          code: await codeText(source, member),
          stdin: "",
        });
      }
      // Um exercício vazio que ainda não usaste dá lugar aos ficheiros.
      const kept = pages.length === 1 && untouched(pages) ? [] : pages;
      setPages([...kept, ...added]);
      if (added[0]) setActive(added[0].id);
      setNotice(t("practice.bundle_opened", { count: added.length }));
    } catch (error) {
      setSaveError(error);
    } finally {
      setLoadingBundle(false);
    }
  }

  // --- disposição ----------------------------------------------------------------------
  const showOriginal = view === "both" || (view === "original" && !isCode);
  const showCode = view !== "original" || isCode;
  const activePage = pages?.find((p) => p.id === active) ?? pages?.[0];

  let workspace: ReactNode = null;
  if (view === "original" && isCode) {
    workspace = original.isLoading ? (
      <Spinner />
    ) : (
      <Workspace
        pages={originalPages}
        active="original"
        onSelect={() => {}}
        readOnly
        runner={runner}
        label={t("practice.original_code")}
      />
    );
  } else if (view === "others") {
    workspace = others.isLoading ? (
      <div className="p-4">
        <Spinner />
      </div>
    ) : others.error ? (
      <div className="p-4">
        <ErrorBox error={others.error} />
      </div>
    ) : !chosen ? (
      <p className="p-6 text-sm text-white/70">{t("practice.no_others")}</p>
    ) : (
      <Workspace
        key={chosen.who}
        pages={chosen.file.pages}
        active={otherActive ?? chosen.file.pages[0]?.id ?? ""}
        onSelect={setOtherActive}
        readOnly
        runner={runner}
        label={t("practice.others_code", { name: chosen.file.author || chosen.who })}
        before={
          <label className="flex items-center gap-2 text-xs text-white/70">
            {t("practice.person")}
            <select
              className="rounded-md border border-white/20 bg-navy-soft px-2 py-1 text-sm text-white"
              value={chosen.who}
              onChange={(e) => {
                setPerson(e.target.value);
                setOtherActive(null);
              }}
            >
              {others.data?.map((o) => (
                <option key={o.who} value={o.who}>
                  {o.file.author || o.who}
                </option>
              ))}
            </select>
          </label>
        }
        actions={(current) => (
          <button
            type="button"
            className="rounded-md px-2 py-1 text-xs text-gold hover:bg-white/10"
            onClick={() => {
              if (!pages) return;
              addPage({
                ...current,
                id: pageId(),
                title: t("practice.copy_title", {
                  title: current.title,
                  name: chosen.file.author || chosen.who,
                }),
              });
              setNotice(t("practice.copied"));
            }}
          >
            {t("practice.copy_to_mine")}
          </button>
        )}
      />
    );
  } else if (pages === null) {
    workspace = savedQuery.error ? (
      <div className="p-4">
        <ErrorBox error={savedQuery.error} />
      </div>
    ) : (
      <div className="p-4">
        <Spinner />
      </div>
    );
  } else {
    workspace = (
      <Workspace
        pages={pages}
        active={activePage?.id ?? ""}
        onSelect={selectPage}
        onChange={updatePage}
        onAdd={() => addPage()}
        onDelete={(id) => setAsk({ kind: "delete", id })}
        onSave={() => void save()}
        runner={runner}
        label={t("practice.my_code")}
        before={
          bundleCode.length > 0 ? (
            <button
              type="button"
              disabled={loadingBundle}
              className="rounded-md px-2 py-1 text-xs text-gold hover:bg-white/10"
              onClick={() => void openBundleFiles()}
            >
              {t("practice.open_bundle", { count: bundleCode.length })}
            </button>
          ) : null
        }
      />
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={t("practice.title_for", { title: props.title })}
      className="fixed inset-0 z-50 flex flex-col bg-night text-white"
    >
      <header className="flex flex-wrap items-center gap-x-3 gap-y-2 border-b border-white/10 bg-navy px-3 py-2">
        <span className="flex min-w-0 items-center gap-2">
          <IconCode className="shrink-0 text-gold" />
          <span className="font-display text-sm tracking-wide text-gold">
            {t("practice.title")}
          </span>
          <span className="truncate text-sm text-white/80">{props.title}</span>
        </span>
        <fieldset
          aria-label={t("practice.views")}
          className="m-0 flex flex-wrap gap-1 rounded-lg border-0 bg-white/5 p-1"
        >
          {VIEWS.map((v) => (
            <button
              key={v}
              type="button"
              aria-pressed={view === v}
              onClick={() => props.onView(v)}
              className={`rounded-md px-2.5 py-1 text-xs ${view === v ? "bg-gold font-semibold text-navy" : "text-white/80 hover:bg-white/10"}`}
            >
              {t(`practice.view.${v}`)}
            </button>
          ))}
        </fieldset>
        <span className="ml-auto flex items-center gap-2 text-xs">
          {notice && <span className="text-sage">{notice}</span>}
          {restored && dirty && <span className="text-white/60">{t("practice.restored")}</span>}
          {dirty && !restored && <span className="text-white/60">{t("practice.unsaved")}</span>}
          <button
            type="button"
            disabled={!dirty || saving || pages === null}
            onClick={() => void save()}
            className="rounded-md bg-gold px-3 py-1 font-semibold text-navy disabled:opacity-40"
            title={t("practice.save_hint")}
          >
            {saving ? t("common.saving") : t("practice.save")}
          </button>
          <button
            type="button"
            onClick={close}
            aria-label={t("practice.close")}
            title={t("practice.close")}
            className="rounded-md p-1.5 hover:bg-white/10"
          >
            <IconClose />
          </button>
        </span>
      </header>
      {saveError ? (
        <div className="bg-sheet p-2 text-ink">
          <ErrorBox error={saveError} />
        </div>
      ) : null}
      <div className="flex min-h-0 flex-1 flex-col lg:flex-row">
        {showOriginal && (
          <section
            aria-label={t("practice.original")}
            className={`min-h-0 overflow-auto bg-paper p-3 text-ink ${showCode ? "h-1/2 lg:h-auto lg:w-1/2 lg:shrink-0" : "flex-1"}`}
          >
            {isCode ? (
              original.isLoading ? (
                <Spinner />
              ) : (
                <pre className="text-xs whitespace-pre-wrap">{original.data}</pre>
              )
            ) : hasOriginalView(doc) ? (
              <OriginalPane doc={doc} page={page} setPage={setPage} />
            ) : (
              <TextPane doc={doc} page={page} setPage={setPage} />
            )}
          </section>
        )}
        <section
          aria-label={t("practice.code")}
          className={`min-h-0 min-w-0 flex-1 flex-col ${showCode ? "flex" : "hidden"}`}
        >
          <div className="flex min-h-0 flex-1 flex-col">{workspace}</div>
          <Output runner={runner} language={activePage?.language ?? null} />
        </section>
      </div>
      {ask && (
        <Modal
          title={ask.kind === "delete" ? t("practice.delete_title") : t("practice.ask_title")}
          onClose={() => setAsk(null)}
        >
          {ask.kind === "delete" ? (
            <div className="space-y-4 text-sm">
              <p>
                {t("practice.delete_text", {
                  title: pages?.find((p) => p.id === ask.id)?.title ?? "",
                })}
              </p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="ghost" onClick={() => setAsk(null)}>
                  {t("common.cancel")}
                </Button>
                <Button
                  variant="danger"
                  onClick={() => {
                    const rest = pages?.filter((p) => p.id !== ask.id) ?? [];
                    setPages(rest.length ? rest : [newPage([], lastLanguage())]);
                    if (active === ask.id) setActive(rest[0]?.id ?? null);
                    setAsk(null);
                  }}
                >
                  {t("practice.delete")}
                </Button>
              </div>
            </div>
          ) : (
            <div className="space-y-4 text-sm">
              <p>{t(ask.kind === "leave" ? "practice.ask_leave" : "practice.ask_switch")}</p>
              <div className="flex flex-wrap justify-end gap-2">
                <Button variant="ghost" onClick={() => setAsk(null)}>
                  {t("common.cancel")}
                </Button>
                <Button
                  variant="secondary"
                  onClick={() => {
                    setAsk(null);
                    if (ask.kind === "leave") {
                      writeLocalPractice(draftKey, null);
                      props.onClose();
                    } else {
                      if (active) remember(active);
                      setActive(ask.to);
                    }
                  }}
                >
                  {t(ask.kind === "leave" ? "practice.leave_without_saving" : "practice.dont_save")}
                </Button>
                <Button
                  disabled={saving}
                  onClick={() =>
                    void save().then((ok) => {
                      if (!ok) return;
                      setAsk(null);
                      if (ask.kind === "leave") props.onClose();
                      else setActive(ask.to);
                    })
                  }
                >
                  {saving ? t("common.saving") : t("practice.save")}
                </Button>
              </div>
              {source.savesPracticeLocally ? (
                <p className="text-xs text-muted">{t("practice.saved_here_only")}</p>
              ) : (
                <p className="text-xs text-muted">{t("practice.shared_hint")}</p>
              )}
            </div>
          )}
        </Modal>
      )}
    </div>
  );
}

/** As páginas (separadores), a barra (linguagem, executar, entrada) e o editor. */
function Workspace(props: {
  pages: PracticePage[];
  active: string;
  onSelect: (id: string) => void;
  onChange?: (id: string, change: Partial<PracticePage>) => void;
  onAdd?: () => void;
  onDelete?: (id: string) => void;
  onSave?: () => void;
  readOnly?: boolean;
  runner: ReturnType<typeof useRunner>;
  label: string;
  before?: ReactNode;
  actions?: (page: PracticePage) => ReactNode;
}) {
  const { t } = useTranslation();
  const { pages, runner, readOnly } = props;
  const page = pages.find((p) => p.id === props.active) ?? pages[0];
  const [renaming, setRenaming] = useState<string | null>(null);
  const [showInput, setShowInput] = useState(false);
  if (!page) return null;
  const runnable = RUNNABLE.has(page.language);
  const busy = runner.state !== "idle";
  const run = () => {
    if (runnable && !busy) runner.run(page.language, page.code, page.stdin ?? "");
  };

  return (
    <div className="flex min-h-0 flex-1 flex-col">
      <div className="flex items-end gap-1 overflow-x-auto border-b border-white/10 bg-navy/60 px-2 pt-1.5">
        <div role="tablist" aria-label={props.label} className="flex items-end gap-1">
          {pages.map((p) =>
            renaming === p.id && props.onChange ? (
              <input
                key={p.id}
                autoFocus
                aria-label={t("practice.rename")}
                defaultValue={p.title}
                maxLength={80}
                className="w-40 rounded-t-md bg-white px-2 py-1 text-sm text-ink"
                onBlur={(e) => {
                  props.onChange?.(p.id, { title: e.target.value.trim() || p.title });
                  setRenaming(null);
                }}
                onKeyDown={(e) => {
                  if (e.key === "Enter") e.currentTarget.blur();
                  if (e.key === "Escape") setRenaming(null);
                }}
              />
            ) : (
              <span
                key={p.id}
                className={`group flex items-center rounded-t-md text-sm ${p.id === page.id ? "bg-[#282c34] text-white" : "text-white/60 hover:bg-white/5"}`}
              >
                <button
                  type="button"
                  role="tab"
                  aria-selected={p.id === page.id}
                  className="max-w-52 truncate px-3 py-1.5"
                  onClick={() => props.onSelect(p.id)}
                  onDoubleClick={() => props.onChange && setRenaming(p.id)}
                >
                  {p.title || t("practice.untitled")}
                </button>
                {props.onChange && p.id === page.id && (
                  <button
                    type="button"
                    aria-label={t("practice.rename")}
                    title={t("practice.rename")}
                    className="rounded p-1 text-white/50 hover:text-white"
                    onClick={() => setRenaming(p.id)}
                  >
                    <IconPen size={14} />
                  </button>
                )}
                {props.onDelete && p.id === page.id && (
                  <button
                    type="button"
                    aria-label={t("practice.delete_page", { title: p.title })}
                    title={t("practice.delete")}
                    className="mr-1 rounded p-1 text-white/50 hover:text-white"
                    onClick={() => props.onDelete?.(p.id)}
                  >
                    <IconTrash size={14} />
                  </button>
                )}
              </span>
            ),
          )}
        </div>
        {props.onAdd && (
          <button
            type="button"
            onClick={props.onAdd}
            className="mb-0.5 rounded-md px-2 py-1 text-sm text-gold hover:bg-white/10"
          >
            {t("practice.add")}
          </button>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-2 bg-[#21252b] px-2 py-1.5 text-xs">
        {props.before}
        {readOnly ? (
          <span className="text-white/60">{t(`practice.languages.${page.language}`)}</span>
        ) : (
          <select
            aria-label={t("practice.language")}
            className="rounded-md border border-white/20 bg-navy-soft px-2 py-1 text-sm text-white"
            value={page.language}
            onChange={(e) => {
              const language = e.target.value as PracticeLanguage;
              try {
                localStorage.setItem(LAST_LANGUAGE, language);
              } catch {
                // sem localStorage
              }
              props.onChange?.(page.id, { language });
            }}
          >
            {LANGUAGES.map((l) => (
              <option key={l} value={l}>
                {t(`practice.languages.${l}`)}
                {RUNNABLE.has(l) ? "" : ` (${t("practice.edit_only")})`}
              </option>
            ))}
          </select>
        )}
        {busy ? (
          <button
            type="button"
            onClick={runner.stop}
            className="rounded-md bg-clay px-3 py-1 font-semibold text-white"
          >
            {t("practice.stop")}
          </button>
        ) : (
          <button
            type="button"
            onClick={run}
            disabled={!runnable}
            title={runnable ? t("practice.run_hint") : t("practice.not_runnable")}
            className="rounded-md bg-sage px-3 py-1 font-semibold text-white disabled:opacity-40"
          >
            ▶ {t("practice.run")}
          </button>
        )}
        {runnable && page.language !== "html" && (
          <button
            type="button"
            aria-pressed={showInput}
            onClick={() => setShowInput((v) => !v)}
            className={`rounded-md px-2 py-1 ${showInput ? "bg-white/15 text-white" : "text-white/70 hover:bg-white/10"}`}
          >
            {t("practice.input")}
          </button>
        )}
        <RunStatus state={runner.state} progress={runner.progress} language={runner.language} />
        {!runnable && <span className="text-white/50">{t("practice.not_runnable")}</span>}
        <span className="ml-auto">{props.actions?.(page)}</span>
      </div>
      <div className="min-h-0 flex-1">
        <CodeEditor
          pageKey={page.id}
          value={page.code}
          language={page.language}
          readOnly={readOnly}
          label={`${props.label}: ${page.title}`}
          onChange={(code) => props.onChange?.(page.id, { code })}
          onRun={run}
          onSave={props.onSave}
        />
      </div>
      {showInput && runnable && page.language !== "html" && (
        <label className="block border-t border-white/10 bg-[#21252b] p-2 text-xs text-white/70">
          {t("practice.input_hint")}
          <textarea
            className="mt-1 block h-20 w-full resize-y rounded-md bg-[#282c34] p-2 font-mono text-sm text-white"
            value={page.stdin ?? ""}
            readOnly={readOnly}
            onChange={(e) => props.onChange?.(page.id, { stdin: e.target.value })}
          />
        </label>
      )}
    </div>
  );
}

function RunStatus(props: {
  state: RunState;
  progress: number | null;
  language: PracticeLanguage | null;
}) {
  const { t } = useTranslation();
  if (props.state === "loading") {
    const language = t(`practice.languages.${props.language ?? "python"}`);
    return (
      <span className="text-white/70" role="status">
        {props.progress === null
          ? t("practice.loading", { language })
          : t("practice.loading_progress", { language, percent: Math.floor(props.progress * 100) })}
      </span>
    );
  }
  if (props.state === "compiling")
    return (
      <span className="text-white/70" role="status">
        {t("practice.compiling")}
      </span>
    );
  if (props.state === "running")
    return <span className="text-white/70">{t("practice.running")}</span>;
  return null;
}

const STREAM_CLASS: Record<OutputChunk["stream"], string> = {
  stdout: "text-white",
  stderr: "text-[#f28b82]",
  stdin: "text-gold",
  info: "text-white/50 italic",
};

/** O resultado: a consola e, no HTML e nos desenhos do turtle, o próprio executor. */
function Output(props: {
  runner: ReturnType<typeof useRunner>;
  language: PracticeLanguage | null;
}) {
  const { t } = useTranslation();
  const { runner } = props;
  const java = props.language === "java" || runner.language === "java";
  const visual = runner.language === "html" || runner.graphics;
  const [large, setLarge] = useState(false);
  const consoleRef = useRef<HTMLPreElement>(null);
  // biome-ignore lint/correctness/useExhaustiveDependencies: desce quando chega saída nova
  useEffect(() => {
    const element = consoleRef.current;
    if (element) element.scrollTop = element.scrollHeight;
  }, [runner.output]);
  return (
    <section
      aria-label={t("practice.output")}
      className={`flex min-h-32 flex-col border-t border-white/10 bg-[#1e2127] ${visual && large ? "h-[72%]" : "h-[38%]"}`}
    >
      <div className="flex items-center gap-2 px-3 py-1 text-xs text-white/60">
        <span className="font-semibold tracking-wide uppercase">{t("practice.output")}</span>
        {runner.result && (
          <span className={runner.result.ok ? "text-sage" : "text-[#f28b82]"}>
            {runner.result.ok
              ? t("practice.finished", { ms: runner.result.ms })
              : t("practice.failed")}
          </span>
        )}
        {java && (
          // Crédito que a licença gratuita do CheerpJ pede.
          <a
            href="https://cheerpj.com"
            target="_blank"
            rel="noreferrer"
            title={t("practice.java_credit_hint")}
            className="ml-auto text-white/50 underline-offset-2 hover:underline"
          >
            {t("practice.java_credit")}
          </a>
        )}
        {visual && (
          <button
            type="button"
            className={`${java ? "" : "ml-auto "}rounded px-2 py-0.5 hover:bg-white/10`}
            aria-pressed={large}
            onClick={() => setLarge((value) => !value)}
          >
            {large ? t("practice.output_smaller") : t("practice.output_larger")}
          </button>
        )}
        <button
          type="button"
          className={`${java || visual ? "" : "ml-auto "}rounded px-2 py-0.5 hover:bg-white/10`}
          onClick={runner.clear}
        >
          {t("practice.clear")}
        </button>
      </div>
      <div className={`flex min-h-0 flex-1 ${visual ? "flex-col sm:flex-row" : ""}`}>
        <iframe
          ref={runner.frame}
          title={t("practice.preview")}
          src={RUNNER_URL}
          sandbox="allow-scripts allow-modals"
          className={visual ? "min-h-0 flex-1 bg-white" : "hidden"}
        />
        <pre
          ref={consoleRef}
          data-testid="practice-output"
          className={`min-h-0 overflow-auto px-3 pb-2 font-mono text-[13px] whitespace-pre-wrap ${visual ? "max-h-full sm:w-2/5" : "flex-1"}`}
        >
          {runner.output.length === 0 && runner.state === "idle" ? (
            <span className="text-white/40">{t("practice.output_empty")}</span>
          ) : (
            runner.output.map((chunk, index) => (
              // biome-ignore lint/suspicious/noArrayIndexKey: pedaços da saída, por ordem
              <span key={index} className={STREAM_CLASS[chunk.stream]}>
                {chunk.text}
              </span>
            ))
          )}
        </pre>
      </div>
    </section>
  );
}
