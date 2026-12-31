/**
 * Build-time Semalume syntax highlighting for AsciiChem source.
 *
 * Stack directive: syntax highlighting comes from the Semalume family —
 * never a hand-written grammar or regex highlighter. The compiled
 * `asciichem` language package and theme are vendored under
 * `semalume/asciichem/` (provenance in `semalume/README.md`); the
 * `semalume` npm runtime tokenizes at build time and returns HTML token
 * spans (`<span class="sl-…">`), styled by the generated
 * `src/styles/semalume-asciichem.css`.
 *
 * If the runtime or artifacts cannot be loaded, the source is returned
 * HTML-escaped — the figure stays readable, just unhighlighted.
 */
import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { Runtime } from "semalume";
import { escapeHtml } from "../lib/escape.ts";

const VENDORED = resolve(process.cwd(), "semalume", "asciichem");

interface Loaded {
  runtime: Runtime;
  theme: string;
}

let loaded: Loaded | null | undefined;

function load(): Loaded | null {
  if (loaded !== undefined) return loaded;
  try {
    const grammar = readFileSync(resolve(VENDORED, "asciichem.parg.json"), "utf8");
    const semantics = readFileSync(resolve(VENDORED, "asciichem.smls.json"), "utf8");
    const theme = readFileSync(resolve(VENDORED, "asciichem.light.smlt.json"), "utf8");
    loaded = { runtime: new Runtime(grammar, semantics), theme };
  } catch (err) {
    console.warn("[semalume] asciichem artifacts unavailable; source renders unhighlighted:", err);
    loaded = null;
  }
  return loaded;
}

const cache = new Map<string, string>();

/** Tokenize AsciiChem source into Semalume `sl-*` spans (HTML-escaped). */
export function highlightAsciiChem(source: string): string {
  const hit = cache.get(source);
  if (hit !== undefined) return hit;

  const ctx = load();
  let html: string;
  if (!ctx) {
    html = escapeHtml(source);
  } else {
    try {
      html = ctx.runtime.renderHtml(source, ctx.theme);
    } catch (err) {
      console.warn(`[semalume] tokenization failed for ${JSON.stringify(source)}:`, err);
      html = escapeHtml(source);
    }
  }
  cache.set(source, html);
  return html;
}
