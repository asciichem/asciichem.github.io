import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, it, expect } from "vitest";
import { Runtime } from "semalume";
import { highlightAsciiChem } from "../src/integrations/semalume-highlight.ts";

const VENDORED = resolve(process.cwd(), "semalume", "asciichem");

function tokenStream(source: string) {
  const runtime = new Runtime(
    readFileSync(resolve(VENDORED, "asciichem.parg.json"), "utf8"),
    readFileSync(resolve(VENDORED, "asciichem.smls.json"), "utf8"),
  );
  return runtime.tokenize(source);
}

describe("highlightAsciiChem (Semalume)", () => {
  it("emits Semalume token spans for a formula", () => {
    const html = highlightAsciiChem("H_2O");
    expect(html).toContain('<span class="sl-entity-name-type">H</span>');
    expect(html).toContain('<span class="sl-number-integer">_2</span>');
    expect(html).toContain('<span class="sl-entity-name-type">O</span>');
  });

  it("tokenizes reaction arrows, conditions and annotations", () => {
    expect(highlightAsciiChem("2 H_2 + O_2 -> 2 H_2O")).toContain(
      '<span class="sl-operator">-&gt;</span>',
    );
    expect(highlightAsciiChem('@smiles("CCO")')).toContain(
      '<span class="sl-entity-name-decorator">@smiles</span>',
    );
    expect(highlightAsciiChem("crystal{NaCl}")).toContain(
      '<span class="sl-keyword">crystal</span>',
    );
  });

  it("escapes HTML-significant characters in token text", () => {
    const html = highlightAsciiChem('crystal{<b>&"x"}');
    expect(html).not.toContain("<b>");
    expect(html).toContain("&lt;");
    expect(html).toContain("&amp;");
    expect(html).toContain("&quot;");
  });

  it("tokenizes the whole source without dropping text", () => {
    for (const src of [
      "2 H_2 + O_2 ->[t] 2 H_2O (l)",
      "^14C",
      "C1-C-C-C-C-C1",
      '"free text" `x^2`',
    ]) {
      expect(tokenStream(src).reconstructs(src)).toBe(true);
    }
  });

  it("renders token text HTML-escaped", () => {
    const html = highlightAsciiChem('"free text" `a<b`');
    expect(html).toContain("&quot;free text&quot;");
    expect(html).toContain("`a&lt;b`");
  });

  it("returns empty output for empty input", () => {
    expect(highlightAsciiChem("")).toBe("");
  });
});

describe("semalume-asciichem.css", () => {
  const css = readFileSync(
    resolve(process.cwd(), "src", "styles", "semalume-asciichem.css"),
    "utf8",
  );

  it("scopes light token rules to the source pane", () => {
    expect(css).toContain(".asciichem-source .sl-entity-name-type{");
    expect(css).toContain(".asciichem-source .sl-operator{");
  });

  it("scopes dark token rules under data-theme=dark", () => {
    expect(css).toContain(
      ':root[data-theme="dark"] .asciichem-source .sl-entity-name-type{',
    );
  });

  it("carries the theme background for both modes", () => {
    expect(css).toMatch(/--semalume-bg:\s*#ffffff/);
    expect(css).toMatch(/--semalume-bg:\s*#232323/);
  });
});
