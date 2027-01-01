---
layout: ../../layouts/BlogPost.astro
date: 2026-12-09
authors:
  - AsciiChem Team
title: "AsciiChem: chemical notation as plain text, with a semantic model underneath"
description: "An ASCII syntax for atoms, molecules, bonds, reactions and electron configurations, parsed into a semantic model and rendered to MathML, HTML, LaTeX, SVG and CML."
---

Mathematics moved into plain text with AsciiMath, and technical writing
changed accordingly. A formula written as `x^2 + y^2 = z^2` is typeable by
any contributor, diffable in any version-control system, and renderable by
any engine that implements the grammar. You can paste the source of a
mathematical document anywhere and it still means the same thing. Chemistry
never received its equivalent. You can type a chemical formula on a
keyboard, but the structure itself usually stays graphical: a drawing in an
editor, an attached image, a proprietary binary, or an approximation.

The costs land in your daily work. You cannot review a drawing in a pull
request the way you review text. Two editors cannot reconcile their
versions of a structure without exporting and re-importing. You cannot
search a repository of structure images by its chemistry, and a document
generator cannot place chemical notation inline with the text it annotates.
SMILES solves storage and interchange for machines, and it is genuinely
plain text, but it is written for parsers rather than document authors:
its syntax serializes a molecular graph, and you would not write it in
committee minutes.

We built AsciiChem to fill that gap: an ASCII syntax for chemistry with a
semantic model underneath. You write atoms, isotopes, charges, bonds,
rings, stereo descriptors, reactions with conditions, electron
configurations and embedded mathematics as plain text on an ordinary
keyboard. The parser turns that text into a typed model of the chemistry,
and the renderers produce MathML, HTML, LaTeX, SVG and CML from the model.
One source serves your web page, your print proof, the machine-readable
chemistry file, and the diff.

## Why not extend AsciiMath?

Borrowing AsciiMath's notation is not enough, because chemistry's
first-class concepts do not fit a mathematical data model. An isotope
prefix such as carbon-14 has no atom to bind to in a math-oriented
grammar; it has to masquerade as a phantom operand. A reaction with
coefficients, an arrow and conditions is not an equation. An electron
configuration or a term symbol has no place beside sums and fractions, and
neither do bonds, rings or stereochemistry. Those gaps are why `^` and `_`
markers over a math model cannot carry chemistry — you need a model whose
nodes are chemical things.

## The syntax

You type the examples in AsciiChem's documentation the way you write a
formula in prose. Molecular formulas carry their subscripts after the
element — `H_2O`, `H_2SO_4`, `C_6H_12O_6` — and the parser canonicalizes
the ordinary exception `CH4` to `CH_4`, because hydrogen is the one element
whose bare count convention the literature preserves. Isotopes are written
as prefixes: `^14C` and `^131I` bind to the atom that follows them, with no
phantom carrier. Charges are superscripts — `Ca^2+`, `SO_4^2-` — normalized
to the IUPAC order of magnitude before sign, and oxidation states take the
Roman parenthesized form `Fe^(III)`.

Bonds are first-class, in eight kinds. The single, double and triple bonds
use the intuitive characters — `H-O-H`, `H_2C=CH_2`, `HC#CH` — and the
grammar extends to the quadruple bond `Re##Re`, the wedge and hash bonds of
stereochemical drawing as `C>-H` and `C-<H`, the dative bond `NH_3~>BF_3`,
and the wavy bond `A~~B` of unspecified stereochemistry. Ring closures
follow the SMILES digit convention, so you write cyclohexane as
`C1-C-C-C-C-C-C1`, with the ring closed at the numbered atom. Stereo
descriptors are prefixes — `(R)-CH_3`, `(E)-CH=CH` — and tetrahedral parity
can be written at the atom as `C@R`. Lewis structure needs are served
directly: `:O` writes lone pairs and `Cl.` writes a radical.

Reactions show why a chemistry-native model was required. You write a
reaction with its coefficients and arrow in plain characters —
`2H_2 + O_2 -> 2H_2O` — with arrow variants for reverse, equilibrium and
resonance (`<-`, `<=>`, `<->`), and with the donation and removal arrows of
the mhchem tradition. Conditions ride the arrow in brackets, above and
below: `N_2 + 3H_2 <=>[Fe][400°C] 2NH_3` states the catalyst and the
temperature where the drawing convention places them. Structured roles
extend the same brackets to typed catalysts and solvents —
`->[cat: Pd; base: Na_2CO_3][solv: THF]`. Reaction cascades chain with
further arrows, phases follow formulas as `NaCl(aq)`, and precipitates and
vapors take the state letters of the laboratory convention. You write
electron configurations as the literature does —
`1s^2 2s^2 2p^6 3s^2 3p^6 4s^2 3d^10` — and term symbols as `^3P_2`. Where
a document genuinely needs mathematics inside a chemical context, a
backtick run is parsed as mathematics by Plurimath, so an equilibrium
expression such as `K_c = [P]/[R]` embeds with its own model intact.
Chemical annotations round out the surface: a molecule can carry CML-style
attributes — `@name("Water")@inchi("InChI=1/H2O/h1H2")` — as data beside the
formula.

