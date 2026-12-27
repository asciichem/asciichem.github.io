---
layout: ../../layouts/BlogPost.astro
date: 2026-12-09
authors:
  - AsciiChem Team
title: "AsciiChem: chemical notation as plain text, with a semantic model underneath"
description: "AsciiChem is an ASCII syntax for atoms, molecules, bonds, reactions, and electron configurations, parsed into a typed semantic model and rendered to MathML, HTML, LaTeX, SVG, and CML — with four runtimes passing one conformance corpus byte for byte."
---

Mathematics moved into plain text with AsciiMath, and technical writing
changed accordingly. A formula written as `x^2 + y^2 = z^2` is typeable by
any contributor, diffable in any version-control system, reviewable in any
plain-text medium, and renderable by any engine that implements the
grammar; the source of a mathematical document became as portable as the
document itself. Chemistry never received its equivalent. Chemical
notation remained graphical — drawn in editors, saved as images or as
proprietary drawings — or remained locked inside formats that treat a
molecule as a picture with atoms positioned in it, so a chemical formula
in a review comment, a changelog entry, or a standards document is either
an attached file or a lossy approximation.

The costs are practical and specific. A drawing cannot be reviewed in a
pull request the way text can; two editors cannot reconcile their versions
of a structure without exporting and re-importing; a repository of
structures stored as images cannot be searched by its chemistry; and a
document generator cannot place chemical notation inline with the text it
annotates. The established text formats of chemistry — SMILES most
prominently — solve storage and interchange for machines, and SMILES is
genuinely plain text, but it is written for parsers rather than for
document authors: its syntax is a serialization of a molecular graph, not
a notation a committee minutes or a paper narrative can carry naturally.

Applying AsciiMath's answer to chemistry is not a matter of borrowing its
syntax, because chemistry's first-class concepts do not fit a mathematical
data model. AsciiChem's documentation opens with the analysis: in a
math-oriented grammar, an isotope prefix such as carbon-14 has no atom to
bind to and must masquerade as a phantom operand; a reaction with
coefficients, an arrow, and conditions is not representable as an
equation; an electron configuration or a term symbol is a foreign object;
bonds, rings, and stereochemistry have no place in a model whose
relations are sums and fractions. Five such gaps, named in the project's
own rationale, are why `^` and `_` markers over a math model cannot carry
chemistry.

AsciiChem provides the missing equivalent: an ASCII syntax for chemistry
with a semantic model underneath. Atoms, isotopes, charges, bonds,
rings, stereo descriptors, reactions with conditions, electron
configurations, and embedded mathematics are written as plain text on an
ordinary keyboard, parsed into a typed model of the chemistry itself, and
rendered from that model into MathML, HTML, LaTeX, SVG, and CML — so one
source serves the web page, the print proof, the machine-readable
chemistry file, and the diff.

## The syntax

The syntax is designed to be typed, and the examples in its documentation
read the way a chemist writes in prose. Molecular formulas carry their
subscripts after the element — `H_2O`, `H_2SO_4`, `C_6H_12O_6` — and the
parser canonicalizes the ordinary exception, `CH4`, to the canonical
`CH_4`, because hydrogen is the one element whose bare count convention
the literature preserves. Isotopes are written as prefixes, which is the
fix for the first gap: `^14C` and `^131I` bind to the atom that follows
them, with no phantom carriers. Charges are written as superscripts —
`Ca^2+`, `SO_4^2-` — normalized to the IUPAC order of magnitude before
sign, and oxidation states take the Roman parenthesized form `Fe^(III)`.

Bonds are first-class, in eight kinds. The single, double, and triple
bonds are the intuitive characters — `H-O-H`, `H_2C=CH_2`, `HC#CH` — and
the grammar extends to the quadruple bond `Re##Re`, the wedge and hash
bonds of stereochemical drawing as `C>-H` and `C-<H`, the dative bond
`NH_3~>BF_3`, and the wavy bond `A~~B` of unspecified stereochemistry.
Ring closures follow the SMILES digit convention, so cyclohexane is
written `C1-C-C-C-C-C-C1` with the ring closed at the numbered atom.
Stereo descriptors are prefixes — `(R)-CH_3`, `(E)-CH=CH` — and tetrahedral
parity can be written at the atom as `C@R`. Lewis structure needs are
served directly: `:O` writes lone pairs and `Cl.` writes a radical.

