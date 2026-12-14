import { readdirSync, readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
import { gzipSync } from "node:zlib";
import tailwindcss from "@tailwindcss/vite";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

// Site servido na raiz de https://knowledge-nexus.github.io (repositório <owner>.github.io).
// Em desenvolvimento o Vite injecta scripts inline (HMR), incompatíveis com a CSP estrita
// do site publicado; a CSP só é removida no servidor de desenvolvimento.
const devWithoutCsp: Plugin = {
  name: "nexus-dev-without-csp",
  apply: "serve",
  transformIndexHtml: (html) =>
    html.replace(/<meta\s+http-equiv="Content-Security-Policy"[^>]*>/s, ""),
};

// O executor do modo de programação (`public/runner/`) carrega desta mesma origem o Pyodide,
// o sql.js, o Clang (C e C++, `@yowasp/clang`), o WASI para correr o que ele compila
// (`@bjorn3/browser_wasi_shim`) e o IndexedDB em memória de que o CheerpJ (Java) precisa numa
// origem opaca (`fake-indexeddb`): copiam-se de node_modules na construção (e servem-se de lá
// em desenvolvimento). O executor tem origem opaca (iframe com sandbox), por isso estes
// ficheiros precisam de CORS: o GitHub Pages já responde com `Access-Control-Allow-Origin: *`.
const nodeModule = (path: string) =>
  fileURLToPath(new URL(`./node_modules/${path}`, import.meta.url));

/** Todos os `.js` de uma pasta de node_modules (com as subpastas), para `prefix/…`. */
function scripts(prefix: string, dir: string): Record<string, string> {
  const files = readdirSync(nodeModule(dir), { recursive: true, encoding: "utf8" });
  return Object.fromEntries(
    files
      .filter((file) => file.endsWith(".js"))
      .map((file) => {
        const path = file.replaceAll("\\", "/");
        return [`${prefix}/${path}`, `${dir}/${path}`];
      }),
  );
}

const RUNTIME_FILES: Record<string, string> = {
  "runner/pyodide/pyodide.mjs": "pyodide/pyodide.mjs",
  "runner/pyodide/pyodide.asm.mjs": "pyodide/pyodide.asm.mjs",
  "runner/pyodide/pyodide.asm.wasm": "pyodide/pyodide.asm.wasm",
  "runner/pyodide/python_stdlib.zip": "pyodide/python_stdlib.zip",
  "runner/pyodide/pyodide-lock.json": "pyodide/pyodide-lock.json",
  "runner/sqljs/sql-wasm.js": "sql.js/dist/sql-wasm.js",
  "runner/sqljs/sql-wasm.wasm": "sql.js/dist/sql-wasm.wasm",
  "runner/clang/bundle.js": "@yowasp/clang/gen/bundle.js",
  "runner/clang/llvm.core.wasm": "@yowasp/clang/gen/llvm.core.wasm",
  "runner/clang/llvm.core2.wasm": "@yowasp/clang/gen/llvm.core2.wasm",
  "runner/clang/llvm.core3.wasm": "@yowasp/clang/gen/llvm.core3.wasm",
  "runner/clang/llvm.core4.wasm": "@yowasp/clang/gen/llvm.core4.wasm",
  ...scripts("runner/wasi", "@bjorn3/browser_wasi_shim/dist"),
  ...scripts("runner/idb", "fake-indexeddb/build/esm"),
};
// Guardados já comprimidos: o GitHub Pages comprime o .wasm, mas não o .tar (30 MB, que com
// gzip ficam em 4 MB). O executor descomprime-o ao descarregar (`DecompressionStream`).
const GZIPPED_FILES: Record<string, string> = {
  "runner/clang/llvm-resources.tar.gz": "@yowasp/clang/gen/llvm-resources.tar",
};
const gzipped = new Map<string, Buffer>();
function runtimeFile(path: string): Buffer | null {
  const plain = RUNTIME_FILES[path];
  if (plain) return readFileSync(nodeModule(plain));
  const source = GZIPPED_FILES[path];
  if (!source) return null;
  let data = gzipped.get(path);
  if (!data) {
    // O cabeçalho do gzip do Node não leva data: o mesmo ficheiro dá sempre os mesmos bytes.
    data = gzipSync(readFileSync(nodeModule(source)), { level: 9 });
    gzipped.set(path, data);
  }
  return data;
}
const MIME: Record<string, string> = {
  mjs: "text/javascript",
  js: "text/javascript",
  wasm: "application/wasm",
  zip: "application/zip",
  gz: "application/gzip",
  json: "application/json",
};
const runtimeFiles: Plugin = {
  name: "nexus-runtime-files",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = (req.url ?? "").split("?")[0]!.replace(/^\//, "");
      const data = runtimeFile(path);
      if (!data) return next();
      res.setHeader("Content-Type", MIME[path.split(".").at(-1)!] ?? "application/octet-stream");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.end(data);
    });
  },
  generateBundle() {
    for (const fileName of [...Object.keys(RUNTIME_FILES), ...Object.keys(GZIPPED_FILES)])
      this.emitFile({ type: "asset", fileName, source: runtimeFile(fileName)! });
  },
};

export default defineConfig({
  base: "/",
  plugins: [react(), tailwindcss(), devWithoutCsp, runtimeFiles],
  // O executor (origem opaca) pede o Pyodide com CORS, como no GitHub Pages.
  preview: { cors: { origin: "*" } },
  optimizeDeps: { exclude: ["@sqlite.org/sqlite-wasm"] },
  server: { fs: { allow: [".."] } },
  build: { target: "es2022", sourcemap: false, chunkSizeWarningLimit: 2000 },
  test: {
    environment: "jsdom",
    setupFiles: ["./src/test-setup.ts"],
    include: ["src/**/*.test.{ts,tsx}"],
    testTimeout: 20000,
  },
});