## The semantic model

Every construction above parses into a typed tree whose node classes name
the chemistry. A formula contains atoms, molecules and groups; an atom
carries its element, isotope, charge, lone pairs, parity and coordinates; a
bond carries its kind; a reaction carries reactants, an arrow, products and
conditions. Cascades, electron configurations, embedded mathematics and
plain text are node classes of their own. The model is the layer the
rendering targets consume, and it is also the layer equality operates on:
two expressions with the same meaning compare equal as values, so a test
can state that `CH4` and `CH_4` are the same molecule rather than the same
string.

The visitor-based model has a practical consequence for you as an
integrator. A new consumer of AsciiChem — a linter, an index builder, a
database loader — traverses the typed tree without re-parsing the text.
A new renderer implements the visitor for its target format without
touching the grammar. The enumeration of node classes is deliberately
complete: a document that mixes prose, formulas, reactions, configurations
and embedded mathematics parses into one tree, every node has a declared
type, and no part of the syntax is left as an opaque string for later
interpretation.

## Grammar as a versioned artifact

The grammar is a committed artifact with its own repository:
`grammar/asciichem.parg`, a parsing-expression grammar written in the
Parsanol grammar language, compiled to a checksummed artifact that every
implementation vendors. The discipline is the same one the Etassia diagram
engine applies, and for the same reason. When four runtimes parse one
syntax, the grammar must have exactly one definition, and "one definition"
must be enforceable by checksum rather than by coordination. A change to
the syntax is a change to the artifact, verified by digest in every
runtime's continuous integration, so the runtimes cannot drift from one
another or from the specification. If you are unsure what the syntax
accepts, the committed grammar is the authoritative answer: the
documentation site renders its productions as human-readable syntax pages,
so the informal examples and the formal grammar cannot quietly disagree.

## The renderers

From the model, rendering follows to five targets. MathML is the primary
semantic output, and reaction rendering shows the model at work: a
conditioned equilibrium arrow renders as the arrow mark under the condition
texts in a `munderover` construction, and stoichiometric coefficients
render as numbers that a MathML consumer can process. LaTeX output uses the
chemistry macros of the mhchem tradition, with bond kinds mapped to the
corresponding macro forms, so a document pipeline that already knows mhchem
consumes AsciiChem output without new machinery. HTML renders with
subscripts and superscripts as native elements. SVG is structural drawing:
the engine owns bond geometry and delegates atom placement to a layout
stage — the Sugiyama-layered default, or a built-in polygon and zigzag
placer — and synthesizes wedge and hash bonds from the parity the model
carries, so a depiction states its stereochemistry rather than suggesting
it. CML output writes the model as the Chemistry Markup Language, giving
the round trip into computational chemistry systems.

## Round trips and authority

Two properties govern the syntax's relationship to you and to standards.
The first is round-tripping: parsing a well-formed expression and rendering
it back to text reproduces the original. The project states the property
as `parse(s).to_text == s` and enforces it in its corpus, so a tool can
normalize, diff and store AsciiChem without an interpretation step that
loses data. The second is authority: where AsciiChem's spelling conventions
differ from the mhchem macros that LaTeX chemists know, the IUPAC Green
Book is the declared tiebreaker, and the normalization rules — charge
order, canonical subscripts — follow it. AsciiChem is a statement of
IUPAC-aligned conventions, not a dialect of any existing macro package.

## Interoperability with the chemistry stack

AsciiChem converts to and from the formats computational chemistry already
uses. SMILES parses and serializes in both directions; V2000 molfiles
parse; CML round-trips through the Chemical Markup Language integration;
and identifiers are computed natively — InChI, InChIKey and AuxInfo are
produced by the project's own identifier engine, verified byte-exact
against the IUPAC reference implementation as a test oracle and never
shipped as a binary. The identifier engine is the Chemomer project's Rust
core, consumed through its stable interface. The two projects share the
corpus, and a structure drawn in AsciiChem resolves to the identifier the
InChI ecosystem expects. The linter inspects documents for malformed or
ambiguous expressions before publication, and the command line interface
exposes parsing, rendering and conversion for use in your pipelines. The
InChI connection completes the loop with the annotations in the syntax
itself: you can check a molecule whose `@inchi` attribute states its
identifier against the computed one, mechanically.

