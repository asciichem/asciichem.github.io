---
layout: ../../layouts/BlogPost.astro
date: 2026-12-18
authors:
  - AsciiChem Team
title: "Floors at the tip: the December 2026 dependency wave"
description: "Every AsciiChem runtime's dependency floors moved to the tip of the net, and the Ruby gem's citation layer moved to the consolidated relaton 3.1 gem."
---

A dependency floor is the minimum version a library promises to work
with. Lower than that, it promises nothing. Floors are easy to leave
behind: your development bundle resolves the newest gems, the suite is
green, and the floor stays at a version released long ago — until you
resolve an older version and meet a method that did not exist there.
Loosening a floor is how a fixed bug comes back for someone else.

This week we raised every AsciiChem runtime's floors to the tip of the net,
validated each one with a full-suite run at the raised versions, and
released the result. If you maintain a downstream bundle, the versions
below are the ones the suites actually tested, so you can resolve them
without guessing.

The wave is one dependency graph, not five. The same parser (`parsanol`)
runs in every runtime; `leptris` is the XML engine under CML and citations;
`elkrb` is the layout backend behind the structural SVG; `chemicalml` is
the CML writer; `mml` is the MathML contract model; and `plurimath` is the
math engine. Raising one without the others would leave your suite
resolved against mixed versions, so the floors move together, and each
package's manifest records the result.

## What moved

| | moved |
|---|---|
| **asciichem-ruby 1.2.20.6** | chemicalml 0.4.4, elkrb 2.0.2, lutaml 0.12.15, mml 2.4.12, moxml 0.6.57, parsanol 1.8.14, relaton 3.1.57, plurimath 0.12.17, thor 1.5.0 |
| **asciichem-py 1.2.20.3** | parsanol 1.8.14.0, leptris 1.10.2.0; extras: rdkit 2026.9.2, chemomer 1.1.18.0, plurimath 0.1.0 |
| **asciichem-ts 1.2.22** | leptris ^0.1.110, parsanol ^1.8.140 |
| **asciichem-rs 1.2.24** | leptris 1.10.0, parsanol 1.8.14, serde 1.0.230, serde_json 1.0.157, clap 4.6.10, ureq 2.12.1, sha2 0.10.9, plurimath-facade 0.1.1, criterion 0.5.1, rayon 1.12.0 |
| **metanorma-plugin-asciichem 0.1.11** | asciichem ~> 1.2 (≥ 1.2.20.6), moxml ~> 0.6.57 |

The shared contract repositories moved too: the asciichem-model and
asciichem-tests Gemfiles now carry json_schemer 2.5.0 and
lutaml-model 0.8.219, and their lockfiles ride with them. The site
rides asciichem ^1.2.22 and @plurimath/plurimath ^1.0.2.

## The citation layer rides Relaton 3.1

The headline change is in the Ruby gem. Its citation layer used to
depend on `relaton-bib` — and admitted both major lines of it, with a
version seam that spoke `RelatonBib::*` on 1.x and `Relaton::Bib::*`
on 2.x. That seam is gone.

The consolidated [`relaton`](https://github.com/relaton/relaton) gem has
been at 3.1 for a while: it carries `Relaton::Bib` — the typed
lutaml-model bibliography models — as one namespace among the flavors. The
citation layer now requires `relaton` 3.1 and speaks `Relaton::Bib` only;
the `relaton-bib` dependency and its compatibility path are deleted. One
dependency, one namespace, no dual-line seam. The plugin's dev bundle
followed the same consolidation, which needs the current stack —
metanorma 3.5.56, metanorma-document 0.5.41, lutaml 0.12.16.

The seam was code that asked which line was loaded. The citation layer
admitted both major lines of `relaton-bib` and branched between
`RelatonBib::*` (1.x) and `Relaton::Bib::*` (2.x). Requiring `relaton`
3.1 removes the branch, the compatibility path and the second dependency
together: one import, one namespace, one set of typed models.

## A serde workaround retires

When the Rust `math` feature landed it needed `plurimath-facade` 0.1.0,
whose serde and serde_json dependencies were exact pins (`=1.0.219`,
`=1.0.140`). serde 1.x resolves to a single version graph-wide, so the
crate's own floors sat at those pins.

`plurimath-facade` 0.1.1 relaxed the pins to `^1.0`. The workaround floor
and its comment are gone: serde is back at 1.0.230 and serde_json at
1.0.157, and the math facade moved to 0.1.1.

## House conventions, tightened

Two conventions now hold across the family: development-only dependencies
live in the Gemfile, never in the gemspec; and gemspecs and Gemfiles carry
no comments. The Rust crate keeps its dependency rationale comments where
the Cargo.toml explains a veto point, and the BOM-less gemspec/Gemfile
prose went away with the floor notes it annotated.

A floor written in the manifest is checkable by the resolver; a note in a
comment is not. That is why the floor annotations went with the comments:
the constraint itself is the record.

One ceiling is worth naming: rdkit 2026.9.3 dropped its cp310 wheels,
and asciichem-py supports Python 3.10. The `asciichem[inchi]` extra
therefore floors at rdkit 2026.9.2 — the last build with a Python 3.10
wheel. If you need the extra on Python 3.10, pin rdkit to that release
rather than letting pip pick the newer one.

## Validated, then released

Every floor raise was checked by a fresh resolution and a full suite run
at the raised versions: the Ruby suite 4382 examples, 0 failures; Python
2486 passed, 58 skipped; TypeScript 2199 passed; the Rust crate green
with `--features math`; the plugin 22/22; the corpus's 735 cases
schema-valid; the model repo's generated types current.

What "validated" means here: each floor was resolved into a fresh lockfile
— not a development bundle that already carried the newest versions — and
the full suite ran at exactly those versions. The counts above are the run
that shipped. A floor that has never been tested at its own minimum is a
guess.

The releases: gem 1.2.20.6, PyPI 1.2.20.3, npm 1.2.22, crates.io 1.2.24,
and metanorma-plugin-asciichem 0.1.11. The floors are at the tip, and the
suites prove it. You can check the manifests in
[asciichem-ruby](https://github.com/asciichem/asciichem-ruby),
[asciichem-py](https://github.com/asciichem/asciichem-py),
[asciichem-ts](https://github.com/asciichem/asciichem-ts) and
[asciichem-rs](https://github.com/asciichem/asciichem-rs), or read the
[supported runtimes](/guides/supported-runtimes/) page for the current
matrix.

Nothing about the API changed; you need no code change if your resolver
accepts the new versions. A resolver that already holds a dependency
pinned below a floor will refuse the upgrade rather than install a pair
the suites never tested — which is the point of writing the floor down.
Ready to upgrade? Re-resolve your lockfile and run your own suite; the
counts above give you the baseline we ran.