Reactions are the syntax's strongest departure from the mathematical
inheritance, and the strongest confirmation that a chemistry-native model
was required. A reaction is written with its coefficients and arrow in
plain characters — `2H_2 + O_2 -> 2H_2O` — with arrow variants for
reverse, equilibrium, and resonance (`<-`, `<=>`, `<->`), and with the
donation and removal arrows of the mhchem tradition. Conditions ride the
arrow in brackets, above and below: `N_2 + 3H_2 <=>[Fe][400°C] 2NH_3`
states the catalyst and the temperature at the position the drawing
convention places them, and structured roles extend the same brackets to
typed catalysts and solvents — `->[cat: Pd; base: Na_2CO_3][solv: THF]`.
Reaction cascades chain with further arrows, phases follow formulas as
`NaCl(aq)`, and precipitates and vapors take the state letters of the
laboratory convention. Electron configurations are written as the
literature writes them — `1s^2 2s^2 2p^6 3s^2 3p^6 4s^2 3d^10` — and term
symbols as `^3P_2`. Where a document genuinely needs mathematics inside a
chemical context, a backtick run is parsed as mathematics by Plurimath,
so an equilibrium expression such as `K_c = [P]/[R]` embeds with its own
model intact. Chemical annotations round out the surface: a molecule can
carry CML-style attributes — `@name("Water")@inchi("InChI=1/H2O/h1H2")` —
as data beside the formula.

## The semantic model

Every construction above parses into a typed tree whose node classes name
the chemistry: a formula contains atoms, molecules, and groups; an atom
carries its element, isotope, charge, lone pairs, parity, and coordinates;
a bond carries its kind; a reaction carries reactants, an arrow, products,
and conditions; and cascades, electron configurations, embedded
mathematics, and plain text are node classes of their own. The model is
the layer that the rendering targets consume, and it is also the layer
that equality operates on: two expressions with the same meaning compare
equal as values, so a test can state that `CH4` and `CH_4` are the same
molecule rather than the same string.

The visitor-based model has a practical consequence for integrators: a
new consumer of AsciiChem — a linter, an index builder, a database
loader — traverses the typed tree without re-parsing the text, and a new
renderer implements the visitor for its target format without touching
the grammar. The project describes its design as model-driven and
open to extension in exactly this direction, and the enumeration of node
classes is deliberately complete: a document that mixes prose, formulas,
reactions, configurations, and embedded mathematics parses into one tree
whose every node has a declared type, and no part of the syntax is
represented as an opaque string for later interpretation.

## Grammar as a versioned artifact

The grammar is a committed artifact with its own repository:
`grammar/asciichem.parg`, a parsing-expression grammar written in the
Parsanol grammar language, compiled to a checksummed artifact that every
implementation vendors. The discipline is the same one the Etassia
diagram engine applies, and for the same reason: when four runtimes parse
one syntax, the grammar must have exactly one definition, and "one
definition" must be enforceable by checksum rather than by coordination.
A change to the syntax is a change to the artifact, verified by digest in
every runtime's continuous integration, and the runtimes cannot drift
from one another or from the specification. The grammar repository also
serves the syntax's readers: the committed grammar is the
authoritative answer to what the syntax accepts, and the documentation
site renders its productions as human-readable syntax pages, so the
informal examples and the formal grammar cannot quietly disagree.

## The renderers

From the model, rendering follows to five targets. MathML is the primary
semantic output, and the reaction rendering shows the model at work: a
conditioned equilibrium arrow renders as the arrow mark under the
condition texts in a `munderover` construction, and stoichiometric
coefficients render as numbers — the structures a MathML consumer can
process. LaTeX output uses the chemistry macros of the mhchem tradition,
with bond kinds mapped to the corresponding macro forms, so a document
typesetting pipeline that already knows mhchem consumes AsciiChem output
without new machinery. HTML renders
with subscripts and superscripts as native elements. SVG is structural
drawing: the engine owns bond geometry and delegates atom placement to a
layout stage — the Sugiyama-layered default, or a built-in polygon and
zigzag placer — and synthesizes wedge and hash bonds from the parity the
model carries, so a depiction states its stereochemistry rather than
suggesting it. CML output writes the model as the Chemistry Markup
Language, giving the round trip into computational chemistry systems.

## Round trips and authority

