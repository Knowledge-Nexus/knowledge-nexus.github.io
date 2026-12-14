// Linguagens compiladas no modo de programação: o que a aplicação prepara antes de as mandar
// ao executor (`public/runner/`).
//
// - C e C++: o Clang em WebAssembly compila, juntamente com o teu código, um ficheiro de apoio
//   (`nativeSupport`) que tira o buffer ao stdout (para o que o programa escreve antes de um
//   `scanf` aparecer antes da entrada) e, no C++, substitui as excepções, que a biblioteca
//   deste Clang não suporta, por uma mensagem clara.
// - Java: o CheerpJ corre o modo de ficheiro único do Java (`java Main.java`), que compila em
//   memória e corre a primeira classe do ficheiro. Por isso põe-se antes das tuas classes uma
//   classe auxiliar (`prepareJava`), numa só linha para os números das linhas não mudarem,
//   que liga o System.in à caixa «Entrada» e o System.out/err ao resultado, e depois chama o
//   teu `main`. `cleanJavaDiagnostics` tira-a das mensagens do compilador.

export const JAVA_HELPER = "NexusExecutor";

/** Os canais da classe auxiliar (`NexusExecutor.write`). */
export const JAVA_STREAMS = {
  started: 0,
  stdout: 1,
  stderr: 2,
  stdin: 3,
  noMain: 4,
} as const;

const HELPER_SOURCE = [
  `final class ${JAVA_HELPER} {`,
  "static native void write(int stream, String text);",
  "static final class Out extends java.io.OutputStream {",
  "private final int stream; private final java.io.ByteArrayOutputStream buffer = new java.io.ByteArrayOutputStream();",
  "Out(int stream) { this.stream = stream; }",
  "@Override public synchronized void write(int b) { buffer.write(b); if (b == 10) flush(); }",
  "@Override public synchronized void write(byte[] b, int off, int len) { buffer.write(b, off, len); for (int i = off; i < off + len; i++) if (b[i] == 10) { flush(); return; } }",
  `@Override public synchronized void flush() { if (buffer.size() == 0) return; String text = new String(buffer.toByteArray(), java.nio.charset.StandardCharsets.UTF_8); buffer.reset(); ${JAVA_HELPER}.write(stream, text); }`,
  "}",
  "static final class In extends java.io.InputStream {",
  "private final String[] lines; private int next; private byte[] current = new byte[0]; private int pos;",
  'In(String text) { lines = text.isEmpty() ? new String[0] : text.split("(?<=\\n)"); }',
  `private boolean fill() { if (pos < current.length) return true; System.out.flush(); System.err.flush(); if (next >= lines.length) return false; String line = lines[next++]; if (!line.endsWith("\\n")) line += "\\n"; ${JAVA_HELPER}.write(${JAVA_STREAMS.stdin}, line); current = line.getBytes(java.nio.charset.StandardCharsets.UTF_8); pos = 0; return true; }`,
  "@Override public int read() { return fill() ? current[pos++] & 255 : -1; }",
  "@Override public int read(byte[] b, int off, int len) { if (len == 0) return 0; if (!fill()) return -1; int n = Math.min(len, current.length - pos); System.arraycopy(current, pos, b, off, n); pos += n; return n; }",
  "@Override public int available() { return current.length - pos; }",
  "}",
  'private static boolean internal(String name) { return name.startsWith("java.lang.invoke.") || name.startsWith("jdk.internal.reflect.") || name.startsWith("java.lang.reflect.") || name.startsWith("com.sun.tools.javac.launcher.") || name.equals("' +
    JAVA_HELPER +
    '"); }',
  "private static void trim(Throwable error, java.util.Set<Throwable> seen) { while (error != null && seen.add(error)) { StackTraceElement[] trace = error.getStackTrace(); int n = 0; while (n < trace.length && !internal(trace[n].getClassName())) n++; error.setStackTrace(java.util.Arrays.copyOf(trace, n)); for (Throwable other : error.getSuppressed()) trim(other, seen); error = error.getCause(); } }",
  "public static void main(String[] args) throws Exception {",
  'java.io.PrintStream out = new java.io.PrintStream(new Out(1), true, "UTF-8"); java.io.PrintStream err = new java.io.PrintStream(new Out(2), true, "UTF-8");',
  "System.setOut(out); System.setErr(err); System.setIn(new In(args[1]));",
  "java.lang.reflect.Method main;",
  `try { main = Class.forName(args[0], true, ${JAVA_HELPER}.class.getClassLoader()).getDeclaredMethod("main", String[].class); } catch (ReflectiveOperationException e) { ${JAVA_HELPER}.write(${JAVA_STREAMS.noMain}, args[0]); System.exit(2); return; }`,
  `main.setAccessible(true); ${JAVA_HELPER}.write(${JAVA_STREAMS.started}, "");`,
  "int status = 0;",
  "try { main.invoke(null, (Object) new String[0]); } catch (java.lang.reflect.InvocationTargetException e) { Throwable cause = e.getCause(); trim(cause, new java.util.HashSet<>()); cause.printStackTrace(); status = 1; }",
  "out.flush(); err.flush(); if (status != 0) System.exit(status);",
  "}",
  "}",
].join(" ");

