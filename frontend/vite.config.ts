import { readFileSync } from "node:fs";
import { fileURLToPath } from "node:url";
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

// O executor do modo de programação (`public/runner/`) carrega o Pyodide e o sql.js desta
// mesma origem: copiam-se de node_modules na construção (e servem-se de lá em
// desenvolvimento). O executor tem origem opaca (iframe com sandbox), por isso estes ficheiros
// precisam de CORS: o GitHub Pages já responde com `Access-Control-Allow-Origin: *`.
const RUNTIME_FILES: Record<string, string> = {
  "runner/pyodide/pyodide.mjs": "pyodide/pyodide.mjs",
  "runner/pyodide/pyodide.asm.mjs": "pyodide/pyodide.asm.mjs",
  "runner/pyodide/pyodide.asm.wasm": "pyodide/pyodide.asm.wasm",
  "runner/pyodide/python_stdlib.zip": "pyodide/python_stdlib.zip",
  "runner/pyodide/pyodide-lock.json": "pyodide/pyodide-lock.json",
  "runner/sqljs/sql-wasm.js": "sql.js/dist/sql-wasm.js",
  "runner/sqljs/sql-wasm.wasm": "sql.js/dist/sql-wasm.wasm",
};
const MIME: Record<string, string> = {
  mjs: "text/javascript",
  js: "text/javascript",
  wasm: "application/wasm",
  zip: "application/zip",
  json: "application/json",
};
const nodeModule = (path: string) =>
  fileURLToPath(new URL(`./node_modules/${path}`, import.meta.url));
const runtimeFiles: Plugin = {
  name: "nexus-runtime-files",
  configureServer(server) {
    server.middlewares.use((req, res, next) => {
      const path = (req.url ?? "").split("?")[0]!.replace(/^\//, "");
      const source = RUNTIME_FILES[path];
      if (!source) return next();
      res.setHeader("Content-Type", MIME[path.split(".").at(-1)!] ?? "application/octet-stream");
      res.setHeader("Access-Control-Allow-Origin", "*");
      res.end(readFileSync(nodeModule(source)));
    });
  },
  generateBundle() {
    for (const [fileName, source] of Object.entries(RUNTIME_FILES))
      this.emitFile({ type: "asset", fileName, source: readFileSync(nodeModule(source)) });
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
