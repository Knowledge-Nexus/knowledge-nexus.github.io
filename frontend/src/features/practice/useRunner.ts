// Liga a aplicação ao executor (`public/runner/`), num iframe com sandbox="allow-scripts":
// origem opaca, por isso o código que se corre não chega ao token, ao localStorage nem à cache
// da aplicação. Recebe o que o programa escreve e pára-o quando se pede (ou quando a saída
// passa do limite, para um ciclo sem fim não prender a página).

import { useCallback, useEffect, useRef, useState } from "react";
import i18n from "../../i18n";
import type { PracticeLanguage } from "../../lib/practice";

export const RUNNER_URL = "/runner/index.html";
const OUTPUT_LIMIT = 400_000;

export type Stream = "stdout" | "stderr" | "stdin" | "info";
export interface OutputChunk {
  stream: Stream;
  text: string;
}
export type RunState = "idle" | "loading" | "running";

interface RunnerMessage {
  type?: string;
  id?: string;
  stream?: Stream;
  text?: string;
  state?: RunState;
  ok?: boolean;
  ms?: number;
}

export function useRunner() {
  const frame = useRef<HTMLIFrameElement>(null);
  const ready = useRef(false);
  const queued = useRef<Record<string, unknown> | null>(null);
  const runId = useRef<string | null>(null);
  const size = useRef(0);
  const [state, setState] = useState<RunState>("idle");
  const [output, setOutput] = useState<OutputChunk[]>([]);
  const [result, setResult] = useState<{ ok: boolean; ms: number } | null>(null);
  const [language, setLanguage] = useState<PracticeLanguage | null>(null);

  const post = useCallback((message: Record<string, unknown>) => {
    const target = frame.current?.contentWindow;
    if (!target || !ready.current) {
      queued.current = message;
      return;
    }
    // Origem opaca: não há outra forma de lhe escrever (e a mensagem só leva o código).
    target.postMessage(message, "*");
  }, []);

  const append = useCallback((chunk: OutputChunk) => {
    setOutput((current) => {
      const last = current.at(-1);
      if (last && last.stream === chunk.stream)
        return [...current.slice(0, -1), { stream: chunk.stream, text: last.text + chunk.text }];
      return [...current, chunk];
    });
  }, []);

  const stop = useCallback(() => {
    if (runId.current) post({ type: "stop" });
  }, [post]);

  useEffect(() => {
    function onMessage(event: MessageEvent) {
      if (!frame.current || event.source !== frame.current.contentWindow) return;
      const data = (event.data ?? {}) as RunnerMessage;
      if (data.type === "ready") {
        ready.current = true;
        if (queued.current) {
          const message = queued.current;
          queued.current = null;
          frame.current.contentWindow?.postMessage(message, "*");
        }
        return;
      }
      if (!data.id || data.id !== runId.current) {
        // A consola de uma pré-visualização de HTML continua a escrever depois de acabar.
        if (data.type === "out" && data.id && data.stream && data.text)
          append({ stream: data.stream, text: data.text });
        return;
      }
      if (data.type === "status" && data.state) setState(data.state);
      else if (data.type === "out" && data.stream && typeof data.text === "string") {
        size.current += data.text.length;
        if (size.current > OUTPUT_LIMIT) {
          append({ stream: "info", text: `\n${i18n.t("practice.output_limit")}\n` });
          post({ type: "stop" });
          size.current = Number.NEGATIVE_INFINITY;
          return;
        }
        if (size.current >= 0) append({ stream: data.stream, text: data.text });
      } else if (data.type === "done") {
        runId.current = null;
        setState("idle");
        setResult({ ok: Boolean(data.ok), ms: data.ms ?? 0 });
      }
    }
    window.addEventListener("message", onMessage);
    return () => window.removeEventListener("message", onMessage);
  }, [append, post]);

  const run = useCallback(
    (lang: PracticeLanguage, code: string, stdin = "") => {
      const id = `r${Date.now().toString(36)}${Math.random().toString(36).slice(2, 6)}`;
      runId.current = id;
      size.current = 0;
      setOutput([]);
      setResult(null);
      setLanguage(lang);
      setState("running");
      post({ type: "run", id, language: lang, code, stdin });
    },
    [post],
  );

  const clear = useCallback(() => {
    setOutput([]);
    setResult(null);
  }, []);

  return { frame, run, stop, clear, state, output, result, language };
}