/** O código Java sem comentários nem o conteúdo de textos e caracteres (mesmo comprimento). */
export function maskJava(code: string): string {
  const out = code.split("");
  const blank = (from: number, to: number) => {
    for (let i = from; i < to; i++) if (out[i] !== "\n" && out[i] !== "\r") out[i] = " ";
  };
  let i = 0;
  while (i < code.length) {
    const two = code.slice(i, i + 2);
    if (two === "//") {
      const end = code.indexOf("\n", i);
      const stop = end < 0 ? code.length : end;
      blank(i, stop);
      i = stop;
    } else if (two === "/*") {
      const end = code.indexOf("*/", i + 2);
      const stop = end < 0 ? code.length : end + 2;
      blank(i, stop);
      i = stop;
    } else if (code.startsWith('"""', i)) {
      const end = code.indexOf('"""', i + 3);
      const stop = end < 0 ? code.length : end + 3;
      blank(i + 3, Math.max(i + 3, stop - 3));
      i = stop;
    } else if (code[i] === '"' || code[i] === "'") {
      const quote = code[i];
      let j = i + 1;
      while (j < code.length && code[j] !== quote && code[j] !== "\n")
        j += code[j] === "\\" ? 2 : 1;
      blank(i + 1, Math.min(j, code.length));
      i = j + 1;
    } else i += 1;
  }
  return out.join("");
}

export interface JavaProgram {
  /** O ficheiro que se compila: o teu código, sem a linha `package` e com a classe auxiliar. */
  source: string;
  /** A classe com o `main` que se corre. */
  mainClass: string;
  /** Onde ficou a classe auxiliar (posição no código original) e o texto acrescentado. */
  insertAt: number;
  inserted: string;
}

/** Prepara o código Java para o executor (ver o início do ficheiro). */
export function prepareJava(code: string): JavaProgram {
  const masked = maskJava(code);
  // A declaração `package` sai (o executor corre tudo no pacote por omissão), substituída por
  // espaços para as linhas e colunas ficarem iguais.
  let source = code;
  const pkg = /^\s*package\b[^;]*;/.exec(masked);
  if (pkg) {
    const start = pkg.index + pkg[0].search(/package\b/);
    const end = pkg.index + pkg[0].length;
    source =
      code.slice(0, start) + code.slice(start, end).replace(/[^\n\r]/g, " ") + code.slice(end);
  }
  // A classe auxiliar vem logo a seguir à última linha `import` (ou no início), na mesma
  // linha, para ser a primeira classe do ficheiro sem mudar os números das linhas.
  const head = /^(?:\s*(?:package|import)\b[^;]*;)*/.exec(masked);
  const insertAt = head ? head[0].length : 0;
  const inserted = insertAt > 0 ? ` ${HELPER_SOURCE}` : `${HELPER_SOURCE} `;
  source = source.slice(0, insertAt) + inserted + source.slice(insertAt);
  return { source, mainClass: javaMainClass(masked), insertAt, inserted };
}