## Metanorma integration

In the Metanorma standards toolchain, the `metanorma-plugin-asciichem` gem
wires the syntax into any flavour's documents. `[chem]` blocks and inline
`chem:[]` spans parse AsciiChem and render as MathML in the styled output,
which places chemical notation inside standards documents without images
and keeps the notation in the document's source where review and revision
reach it. The integration extends to citation: a molecule annotated with
`@cite` becomes an InChIKey-anchored bibliography entry, so a standard that
names a substance links its reference to the identifier databases resolve,
and the reference and the formula cannot drift apart across editions of
the document.

## Four runtimes, one corpus

The implementation exists in Rust, Ruby, TypeScript and Python, each
published as `asciichem` — on crates.io, RubyGems, npm and PyPI — and each
passing the shared conformance corpus byte for byte. The corpus is the
arbiter: recorded inputs with expected outputs, exercised in every
runtime's continuous integration, so a parse or a render cannot differ
between languages. The project designates the Rust implementation as
authoritative on its site while maintaining the others as first-class
runtimes. The corpus makes that distinction a matter of naming rather than
of behaviour.

## Conformance is a level, not a claim

The project states an implementation's conformance as a **level** rather
than a description, and the levels are cumulative. L0 notation means the
text parses and canonicalizes, with a clean rejection and acceptance
defined by the PARG contract. L1 semantics means the parse is a
string-to-model mapping, including the perception pass that derives
implicit hydrogens and aromatic rings and must report the same values
everywhere. L2 render means MathML byte-identical against the corpus
goldens, canonical text, the wire form, and SVG against committed
snapshots. L3 stereo means tetrahedral parity and directional bonds survive
every round trip. L4 identity means InChI and InChIKey through the chemomer
engine, identifier cross-validation, and citation-grade resolution. Every
claim is gated by the shared corpus in that implementation's own CI, and a
claim without the green corpus run behind it does not ship.

The corpus is data and is never edited to make an implementation pass. The
parse/reject fixtures must behave identically under the PARG artifact, the
model is checked against the canonical wire form and validated against the
asciichem-model v1 JSON Schemas, and the MathML goldens compare as exact
strings. Anyone can run the same fixtures, which is what makes the claim
reproducible.

## Limitations

AsciiChem is notation, not structure elucidation: you get back the model
you wrote, not a structure guessed from an image. Wondering what happens
when your input is larger? Every runtime enforces the same input ceilings
— 1 MiB of input and 32 levels of bracket nesting — and rejects an input
over either limit before it can exhaust memory. Embedded math needs a
Plurimath binding in the host runtime; backticks cannot nest in v1, the
source inside them is opaque to AsciiChem, and whitespace inside the
backticks is preserved verbatim. The notation covers small molecules and
reactions today; polymers and biologics are not yet supported, and a
conformance level is claimed only when that runtime's corpus gate is green.

## Availability

AsciiChem is developed in the open under the asciichem organization, and
the packages are published under the BSD 2-Clause license. The Ruby gem
installs as `gem install asciichem` (version 1.2.20.1, requiring Ruby 3.3
or later), the Rust crate as `cargo add asciichem`, and the TypeScript and
Python packages as `npm install asciichem` and `pip install asciichem`. The
syntax documentation, with worked examples for every construction above,
is published on this site; the grammar artifact, the conformance corpus
and the four implementations live in the organization's repositories. A
chemical formula written in AsciiChem today is plain text — committable,
diffable, reviewable — and renders wherever its document goes.

## Getting started

The fastest check is one command. In Ruby:

```ruby
require "asciichem"

formula = AsciiChem.parse("H_2O")
formula.to_mathml         # => "<math>...</math>"
formula.to_text           # => "H_2O"  (round trip)
formula.to_structural_svg # 2D diagram
```

```bash
asciichem convert -i "2H_2 + O_2 -> 2H_2O" -t mathml
asciichem lint -i "H_2 + O_2 -> H_2O"
```

The [getting-started guide](/guides/getting-started/) has the same steps
for TypeScript, Python and Rust, and the [syntax pages](/syntax/) carry a
worked example for every construct above. Try the [playground](/playground/)
if you want to see the output before installing anything.
