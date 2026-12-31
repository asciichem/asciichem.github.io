# Vendored Semalume artifacts — asciichem language and themes

Syntax highlighting for `asciichem` code blocks on this site comes from the
Semalume family (`~/src/semalume/`): never a hand-written grammar or regex
highlighter. This directory holds the compiled outputs the site consumes at
build time (and copies under `public/semalume/asciichem/` in `prebuild`).

## Provenance

| File | Source |
|---|---|
| `asciichem.parg.json` | compiled from `semalume/grammars` `languages/asciichem/asciichem.parg` @ `fb3302c96a67fe14bc4d27efbb40afdf3b5f8a7b` |
| `asciichem.smls.json` | compiled from `semalume/grammars` `languages/asciichem/asciichem.smls` @ `fb3302c96a67fe14bc4d27efbb40afdf3b5f8a7b` |
| `asciichem.package.json` | `semalume/grammars` language package index @ `fb3302c96a67fe14bc4d27efbb40afdf3b5f8a7b` |
| `asciichem.light.smlt.json`, `asciichem.dark.smlt.json` | compiled from `semalume/themes` `themes/asciichem.{light,dark}.slt` @ `c4943b027bb9a336e014438a358bc0f8785479d9` |
| `asciichem.light.css`, `asciichem.dark.css` | `semalume/themes` `dist/css/asciichem.{light,dark}.css` @ `c4943b027bb9a336e014438a358bc0f8785479d9` |

Compiled with `semalume-ruby` @ `4b1189c5be1f526469c7483b6f2830ad6acc0498` and
consumed by the `semalume` npm runtime (devDependency, `0.1.23`).

The language and theme are upstream registry entries, not site-local
sources: `semalume/grammars#220`, `semalume/themes#25`, `parsanol/grammars#72`.
Do not edit these compiled files by hand — refresh them from the upstream
repos when the language or theme changes.

## Regeneration

From a `semalume-ruby` checkout with the materialized grammar sources:

```ruby
require "semalume"
Semalume::Builder.build_language(
  languages_dir: "<semalume/grammars checkout>/languages",
  out_dir: "/tmp/semalume-build/languages",
  id: "asciichem",
  vocabulary_path: "<semalume/grammars checkout>/vocabulary/semalume-vocabulary.json",
)
Semalume::Builder.build_themes(
  themes_dir: "<semalume/themes checkout>", # repo root; reads themes/*.slt
  out_dir: "/tmp/semalume-build/themes",
  vocabulary_path: "<semalume/grammars checkout>/vocabulary/semalume-vocabulary.json",
)
```

Copy `asciichem.{parg,smls,package}.json` from `languages/asciichem/`,
`asciichem.{light,dark}.smlt.json` from `themes/themes/`, and the two CSS
files from the themes repo's `dist/css/`.

## How the site uses them

- `src/integrations/semalume-highlight.ts` — build-time tokenization: loads
  the compiled grammar + semantics once, renders HTML token spans through
  the `semalume` runtime (`Runtime#renderHtml`) with the compiled light theme
  package. Falls back to escaped source only if the artifacts or runtime are
  unavailable.
- `src/integrations/asciichem-remark.ts` — the `asciichem` fenced-code remark
  plugin swaps the source pane's escaped text for those token spans.
- `scripts/build-semalume-css.mjs` — generates
  `src/styles/semalume-asciichem.css` from the vendored theme CSS,
  scoping the dark palette under `:root[data-theme="dark"]`.
- `prebuild` / `predev` — regenerate the stylesheet and copy this directory
  to `public/semalume/asciichem/`.
