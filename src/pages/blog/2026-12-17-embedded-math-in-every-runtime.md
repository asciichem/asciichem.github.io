---
layout: ../../layouts/BlogPost.astro
date: 2026-12-17
authors:
  - AsciiChem Team
title: "Embedded math renders through the Plurimath family in every runtime"
description: "A chemical formula can carry mathematics inside it — an equilibrium expression, a rate law — written in backticks and typeset by Plurimath. The Plurimath-family bindings published this week, and Python and Rust now join TypeScript at byte-identical embedded-math rendering."
---

AsciiChem's syntax has always allowed mathematics inside a chemical
formula. An equilibrium constant is written the way a chemist writes
it — `K_c = 1` inside backticks — and the semantic model carries the
expression as an embedded-math node beside the atoms and bonds. The
reference implementation typesets that expression with
[Plurimath](https://github.com/plurimath/plurimath); the other
runtimes, until this week, rendered it as raw source text.

The corpus said so explicitly. Goldens whose output embeds the
reference's math engine carry a `referenceRender` marker: an
implementation without a math engine skips exactly those rows, the
documented degradation rather than a silent drop. The skip was honest
— and for a while, it was the last place where a runtime's output was
not byte-identical with the reference.

## The Plurimath family publishes

The Plurimath family is the ecosystem's math engine, and its bindings
landed this week: the PyPI `plurimath` facade (0.1.0) and the
crates.io `plurimath-facade` crate (0.1.0, and 0.1.1 with relaxed
serde pins). TypeScript already had its native package.

With the bindings published, the same two-posture shape the InChI
engines use applies to math:

- **TypeScript** — `npm install @plurimath/plurimath`, the native
  TypeScript Plurimath (shipped in asciichem-ts 1.2.17).
- **Python** — the optional `asciichem[math]` extra (`plurimath` from
  PyPI), shipped in asciichem-py 1.2.20.2.
- **Rust** — the optional `math` cargo feature over `plurimath-facade`,
  shipped in asciichem-rs 1.2.23.

The engine is never a hard dependency. The default install stays
math-less: embedded math degrades as it always did — the source in the
expected wrapper for HTML/LaTeX, the documented unsupported report for
the MathML surface — and the corpus's `referenceRender` rows skip by
contract. Installing the extra flips the posture.

## What the wiring does

Every runtime takes the same route from source to output:

- **MathML** — the engine's MathML is parsed and grafted the way the
  reference does it: each top-level child of the engine's `<math>` is
  re-serialized into the formula's `mrow` with the namespace
  re-declared. Every byte of XML parsing rides the leptris engine, in
  every runtime.
- **HTML** — the engine's MathML is embedded verbatim.
- **LaTeX** — the engine's braced-subscript output (`K_{c} = 1`)
  inside `$...$`.

Each implementation now has a `plurimath-posture` CI job that installs
the extra and runs the corpus suite with the reference-render rows
live. They match the reference byte for byte: the MathML goldens go
from 90 passing and 1 skipped to 91 passing and none skipped, and the
HTML and LaTeX rows join them.

## The three skips have lifted

The conformance-levels page has carried a caveat for a while: one
render caveat, expressed by the corpus itself, and its skips. With
Python (1.2.20.2) and Rust (the `math` feature) shipped, the sentence
reads differently now — **all three skips have lifted**, and the page
says so.

Everything remains corpus-gated: an assertion of parity is only ever
as good as the fixture behind it. That has been the single-contract
rule from the start, and it reaches into the mathematics too. See
[Conformance levels](/guides/conformance-levels/) for the full
claims matrix and each implementation's posture.
