// Executor do modo de programação (ver index.html). Script clássico, sem dependências: o
// Pyodide e o sql.js vêm desta mesma pasta (copiados de node_modules na construção do site).
//
// Mensagens da aplicação: {type: "run", id, language, code, stdin} e {type: "stop"}.
// Respostas: {type: "ready"}, {type: "status", id, state: "loading" | "running"},
// {type: "out", id, stream: "stdout" | "stderr" | "stdin" | "info", text} e
// {type: "done", id, ok, ms}.
"use strict";

(() => {
  const BASE = new URL("./", location.href).href;
  let python = null; // worker do Python (fica carregado entre execuções)
  let current = null; // {id, worker, kind, started}
  let lastHtml = null; // a última pré-visualização (a consola dela vai para esta execução)

  const send = (message) => parent.postMessage(message, "*");
  const out = (id, stream, text) => send({ type: "out", id, stream, text });

  function finish(id, ok) {
    if (!current || current.id !== id) return;
    const ms = Math.round(performance.now() - current.started);
    if (current.kind !== "python") current.worker?.terminate();
    current = null;
    send({ type: "done", id, ok, ms });
  }

  function blobWorker(source, module) {
    const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    const worker = new Worker(url, module ? { type: "module" } : undefined);
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return worker;
  }

  function attach(worker, id) {
    worker.onmessage = (event) => {
      const data = event.data || {};
      if (!current || data.id !== current.id) return;
      if (data.type === "out") out(data.id, data.stream, data.text);
      else if (data.type === "status") send({ type: "status", id: data.id, state: data.state });
      else if (data.type === "done") finish(data.id, data.ok);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      out(id, "stderr", `${event.message || "Erro no executor"}\n`);
      if (worker === python) python = null;
      finish(id, false);
    };
  }

  // --- Python (Pyodide, num worker de módulo) ------------------------------------------
  // Worker clássico: um worker de módulo feito de um blob não arranca numa origem opaca. O
  // Pyodide recusa workers clássicos só porque supõe que aí não há import() (há, nos browsers
  // actuais), por isso deixa-se de anunciar o importScripts antes de o carregar.
  const PYTHON_WORKER = `
const BASE = ${JSON.stringify(`${BASE}pyodide/`)};
self.importScripts = undefined;
let py = null;
let runner = null;
const decoders = {};
function writer(id, stream) {
  decoders[stream] = new TextDecoder();
  return { write: (buffer) => {
    self.postMessage({ type: "out", id: self.currentId, stream,
      text: decoders[stream].decode(buffer, { stream: true }) });
    return buffer.length;
  } };
}
self.onmessage = async (event) => {
  const { id, code, stdin } = event.data;
  self.currentId = id;
  try {
    if (!py) {
      self.postMessage({ type: "status", id, state: "loading" });
      const { loadPyodide } = await import(BASE + "pyodide.mjs");
      py = await loadPyodide({ indexURL: BASE });
      py.setStdout(writer(id, "stdout"));
      py.setStderr(writer(id, "stderr"));
      runner = py.runPython(\`
import sys, traceback
def _nexus_run(code):
    namespace = {"__name__": "__main__"}
    try:
        exec(compile(code, "exercicio.py", "exec"), namespace)
        return True
    except SystemExit as error:
        return error.code in (None, 0)
    except BaseException as error:
        # Sem as linhas do próprio executor: só o que é do teu código.
        traceback.print_exception(type(error), error, error.__traceback__.tb_next)
        return False
    finally:
        sys.stdout.flush()
        sys.stderr.flush()
_nexus_run
\`);
    }
    self.postMessage({ type: "status", id, state: "running" });
    const lines = stdin ? stdin.replace(/\\r\\n/g, "\\n").split("\\n") : [];
    if (lines.length && lines.at(-1) === "") lines.pop();
    let next = 0;
    py.setStdin({ stdin: () => {
      if (next >= lines.length) return null;
      const line = lines[next++];
      self.postMessage({ type: "out", id, stream: "stdin", text: line + "\\n" });
      return line;
    } });
    const ok = runner(code);
    self.postMessage({ type: "done", id, ok });
  } catch (error) {
    self.postMessage({ type: "out", id, stream: "stderr", text: String(error && error.message || error) + "\\n" });
    self.postMessage({ type: "done", id, ok: false });
  }
};`;

  function runPython(id, code, stdin) {
    if (!python) python = blobWorker(PYTHON_WORKER, false);
    current.worker = python;
    attach(python, id);
    python.postMessage({ id, code, stdin });
  }

  // --- JavaScript (worker clássico, um por execução) ------------------------------------
  const JS_WORKER = `
const show = (value) => {
  if (typeof value === "string") return value;
  if (value instanceof Error) return value.stack || String(value);
  try { return JSON.stringify(value, null, 2) ?? String(value); } catch { return String(value); }
};
self.onmessage = async (event) => {
  const { id, code, stdin } = event.data;
  const post = (stream, args) => self.postMessage({ type: "out", id, stream,
    text: args.map(show).join(" ") + "\\n" });
  const lines = stdin ? stdin.replace(/\\r\\n/g, "\\n").split("\\n") : [];
  let next = 0;
  console.log = console.info = console.debug = (...args) => post("stdout", args);
  console.error = console.warn = (...args) => post("stderr", args);
  self.prompt = (message) => {
    if (message) self.postMessage({ type: "out", id, stream: "stdout", text: String(message) });
    const line = next < lines.length ? lines[next++] : null;
    if (line !== null) self.postMessage({ type: "out", id, stream: "stdin", text: line + "\\n" });
    return line;
  };
  self.postMessage({ type: "status", id, state: "running" });
  try {
    const AsyncFunction = (async () => {}).constructor;
    await new AsyncFunction(code)();
    self.postMessage({ type: "done", id, ok: true });
  } catch (error) {
    post("stderr", [error]);
    self.postMessage({ type: "done", id, ok: false });
  }
};`;

  function runJavaScript(id, code, stdin) {
    const worker = blobWorker(JS_WORKER, false);
    current.worker = worker;
    attach(worker, id);
    worker.postMessage({ id, code, stdin });
  }

  // --- SQL (sql.js, base de dados nova em memória a cada execução) ----------------------
  const SQL_WORKER = `
const BASE = ${JSON.stringify(`${BASE}sqljs/`)};
self.onmessage = async (event) => {
  const { id, code } = event.data;
  const post = (stream, text) => self.postMessage({ type: "out", id, stream, text });
  try {
    if (!self.initSqlJs) {
      self.postMessage({ type: "status", id, state: "loading" });
      importScripts(BASE + "sql-wasm.js");
    }
    const SQL = await self.initSqlJs({ locateFile: (file) => BASE + file });
    self.postMessage({ type: "status", id, state: "running" });
    const db = new SQL.Database();
    let ok = true;
    try {
      for (const statement of db.iterateStatements(code)) {
        const columns = statement.getColumnNames();
        if (columns.length) {
          const rows = [];
          while (statement.step()) rows.push(statement.get());
          post("stdout", table(columns, rows));
        } else {
          statement.step();
          const changed = db.getRowsModified();
          const words = statement.getSQL().trim().split(/\\s+/).slice(0, 3).join(" ");
          post("info", words + (changed ? " (" + changed + " linha(s))" : "") + "\\n");
        }
        statement.free();
      }
    } catch (error) {
      ok = false;
      post("stderr", String(error && error.message || error) + "\\n");
    }
    db.close();
    self.postMessage({ type: "done", id, ok });
  } catch (error) {
    post("stderr", String(error && error.message || error) + "\\n");
    self.postMessage({ type: "done", id, ok: false });
  }
};
function table(columns, rows) {
  const text = (v) => v === null ? "NULL" : v instanceof Uint8Array ? "<" + v.length + " bytes>" : String(v);
  const cells = [columns, ...rows.map((r) => r.map(text))];
  const widths = columns.map((_, i) => Math.max(...cells.map((r) => r[i].length)));
  const line = (r) => "| " + r.map((c, i) => c.padEnd(widths[i])).join(" | ") + " |";
  const rule = "+" + widths.map((w) => "-".repeat(w + 2)).join("+") + "+";
  return [rule, line(columns), rule, ...cells.slice(1).map(line), rule,
    "(" + rows.length + " linha(s))", ""].join("\\n") + "\\n";
}`;

  function runSql(id, code) {
    const worker = blobWorker(SQL_WORKER, false);
    current.worker = worker;
    attach(worker, id);
    worker.postMessage({ id, code });
  }

  // --- HTML (pré-visualização aqui, com a consola ligada à aplicação) -------------------
  const CONSOLE_BRIDGE = `<script>(() => {
  const show = (v) => { if (typeof v === "string") return v; try { return JSON.stringify(v); } catch { return String(v); } };
  const post = (stream, args) => parent.postMessage({ nexusConsole: true, stream, text: args.map(show).join(" ") + "\\n" }, "*");
  console.log = console.info = (...a) => post("stdout", a);
  console.error = console.warn = (...a) => post("stderr", a);
  addEventListener("error", (e) => post("stderr", [e.message]));
})();<\/script>`;

  function runHtml(id, code) {
    document.body.replaceChildren();
    const frame = document.createElement("iframe");
    frame.title = "Pré-visualização";
    frame.srcdoc = CONSOLE_BRIDGE + code;
    document.body.append(frame);
    finish(id, true);
  }

  addEventListener("message", (event) => {
    const data = event.data || {};
    if (data.nexusConsole && event.source !== parent) {
      if (lastHtml) out(lastHtml, data.stream, data.text);
      return;
    }
    if (event.source !== parent) return;
    if (data.type === "stop") {
      if (!current) return;
      const { id, kind, worker } = current;
      worker?.terminate();
      if (kind === "python") python = null;
      out(id, "info", "Parado.\n");
      current = { id, kind: "stopped", started: current.started };
      finish(id, false);
      return;
    }
    if (data.type !== "run") return;
    if (current) {
      current.worker?.terminate();
      if (current.kind === "python") python = null;
      current = null;
    }
    const { id, language, code } = data;
    const stdin = String(data.stdin || "");
    current = { id, kind: language, worker: null, started: performance.now() };
    if (language !== "html") document.body.replaceChildren();
    if (language === "python") runPython(id, String(code), stdin);
    else if (language === "javascript") runJavaScript(id, String(code), stdin);
    else if (language === "sql") runSql(id, String(code));
    else if (language === "html") {
      lastHtml = id;
      runHtml(id, String(code));
    } else {
      out(id, "stderr", `Esta linguagem ainda não corre no browser: ${language}\n`);
      finish(id, false);
    }
  });

  send({ type: "ready" });
})();