Two properties govern the syntax's relationship to its readers and to
standards. The first is round-tripping: parsing a well-formed expression
and rendering it back to text reproduces the original, a property the
project states as `parse(s).to_text == s` and enforces in its corpus, so
a tool can normalize, diff, and store AsciiChem without an
interpretation step that loses data. The second is authority: where
AsciiChem's spelling conventions differ from the mhchem macros that
LaTeX chemists know, the IUPAC Green Book is the declared tiebreaker,
and the normalization rules — charge order, canonical subscripts — follow
it. The project is explicit that this makes AsciiChem a statement of
IUPAC-aligned conventions rather than a dialect of any existing macro
package.

## Interoperability with the chemistry stack

AsciiChem converts to and from the formats computational chemistry
already uses. SMILES parses and serializes both directions; V2000
molfiles parse; CML round-trips through the Chemical Markup Language
integration; and identifiers are computed natively — InChI, InChIKey, and
AuxInfo are produced by the project's own identifier engine, verified
byte-exact against the IUPAC reference implementation as a test oracle
and never shipped as a binary. The identifier engine is the Chemomer
project's Rust core, consumed through its stable interface, which is the
same engine and the same oracle discipline that the Chemomer project
publishes; the two projects share the corpus, and a structure drawn in
AsciiChem resolves to the identifier that the InChI ecosystem expects.
The linter inspects documents for
malformed or ambiguous expressions before publication, and the command
line interface exposes parsing, rendering, and conversion for use in
pipelines. The InChI connection completes the loop with the annotations
in the syntax itself: a molecule whose `@inchi` attribute states its
identifier can be checked against the computed one, mechanically.

## Metanorma integration

In the Metanorma standards toolchain, the `metanorma-plugin-asciichem`
gem wires the syntax into any flavor's documents: `[chem]` blocks and
inline `chem:[]` spans parse AsciiChem and render as MathML in the
styled output, which places chemical notation inside standards documents
without images and keeps the notation in the document's source where
review and revision reach it. The integration extends to citation: a
molecule annotated with `@cite` becomes an InChIKey-anchored bibliography
entry, so a standard that names a substance links its reference to the
identifier that databases resolve, and the reference and the formula
cannot drift apart across editions of the document.

## Four runtimes, one corpus

The implementation exists in Rust, Ruby, TypeScript, and Python, each
published under its language's own name `asciichem` — on crates.io,
RubyGems, npm, and PyPI — and each passing the shared conformance corpus
byte for byte. The corpus is the arbiter of the four: recorded inputs
with expected outputs, exercised in every runtime's continuous
integration, so a parse or a render cannot differ between languages. The
project designates the Rust implementation as authoritative on its site
while maintaining the others as first-class runtimes, and the corpus is
what makes that distinction a matter of naming rather than of behavior.

## Conformance is a level, not a claim

The project states an implementation's conformance as a **level** rather
than a description, and the levels are cumulative: L0 notation (the text
parses and canonicalizes, with a clean rejection and acceptance defined
by the PARG contract), L1 semantics (the parse is a string-to-model
mapping, including the perception pass that derives implicit hydrogens
and aromatic rings and must report the same values everywhere), L2 render
(MathML byte-identical against the corpus goldens, canonical text, the
wire form, and SVG against committed snapshots), L3 stereo (tetrahedral
parity and directional bonds surviving every round trip), and L4 identity
(InChI and InChIKey through the chemomer engine, identifier
cross-validation, and citation-grade resolution). Every claim is gated by
the shared corpus in that implementation's own CI, and a claim without
the green corpus run behind it does not ship.

The corpus is data and is never edited to make an implementation pass:
the parse/reject fixtures must behave identically under the PARG
artifact, the model is checked against the canonical wire form and
validated against the asciichem-model v1 JSON Schemas, and the MathML
goldens compare as exact strings. That is what makes the claim
reproducible — anyone can run the same fixtures.

## Availability

AsciiChem is developed in the open under the asciichem organization, and
the packages are published under the BSD 2-Clause license. The Ruby gem
installs as `gem install asciichem` (version 1.2.20.1, requiring Ruby 3.3
or later), the Rust crate as `cargo add asciichem`, and the TypeScript
and Python packages as `npm install asciichem` and `pip install
asciichem`. The syntax documentation, with worked examples for every
construction described above, is published on this site; the grammar
artifact, the conformance corpus, and the four implementations are in
the organization's repositories. A chemical formula written in AsciiChem
today is plain text — committable, diffable, reviewable — and renders
wherever its document goes.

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

The [getting-started guide](/guides/getting-started/) has the same
steps for TypeScript, Python, and Rust, and the [syntax pages](/syntax/)
carry a worked example for every construct above.
