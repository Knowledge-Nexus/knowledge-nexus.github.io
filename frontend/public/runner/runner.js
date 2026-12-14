// Executor do modo de programação (ver index.html). Script clássico, sem dependências: o
// Pyodide, o sql.js, o Clang, o WASI e o IndexedDB em memória vêm desta mesma pasta (copiados
// de node_modules na construção do site); o CheerpJ (Java) vem do servidor da Leaning
// Technologies, como a licença gratuita pede.
//
// Mensagens da aplicação: {type: "run", id, language, code, stdin, texts, support?, java?} e
// {type: "stop"}. `texts` são as mensagens já traduzidas; `support` é o ficheiro de apoio do C
// e do C++ e `java` o programa Java já preparado (`src/lib/compiled.ts`).
// Respostas: {type: "ready"}, {type: "status", id, state: "loading" | "compiling" | "running",
// progress?}, {type: "out", id, stream: "stdout" | "stderr" | "stdin" | "info" | "javac",
// text}, {type: "done", id, ok, ms} e {type: "restarting", resend?} (o Java só se pára
// recarregando esta página: a aplicação espera pelo "ready" seguinte).
"use strict";

(() => {
  const BASE = new URL("./", location.href).href;
  const CHEERPJ = "https://cjrtnc.leaningtech.com/5.0/";
  let python = null; // worker do Python (fica carregado entre execuções)
  let clang = null; // worker do compilador de C e C++ (idem)
  let current = null; // {id, kind, worker, started, texts}
  let lastHtml = null; // a última pré-visualização (a consola dela vai para esta execução)
  const preview = document.getElementById("preview");
  const javaConsole = document.getElementById("console");

  const send = (message) => parent.postMessage(message, "*");
  const out = (id, stream, text) => send({ type: "out", id, stream, text });
  const text = (key, values = {}) =>
    Object.entries(values).reduce(
      (message, [name, value]) => message.replaceAll(`{{${name}}}`, String(value)),
      String((current && current.texts && current.texts[key]) || key),
    );
  const persistent = (worker) => Boolean(worker) && (worker === python || worker === clang);

  function finish(id, ok) {
    if (!current || current.id !== id) return;
    const ms = Math.round(performance.now() - current.started);
    if (!persistent(current.worker)) current.worker?.terminate();
    current = null;
    send({ type: "done", id, ok, ms });
  }

  /** Pára o worker de uma execução (os que ficam carregados voltam a carregar-se depois). */
  function drop(worker) {
    worker?.terminate();
    if (worker === python) python = null;
    if (worker === clang) clang = null;
  }

  function blobWorker(source) {
    // Worker clássico: um worker de módulo feito de um blob não arranca numa origem opaca.
    const url = URL.createObjectURL(new Blob([source], { type: "text/javascript" }));
    const worker = new Worker(url);
    setTimeout(() => URL.revokeObjectURL(url), 60_000);
    return worker;
  }

  function attach(worker, id, onCompiled) {
    worker.onmessage = (event) => {
      const data = event.data || {};
      if (!current || data.id !== current.id) return;
      if (data.type === "out") out(data.id, data.stream, data.text);
      else if (data.type === "status")
        send({ type: "status", id: data.id, state: data.state, progress: data.progress });
      else if (data.type === "compiled" && onCompiled) onCompiled(data.binary);
      else if (data.type === "done") finish(data.id, data.ok);
    };
    worker.onerror = (event) => {
      event.preventDefault();
      out(id, "stderr", `${event.message || "Erro no executor"}\n`);
      if (worker === python) python = null;
      if (worker === clang) clang = null;
      finish(id, false);
    };
  }

  // --- Python (Pyodide) -----------------------------------------------------------------
  // O Pyodide recusa workers clássicos só porque supõe que aí não há import() (há, nos
  // browsers actuais), por isso deixa-se de anunciar o importScripts antes de o carregar.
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
    if (!python) python = blobWorker(PYTHON_WORKER);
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
    const worker = blobWorker(JS_WORKER);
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
    const worker = blobWorker(SQL_WORKER);
    current.worker = worker;
    attach(worker, id);
    worker.postMessage({ id, code });
  }

  // --- C e C++ (Clang em WebAssembly: compila num worker, o programa corre noutro) -------
  // O compilador fica carregado entre execuções; o programa corre num worker próprio, que
  // «Parar» termina. Compila-se para WASI com uma pilha de 8 MB no início da memória (uma
  // recursão sem fim dá erro em vez de estragar os dados) e com o ficheiro de apoio da
  // aplicação (stdout sem buffer; no C++, a mensagem das excepções).
  const CLANG_WORKER = `
const BASE = ${JSON.stringify(`${BASE}clang/`)};
let clang = null;
// Os recursos do Clang (.tar) estão no site comprimidos (.tar.gz) e descomprimem-se aqui, se
// o servidor não o tiver feito já (alguns mandam o .gz com Content-Encoding: gzip): decide-o
// pelos primeiros bytes. O bundle guarda o fetch quando é importado, por isso isto vem antes.
const plainFetch = self.fetch.bind(self);
async function gunzipped(response) {
  const reader = response.body.getReader();
  const first = await reader.read();
  const head = first.value || new Uint8Array(0);
  const body = new ReadableStream({
    start(controller) {
      if (head.length) controller.enqueue(head);
      if (first.done) controller.close();
    },
    async pull(controller) {
      const { done, value } = await reader.read();
      if (done) controller.close();
      else controller.enqueue(value);
    },
    cancel: (reason) => reader.cancel(reason),
  });
  const gzip = head[0] === 0x1f && head[1] === 0x8b;
  return new Response(gzip ? body.pipeThrough(new DecompressionStream("gzip")) : body,
    { status: 200, headers: { "Content-Type": "application/x-tar" } });
}
self.fetch = (input, init) => {
  const url = String(input instanceof Request ? input.url : input);
  if (!url.endsWith(".tar")) return plainFetch(input, init);
  return plainFetch(url + ".gz", init).then((response) => response.ok ? gunzipped(response) : response);
};
self.onmessage = async (event) => {
  const { id, language, code, support } = event.data;
  const post = (stream, text) => self.postMessage({ type: "out", id, stream, text });
  let shown = -1;
  const status = (state, progress) => {
    const percent = progress === undefined ? -1 : Math.floor(progress * 100);
    if (state === "loading" && percent === shown) return;
    shown = percent;
    self.postMessage({ type: "status", id, state, progress });
  };
  try {
    if (!clang) {
      status("loading", 0);
      clang = await import(BASE + "bundle.js");
    }
    status("compiling");
    const cpp = language === "cpp";
    const source = cpp ? "main.cpp" : "main.c";
    const helper = cpp ? "nexus-apoio.cpp" : "nexus-apoio.c";
    const decoder = new TextDecoder();
    let diagnostics = "";
    const collect = (bytes) => { if (bytes) diagnostics += decoder.decode(bytes, { stream: true }); };
    let files = null;
    try {
      files = await clang.runClang(
        [cpp ? "clang++" : "clang", source, helper, "-o", "programa", "-O1", "-Wall",
          "-Wl,--stack-first", "-Wl,-z,stack-size=8388608"],
        { [source]: code, [helper]: support },
        { stdout: collect, stderr: collect, fetchProgress: ({ totalLength, doneLength }) => {
          if (!totalLength) return;
          if (doneLength >= totalLength) status("compiling");
          else status("loading", doneLength / totalLength);
        } });
    } catch (error) {
      if (!(error instanceof clang.Exit)) throw error;
    }
    diagnostics += decoder.decode();
    if (diagnostics) post("stderr", diagnostics);
    const binary = files && files.programa;
    if (!(binary instanceof Uint8Array)) {
      self.postMessage({ type: "done", id, ok: false });
      return;
    }
    const copy = binary.slice();
    self.postMessage({ type: "compiled", id, binary: copy }, [copy.buffer]);
  } catch (error) {
    post("stderr", String(error && error.message || error) + "\\n");
    self.postMessage({ type: "done", id, ok: false });
  }
};`;

  // O programa compilado: a entrada sai da caixa «Entrada» uma linha de cada vez (como num
  // terminal), e cada linha lida aparece no resultado; os ficheiros que abrir ficam em memória.
  const PROGRAM_WORKER = `
const BASE = ${JSON.stringify(`${BASE}wasi/`)};
function crash(error, texts) {
  const message = String(error && error.message || error);
  if (/unreachable/i.test(message)) return texts.crash_abort;
  if (/out of bounds/i.test(message)) return texts.crash_memory;
  if (/divide by zero|division by zero/i.test(message)) return texts.crash_divide;
  if (/call stack|stack size|too much recursion/i.test(message)) return texts.crash_stack;
  return String(texts.crash_other).replace("{{message}}", message);
}
self.onmessage = async (event) => {
  const { id, binary, stdin, texts } = event.data;
  const post = (stream, text) => self.postMessage({ type: "out", id, stream, text });
  try {
    const shim = await import(BASE + "index.js");
    const module = await WebAssembly.compile(binary);
    const encoder = new TextEncoder();
    const lines = stdin ? stdin.replace(/\\r\\n/g, "\\n").split("\\n") : [];
    if (lines.length && lines.at(-1) === "") lines.pop();
    let next = 0;
    let pending = new Uint8Array(0);
    class Input extends shim.Fd {
      fd_fdstat_get() {
        const fdstat = new shim.wasi.Fdstat(shim.wasi.FILETYPE_CHARACTER_DEVICE, 0);
        fdstat.fs_rights_base = BigInt(shim.wasi.RIGHTS_FD_READ);
        return { ret: 0, fdstat };
      }
      fd_read(size) {
        if (!pending.length) {
          if (next >= lines.length) return { ret: 0, data: new Uint8Array(0) };
          const line = lines[next++] + "\\n";
          post("stdin", line);
          pending = encoder.encode(line);
        }
        const data = pending.slice(0, size);
        pending = pending.slice(data.length);
        return { ret: 0, data };
      }
    }
    const output = (stream) => {
      const decoder = new TextDecoder();
      return new shim.ConsoleStdout((bytes) => post(stream, decoder.decode(bytes, { stream: true })));
    };
    const wasi = new shim.WASI(["programa"], [],
      [new Input(), output("stdout"), output("stderr"), new shim.PreopenDirectory("/", new Map())],
      { debug: false });
    const instance = await WebAssembly.instantiate(module, { wasi_snapshot_preview1: wasi.wasiImport });
    self.postMessage({ type: "status", id, state: "running" });
    let code = 0;
    try {
      code = wasi.start(instance);
    } catch (error) {
      post("stderr", "\\n" + crash(error, texts) + "\\n");
      self.postMessage({ type: "done", id, ok: false });
      return;
    }
    if (code) post("info", String(texts.exit_code).replace("{{code}}", String(code)) + "\\n");
    self.postMessage({ type: "done", id, ok: code === 0 });
  } catch (error) {
    post("stderr", String(error && error.message || error) + "\\n");
    self.postMessage({ type: "done", id, ok: false });
  }
};`;

  function runNative(id, language, code, stdin, data) {
    if (!clang) clang = blobWorker(CLANG_WORKER);
    current.worker = clang;
    attach(clang, id, (binary) => {
      const program = blobWorker(PROGRAM_WORKER);
      current.worker = program;
      attach(program, id);
      program.postMessage({ id, binary, stdin, texts: data.texts || {} }, [binary.buffer]);
    });
    clang.postMessage({ id, language, code, support: String(data.support || "") });
  }

  // --- Java (CheerpJ: uma máquina Java em WebAssembly, carregada do servidor dele) --------
  // Corre o modo de ficheiro único do Java (`java Main.java`), que compila em memória: o código
  // chega já com a classe auxiliar que liga a entrada e a saída (`NexusExecutor`, canais em
  // JAVA_STREAMS de `src/lib/compiled.ts`). O que o compilador escreve vai para o <pre
  // id="console"> (é onde o CheerpJ põe a saída por omissão) e segue como "javac".
  const IDB_NAMES = ["indexedDB", "IDBCursor", "IDBCursorWithValue", "IDBDatabase", "IDBFactory",
    "IDBIndex", "IDBKeyRange", "IDBObjectStore", "IDBOpenDBRequest", "IDBRequest",
    "IDBTransaction", "IDBVersionChangeEvent"];
  let java = null; // promessa do CheerpJ pronto
  let framePatched = false;

  function patchCheerpFrame() {
    // O CheerpJ descarrega o Java através de uma página dele (c.html) num iframe e fala-lhe por
    // postMessage com a origem dele. Aqui dentro essa página também fica com origem opaca e a
    // mensagem perdia-se: só para esse iframe, a mensagem vai sem exigir a origem.
    if (framePatched) return;
    framePatched = true;
    const original = Object.getOwnPropertyDescriptor(HTMLIFrameElement.prototype, "contentWindow");
    Object.defineProperty(HTMLIFrameElement.prototype, "contentWindow", {
      configurable: true,
      get() {
        const win = original.get.call(this);
        if (!win || !String(this.src).startsWith(CHEERPJ)) return win;
        return { postMessage: (message, _origin, transfer) => win.postMessage(message, "*", transfer) };
      },
    });
  }

  function javaWrite(stream, value) {
    if (!current || current.kind !== "java") return;
    const id = current.id;
    if (stream === 0) send({ type: "status", id, state: "running" });
    else if (stream === 4) {
      current.reported = true;
      out(id, "stderr", `${text("java_no_main", { name: value })}\n`);
    } else out(id, stream === 1 ? "stdout" : stream === 3 ? "stdin" : "stderr", String(value));
  }

  function loadJava() {
    if (java) return java;
    java = (async () => {
      // O CheerpJ guarda ficheiros no IndexedDB, que uma origem opaca não tem: um em memória.
      const idb = await import(`${BASE}idb/index.js`);
      for (const name of IDB_NAMES)
        if (idb[name])
          Object.defineProperty(globalThis, name, { value: idb[name], configurable: true, writable: true });
      patchCheerpFrame();
      await new Promise((resolve, reject) => {
        const script = document.createElement("script");
        script.src = `${CHEERPJ}loader.js`;
        script.onload = resolve;
        script.onerror = () => reject(new Error("CheerpJ"));
        document.head.append(script);
      });
      await self.cheerpjInit({
        version: 21,
        status: "none",
        natives: {
          async Java_NexusExecutor_write(_lib, stream, value) {
            javaWrite(stream, value);
          },
        },
      });
    })();
    java.catch(() => {
      java = null;
    });
    return java;
  }

  async function runJava(id, stdin, program) {
    try {
      if (!self.cheerpjRunMain) send({ type: "status", id, state: "loading" });
      await loadJava();
    } catch {
      if (current && current.id === id) {
        out(id, "stderr", `${text("java_unavailable")}\n`);
        finish(id, false);
      }
      return;
    }
    if (!current || current.id !== id) return;
    send({ type: "status", id, state: "compiling" });
    try {
      self.cheerpOSRemoveStringFile("/str/Main.java");
    } catch {}
    self.cheerpOSAddStringFile("/str/Main.java", String(program.source));
    javaConsole.textContent = "";
    let status = 1;
    try {
      status = await self.cheerpjRunMain(
        "com.sun.tools.javac.launcher.Main",
        "/str/",
        "/str/Main.java",
        String(program.mainClass || "Main"),
        stdin.replace(/\r\n/g, "\n"),
      );
    } catch (error) {
      out(id, "stderr", `${String((error && error.message) || error)}\n`);
    }
    if (!current || current.id !== id) return;
    const diagnostics = javaConsole.textContent;
    javaConsole.textContent = "";
    if (diagnostics.trim()) out(id, "javac", diagnostics);
    const compileFailed = diagnostics.includes("compilation failed");
    if (status && !compileFailed && !current.reported)
      out(id, "info", `${text("exit_code", { code: status })}\n`);
    finish(id, status === 0);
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
    preview.replaceChildren();
    const frame = document.createElement("iframe");
    frame.title = "Pré-visualização";
    frame.srcdoc = CONSOLE_BRIDGE + code;
    preview.append(frame);
    finish(id, true);
  }

  /** O Java não se consegue parar por dentro: recarrega-se o executor. */
  function restart(resend) {
    send({ type: "restarting", resend });
    location.reload();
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
      out(id, "info", `${text("stopped")}\n`);
      if (kind === "java") {
        finish(id, false);
        restart();
        return;
      }
      drop(worker);
      current = { id, kind: "stopped", worker: null, started: current.started };
      finish(id, false);
      return;
    }
    if (data.type !== "run") return;
    if (current) {
      const { id, kind, worker } = current;
      if (kind === "java") {
        finish(id, false);
        restart(data);
        return;
      }
      drop(worker);
      current = null;
    }
    const { id, language } = data;
    const code = String(data.code || "");
    const stdin = String(data.stdin || "");
    current = { id, kind: language, worker: null, started: performance.now(), texts: data.texts || {} };
    if (language !== "html") preview.replaceChildren();
    if (language === "python") runPython(id, code, stdin);
    else if (language === "javascript") runJavaScript(id, code, stdin);
    else if (language === "sql") runSql(id, code);
    else if (language === "c" || language === "cpp") runNative(id, language, code, stdin, data);
    else if (language === "java") runJava(id, stdin, data.java || { source: code, mainClass: "Main" });
    else if (language === "html") {
      lastHtml = id;
      runHtml(id, code);
    } else {
      out(id, "stderr", `${text("not_runnable", { language })}\n`);
      finish(id, false);
    }
  });

  send({ type: "ready" });
})();