/** A classe que declara o `main` (a primeira que o tem; sem nenhuma, `Main`). */
export function javaMainClass(masked: string): string {
  const main = /\bvoid\s+main\s*\(/.exec(masked);
  if (!main) return "Main";
  const types = [
    ...masked
      .slice(0, main.index)
      .matchAll(/\b(?:class|interface|enum|record)\s+([A-Za-z_$][\w$]*)/g),
  ];
  return types.at(-1)?.[1] ?? "Main";
}

/** As mensagens do compilador sem a classe auxiliar nem o caminho interno do ficheiro. */
export function cleanJavaDiagnostics(text: string, program: JavaProgram): string {
  const lines = text.replace(/\r\n/g, "\n").split("\n");
  const helper = program.inserted;
  const result: string[] = [];
  for (let i = 0; i < lines.length; i++) {
    const line = lines[i]!;
    const at = line.indexOf(helper);
    if (at < 0) {
      result.push(line);
      continue;
    }
    result.push(line.slice(0, at) + line.slice(at + helper.length));
    const caret = lines[i + 1];
    if (caret !== undefined && /^\s*\^\s*$/.test(caret)) {
      const column = caret.indexOf("^");
      result.push(column >= at + helper.length ? caret.slice(helper.length) : caret);
      i += 1;
    }
  }
  return result.join("\n").replaceAll("/str/Main.java", "Main.java");
}

/** Escreve um texto como literal de C (UTF-8 tal e qual). */
function cString(text: string): string {
  return `"${text.replace(/\\/g, "\\\\").replace(/"/g, '\\"').replace(/\n/g, "\\n")}"`;
}

/**
 * O ficheiro de apoio que se compila com o teu código em C ou C++ (ver o início do ficheiro).
 * `exception` é a mensagem de uma excepção lançada no C++, com `{{type}}` no lugar do tipo.
 */
export function nativeSupport(language: "c" | "cpp", exception: string): string {
  const unbuffered = [
    "#include <stdio.h>",
    "__attribute__((constructor)) static void nexus_unbuffered(void) { setvbuf(stdout, NULL, _IONBF, 0); }",
  ];
  if (language === "c") return `${unbuffered.join("\n")}\n`;
  const [before, after = ""] = exception.split("{{type}}");
  return `${[
    ...unbuffered,
    "#include <cstdlib>",
    "#include <typeinfo>",
    'extern "C" char* __cxa_demangle(const char* name, char* out, std::size_t* length, int* status);',
    "[[noreturn]] static void nexus_uncaught(const std::type_info* type) {",
    "  int status = 1;",
    "  char* name = type ? __cxa_demangle(type->name(), nullptr, nullptr, &status) : nullptr;",
    `  fprintf(stderr, "\\n%s%s%s\\n", ${cString(before ?? "")}, status == 0 && name ? name : (type ? type->name() : "?"), ${cString(after)});`,
    "  std::abort();",
    "}",
    'extern "C" void* __cxa_allocate_exception(std::size_t size) noexcept { void* p = std::malloc(size); if (!p) std::abort(); return p; }',
    'extern "C" void __cxa_free_exception(void* p) noexcept { std::free(p); }',
    // No WebAssembly, o destrutor de uma excepção devolve o objecto (`void* (*)(void*)`).
    'extern "C" void __cxa_throw(void*, std::type_info* type, void* (*)(void*)) { nexus_uncaught(type); }',
    'extern "C" void __cxa_rethrow() { nexus_uncaught(nullptr); }',
  ].join("\n")}\n`;
}
