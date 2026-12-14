// Editor de código do modo de programação (CodeMirror 6, tema escuro como o VS Code):
// números de linha, realce, parênteses, indentação, procurar (Ctrl+F), vários cursores e
// completar. Cada página guarda o seu estado (o desfazer não se mistura entre exercícios).

import { indentWithTab } from "@codemirror/commands";
import { cpp } from "@codemirror/lang-cpp";
import { css } from "@codemirror/lang-css";
import { html } from "@codemirror/lang-html";
import { java } from "@codemirror/lang-java";
import { javascript } from "@codemirror/lang-javascript";
import { python } from "@codemirror/lang-python";
import { sql } from "@codemirror/lang-sql";
import { EditorState, type Extension } from "@codemirror/state";
import { oneDark } from "@codemirror/theme-one-dark";
import { keymap } from "@codemirror/view";
import { basicSetup, EditorView } from "codemirror";
import { useEffect, useRef } from "react";
import type { PracticeLanguage } from "../../lib/practice";

function languageExtension(language: PracticeLanguage): Extension {
  switch (language) {
    case "python":
      return python();
    case "javascript":
      return javascript();
    case "html":
      return html();
    case "css":
      return css();
    case "sql":
      return sql();
    case "java":
      return java();
    case "c":
    case "cpp":
      return cpp();
    default:
      return [];
  }
}

const sizing = EditorView.theme({
  "&": { height: "100%", fontSize: "14px" },
  ".cm-scroller": {
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Consolas, 'Liberation Mono', monospace",
  },
});

export function CodeEditor(props: {
  /** A página (cada uma tem o seu estado: texto, cursor, desfazer). */
  pageKey: string;
  value: string;
  language: PracticeLanguage;
  readOnly?: boolean;
  onChange?: (value: string) => void;
  /** Ctrl+Enter. */
  onRun?: () => void;
  /** Ctrl+S. */
  onSave?: () => void;
  label: string;
}) {
  const host = useRef<HTMLDivElement>(null);
  const view = useRef<EditorView | null>(null);
  const states = useRef(new Map<string, EditorState>());
  const current = useRef<string | null>(null);
  const handlers = useRef(props);
  handlers.current = props;

  const extensions = (language: PracticeLanguage, readOnly: boolean): Extension[] => [
    basicSetup,
    keymap.of([
      {
        key: "Mod-Enter",
        run: () => {
          handlers.current.onRun?.();
          return true;
        },
      },
      {
        key: "Mod-s",
        preventDefault: true,
        run: () => {
          handlers.current.onSave?.();
          return true;
        },
      },
      indentWithTab,
    ]),
    languageExtension(language),
    oneDark,
    sizing,
    EditorState.readOnly.of(readOnly),
    EditorView.editable.of(!readOnly),
    EditorView.contentAttributes.of({ "aria-label": handlers.current.label }),
    EditorView.updateListener.of((update) => {
      if (update.docChanged) handlers.current.onChange?.(update.state.doc.toString());
    }),
  ];
  const stateKey = `${props.pageKey}|${props.language}|${props.readOnly ? "r" : "w"}`;

  // Um só EditorView; ao mudar de página (ou de linguagem), troca-se o estado.
  useEffect(() => {
    if (!host.current) return;
    const created = new EditorView({ parent: host.current });
    view.current = created;
    return () => {
      created.destroy();
      view.current = null;
      current.current = null;
    };
  }, []);

  // biome-ignore lint/correctness/useExhaustiveDependencies: o estado muda só com a página, a linguagem ou o modo
  useEffect(() => {
    const editor = view.current;
    if (!editor) return;
    if (current.current) states.current.set(current.current, editor.state);
    const saved = states.current.get(stateKey);
    const state =
      saved && saved.doc.toString() === props.value
        ? saved
        : EditorState.create({
            doc: props.value,
            extensions: extensions(props.language, Boolean(props.readOnly)),
          });
    editor.setState(state);
    current.current = stateKey;
  }, [stateKey]);

  // O texto mudou por fora (ex.: copiar a resolução de outra pessoa para esta página).
  useEffect(() => {
    const editor = view.current;
    if (!editor || editor.state.doc.toString() === props.value) return;
    editor.dispatch({
      changes: { from: 0, to: editor.state.doc.length, insert: props.value },
    });
  }, [props.value]);

  return <div ref={host} className="h-full min-h-0 overflow-hidden" />;
}
