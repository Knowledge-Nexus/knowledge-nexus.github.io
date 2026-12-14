import { describe, expect, it } from "vitest";
import {
  cleanJavaDiagnostics,
  JAVA_HELPER,
  javaMainClass,
  maskJava,
  nativeSupport,
  prepareJava,
} from "./compiled";

const lines = (text: string) => text.split("\n");

describe("maskJava", () => {
  it("apaga comentários e o conteúdo dos textos sem mudar posições", () => {
    const code = 'int a = 1; // class X\n/* class Y */ String s = "class Z"; char c = \'"\';';
    const masked = maskJava(code);
    expect(masked).toHaveLength(code.length);
    expect(lines(masked)).toHaveLength(2);
    expect(masked).not.toMatch(/class/);
    expect(masked).toContain("int a = 1;");
    expect(masked).toContain('String s = "       ";');
  });

  it("trata os blocos de texto do Java", () => {
    const masked = maskJava('String t = """\n  class Falsa {}\n  """;');
    expect(masked).not.toMatch(/class/);
    expect(lines(masked)).toHaveLength(3);
  });
});

describe("prepareJava", () => {
  it("põe a classe auxiliar na linha do último import, sem mudar as linhas", () => {
    const code = [
      "import java.util.Scanner;",
      "import java.util.List;",
      "",
      "public class Main {",
      "  public static void main(String[] args) {",
      '    System.out.println("olá");',
      "  }",
      "}",
    ].join("\n");
    const program = prepareJava(code);
    expect(lines(program.source)).toHaveLength(lines(code).length);
    expect(lines(program.source)[1]).toContain(`final class ${JAVA_HELPER}`);
    expect(lines(program.source)[1]?.startsWith("import java.util.List; final class")).toBe(true);
    expect(lines(program.source).slice(2)).toEqual(lines(code).slice(2));
    expect(program.mainClass).toBe("Main");
    // A classe auxiliar é uma linha só (os números das linhas dos erros ficam certos).
    expect(program.inserted).not.toContain("\n");
  });

  it("sem imports, começa o ficheiro com a classe auxiliar", () => {
    const code = "public class Ola {\n  public static void main(String[] a) {}\n}";
    const program = prepareJava(code);
    expect(program.source.startsWith(`final class ${JAVA_HELPER}`)).toBe(true);
    expect(program.source.endsWith(code)).toBe(true);
    expect(program.mainClass).toBe("Ola");
  });

  it("tira a declaração package (substituída por espaços)", () => {
    const code =
      "package pt.exemplo;\nimport java.util.*;\nclass A {}\nclass B { static public void main(String... a) {} }";
    const program = prepareJava(code);
    expect(program.source).not.toContain("package");
    expect(lines(program.source)).toHaveLength(4);
    expect(lines(program.source)[0]).toBe(" ".repeat("package pt.exemplo;".length));
    expect(program.mainClass).toBe("B");
  });

  it("não se engana com classes em comentários ou textos", () => {
    const masked = maskJava(
      '// class Falsa\nclass Certa { String s = "class Outra"; public static void main(String[] a) {} }',
    );
    expect(javaMainClass(masked)).toBe("Certa");
    expect(javaMainClass(maskJava("class SemMain {}"))).toBe("Main");
  });
});

describe("cleanJavaDiagnostics", () => {
  it("tira a classe auxiliar e acerta o ^ na linha onde ela está", () => {
    const user = "public class Main { int x = ; }";
    const program = prepareJava(`${user}\nclass Outra {}`);
    const echoed = lines(program.source)[0] ?? "";
    expect(echoed).toBe(program.inserted + user);
    const raw = [
      "/str/Main.java:1: error: illegal start of expression",
      echoed,
      `${" ".repeat(program.inserted.length + user.indexOf(";"))}^`,
      "1 error",
      "error: compilation failed",
    ].join("\n");
    expect(cleanJavaDiagnostics(raw, program)).toBe(
      [
        "Main.java:1: error: illegal start of expression",
        user,
        `${" ".repeat(user.indexOf(";"))}^`,
        "1 error",
        "error: compilation failed",
      ].join("\n"),
    );
  });

  it("deixa o ^ que fica antes da classe auxiliar (na linha do import)", () => {
    const program = prepareJava("import java.utl.Scanner;\npublic class Main {}");
    const echoed = lines(program.source)[0] ?? "";
    const raw = `/str/Main.java:1: error: package java.utl does not exist\n${echoed}\n               ^`;
    expect(cleanJavaDiagnostics(raw, program)).toBe(
      "Main.java:1: error: package java.utl does not exist\nimport java.utl.Scanner;\n               ^",
    );
  });

  it("não mexe nas outras linhas", () => {
    const program = prepareJava("public class Main {\n  int x = ;\n}");
    const raw = "/str/Main.java:2: error: illegal start of expression\n  int x = ;\n          ^";
    expect(cleanJavaDiagnostics(raw, program)).toBe(raw.replace("/str/", ""));
  });
});

describe("nativeSupport", () => {
  it("no C, tira o buffer ao stdout", () => {
    const c = nativeSupport("c", "x {{type}}");
    expect(c).toContain("setvbuf(stdout, NULL, _IONBF, 0)");
    expect(c).not.toContain("__cxa_throw");
  });

  it("no C++, troca as excepções por uma mensagem (com o tipo no sítio certo)", () => {
    const cpp = nativeSupport("cpp", 'Excepção "{{type}}" \\ fim');
    expect(cpp).toContain("__cxa_throw");
    expect(cpp).toContain("__cxa_allocate_exception");
    expect(cpp).toContain('"Excepção \\""');
    expect(cpp).toContain('"\\" \\\\ fim"');
  });
});
