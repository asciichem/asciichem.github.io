---
layout: ../../layouts/BlogPost.astro
date: 2026-12-17
authors:
  - AsciiChem Team
title: "Embedded math renders through the Plurimath family in every runtime"
description: "Backtick-delimited mathematics inside a chemical formula now typesets through the Plurimath family in TypeScript, Python and Rust, byte-identical with the reference."
---

You can write mathematics inside an AsciiChem formula. An equilibrium
constant is written the way a chemist writes it — `K_c = 1` inside
backticks — and the semantic model carries the expression as an
embedded-math node beside the atoms and bonds. The reference
implementation typesets that expression with
[Plurimath](https://github.com/plurimath/plurimath). Until this week, the
other runtimes rendered it as raw source text.

The corpus said so explicitly. Goldens whose output embeds the reference's
math engine carry a `referenceRender` marker: an implementation without a
math engine skips exactly those rows, the documented degradation rather
than a silent drop. The skip was honest, and for a while it was the last
place where a runtime's output was not byte-identical with the reference.
We wanted to close that gap, and this week the bindings landed that let
you do it.

## What a backtick run is

The syntax is deliberately thin. A backtick-delimited run is not a second
chemistry grammar: it is Plurimath's AsciiMath parser handed the source
between the backticks, and the resulting formula is kept as an
`EmbeddedMath` node beside the atoms and bonds. The node behaves like any
other part of the model — it can appear anywhere a top-level node can —
and the text renderer returns the original backtick source verbatim, so
the round trip is exact with math installed and without. What differed per
runtime was only which engine typeset that node. The reference calls
`Plurimath::Math::Formula#to_mathml`; the other three could not do the
same until a Plurimath binding existed for their language.

## The Plurimath family publishes

The Plurimath family is the ecosystem's math engine, and its bindings
landed this week: the PyPI `plurimath` facade (0.1.0) and the crates.io
`plurimath-facade` crate (0.1.0, and 0.1.1 with relaxed serde pins).
TypeScript already had its native package.

The bindings are the same engine, not reimplementations. The Python facade
and the Rust facade expose the Plurimath-family math model — the one that
already handles AsciiMath, LaTeX, UnicodeMath, OMML and MathML — through
each language's own packaging. Your embedded expression gets the
reference's typesetting rather than a port of it, which is what makes a
byte-identical claim possible at all.

With the bindings published, the same two-posture shape the InChI engines
use applies to math:

- **TypeScript** — `npm install @plurimath/plurimath`, the native
  TypeScript Plurimath (shipped in asciichem-ts 1.2.17).
- **Python** — the optional `asciichem[math]` extra (`plurimath` from
  PyPI), shipped in asciichem-py 1.2.20.2.
- **Rust** — the optional `math` cargo feature over `plurimath-facade`,
  shipped in asciichem-rs 1.2.23.

Which install do you need? Add the extra only when your documents typeset
embedded mathematics. The engine is never a hard dependency, and that is
deliberate. The default install stays math-less: embedded math degrades as
it always did — the source in the expected wrapper for HTML/LaTeX, the
documented unsupported report for the MathML surface — and the corpus's
`referenceRender` rows skip by contract. Install the extra when you need
typeset math and the posture flips.

## What the wiring does

Every runtime takes the same route from source to output:

- **MathML** — the engine's MathML is parsed and grafted the way the
  reference does it: each top-level child of the engine's `<math>` is
  re-serialized into the formula's `mrow` with the namespace re-declared.
  Every byte of XML parsing rides the leptris engine, in every runtime.
- **HTML** — the engine's MathML is embedded verbatim.
- **LaTeX** — the engine's braced-subscript output (`K_{c} = 1`) inside
  `$...$`.

Each implementation now has a `plurimath-posture` CI job that installs the
extra and runs the corpus suite with the reference-render rows live. They
match the reference byte for byte: the MathML goldens go from 90 passing
and 1 skipped to 91 passing and none skipped, and the HTML and LaTeX rows
join them.

Those three routes are the whole surface embedded math touches. MathML is
the primary semantic output, HTML embeds that MathML rather than
re-rendering it, and LaTeX wraps the engine's braced-subscript form in
`$...$`, so a document that typesets through mhchem still receives the
mathematics in the syntax its readers expect. Text output is untouched:
the original backtick source reproduces verbatim.

## Limits

The syntax keeps its limits too. Backticks cannot be nested in v1, the
embedded source is opaque to AsciiChem — Plurimath parses it, the model
carries it — and whitespace inside the backticks is preserved verbatim.
Math typesetting also depends on installing the optional binding; without
it, MathML output reports the expression as unsupported rather than
pretending to typeset it.

## The three skips have lifted

The conformance-levels page has carried a caveat for a while: one render
caveat, expressed by the corpus itself, and its skips. With Python
(1.2.20.2) and Rust (the `math` feature) shipped, the sentence reads
differently now — **all three skips have lifted**, and the page says so.

What the skip was, precisely: the corpus marks each golden that embeds the
reference's math engine with a schema-validated `referenceRender` marker,
and an implementation without an engine skips exactly those rows. That is
the corpus's documented degradation — never a silent drop — so the corpus
already carried the claim the legs could not yet make. With the three
shipped, each implementation's `plurimath-posture` CI job installs the
extra and runs those rows live against its published binding.

Everything remains corpus-gated: an assertion of parity is only ever as
good as the fixture behind it. That has been the single-contract rule from
the start, and it reaches into the mathematics too. See
[Conformance levels](/guides/conformance-levels/) for the full claims
matrix and each implementation's posture, and install the `math` extra in
your runtime to try an embedded expression today.
