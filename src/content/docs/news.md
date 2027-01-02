---
title: News
description: AsciiChem project news, release notes, and design deep-dives.
---

Project news, release announcements, and design deep-dives from the
AsciiChem team.

## 2027-01-02 — Benchmark harness v2, cached Rust parser analysis, Ruby 4.1 CI

Released as gem **1.2.20.28**, npm **1.2.30**, PyPI **1.2.20.11** and
crates.io **1.2.34**:

- **Shared benchmark contract** — `asciichem-tests` now carries
  `benchmarks/workload.json` (ten inputs with their canonical
  `expectedText`) plus the `asciichem-benchmark/v1` result schema, and
  every runtime vendors the same file byte-for-byte with a CI `cmp`
  check against the pinned contract commit.
- **Benchmark harness v2** — each runtime's benchmark warms up and
  enforces the canonical text correctness gate, takes five timed
  samples per input within a 2 s total budget, reports per-input
  medians and standard deviations, and uploads a machine-readable JSON
  artifact. The Rust harness now checks every `Result` against the
  expected text instead of discarding it.
- **Cached parser analysis in Rust** — `parse` computes `ParserAnalysis`
  once per process instead of per call, checks length and nesting depth
  in a single pass, and routes `parse()` and MathML rendering through a
  persistent deep-stack worker rather than spawning a fresh 64 MiB
  thread per call.
- **Ruby 4.1 as the default CI interpreter** — hard-coded Ruby 3.4
  jobs across the Ruby repositories moved to Ruby 4.1, keeping 3.3,
  3.4, 4.0 and 4.1 in the test matrices; grammar and model CI fixes
  cover bundler 4 (`bundle config set --local path`) and refresh the
  model lockfile to parsanol 1.8.46.

The [Performance guide](/guides/performance/) reports the new
clean-runner measurements from the v2 harness.

## 2027-01-02 — Python module entry point; InChI input and expanded MCP server

Released as PyPI **1.2.20.10** and crates.io **1.2.33**:

- **Python CLI as a module** — `python -m asciichem` now runs the CLI
  (`python -m asciichem convert -i "H_2O" -t text`), with the same exit
  codes and error output as the `asciichem` console script.
- **InChI input grammar** — `--from inchi` decodes standard InChI strings
  through the native chemomer reverse layer into the semantic model, so
  every output format works; malformed InChI strings exit 1 with
  `Parse error: invalid InChI: ...`. The MCP server accepts `inchi` too.
- **Expanded offline MCP server** — the `asciichem mcp` stdio server now
  covers the single-document CLI grammars (`asciichem`, `smiles`,
  `reaction-smiles`, `smarts`, `molfile` text, `cif`, `jcamp`/`jdx`,
  `mhchem`, `helm`, `inchi`) and the full render format table (`mathml`,
  `text`, `html`, `latex`, `svg`, `structural-svg`, `model-json`, `cml`,
  `smiles`, `reaction-smiles`, `cif`, `sdf`, `xyz`, `molfile`, `omml`,
  `jats`, `helm`). New `balance`, `mass` and `oxidation` tools return the
  CLI's JSON payloads. Multi-record SDF/XYZ input remains CLI-only.

See [Troubleshooting](/guides/troubleshooting/),
[Automation and CI](/guides/automation/) and the
[MCP server guide](/guides/mcp/).

## 2027-01-01 — Biologics follow-ups: one-letter peptides, HELM modifications/caps/reversed, sequence identity

The polymers-and-biologics follow-ups (#373–#375) are implemented across
all four runtimes and released as gem 1.2.20.26, npm 1.2.28, PyPI
1.2.20.9 and crates.io 1.2.32 (corpus v0.38.0):

- One-letter peptide residue shorthand: `A-G-S` parses to the canonical
  three-letter residues (the 20 standard codes plus `U`/`O` for Sec/Pyl);
  `D`/`L` are prefix modifiers only before a three-letter residue or
  another modifier (`D-Ala` is D-Ala, `D-A-G` is Asp-Ala-Gly).
- HELM exchange edge: modifications, N/C terminal caps, and reversed
  directions in both reader and writer (`[dX]`, `[Ac-Ala]`,
  `[Ala-NH2]`, `[N=...]`/`[C=...]`, `d(C(m6A))P`, `R(U(m))P`); reversed
  directions write in chemical order. Ingest rejects whitespace in base
  modifications and cap-only polymers; polymer expansion rejects
  annotated atoms rather than dropping them.
- Biologic identity: `sequence-sha256` over the canonical AsciiChem Text
  form plus `helm` for peptides and nucleic acids (offline, no engine);
  `identity --expand` expands peptide, nucleic-acid, and fixed-`n`
  polymer nodes (atom cap 256) to a discrete molecule and derives
  InChI/InChIKey through the configured engine.

Migration-free: the canonical text and wire forms keep three-letter
residue codes; one-letter input is normalized on parse. The site's live
renderer rides npm 1.2.29. crates.io 1.2.32 supersedes 1.2.31, whose
GitHub Release could not receive its integrity assets because immutable
releases reject post-publish uploads; 1.2.32 opens the release as a
draft so the crate, SBOM and provenance attach before publishing.

Follow-up hardening on the same day: gem 1.2.20.27 and npm 1.2.29 fix
the CodeQL polynomial-ReDoS warnings in the Ruby SMILES sanity validator
and the TypeScript structural-SVG helper, and the TypeScript
prototype-polluting-assignment warning in the quantities tally. The
TypeScript tests add fast-check property-based parser invariants and the
Python tests add an Atheris fuzz harness with deterministic parser
invariant tests.

## 2026-12-30 — Cross-runtime edge parity; OpenSSF Scorecard hardening; SLSA provenance release assets

Larger differential-fuzz runs (500 mutants each, seeds 1–4) found a
family of disagreements between the four runtimes at the edges of the
beyond-formula keyword records and reaction conditions. All four were
aligned on the reference semantics and pinned by shared corpus
fixtures (asciichem-tests#63, #65):

- Reaction conditions: a matched-but-empty trailing bracket is absent
  (`A <=>[k][] B` → `A <=>[k] B`); below-only conditions keep the empty
  above bracket.
- Crystal/spectrum parameter strings: pairs are trimmed and split at the
  first `=`, keys trimmed and empty keys skipped; `k=` keeps the empty
  value, a pair without `=` has none; names/types and whitespace-only
  bodies trim (`crystal[ NaCl ]` → `crystal[NaCl]`).
- `calc(method/basis)` splits at the first `/` and keeps empty sides
  (`calc(/)`, `calc(b3lyp/)`, `calc(/6-31g)`, `calc(a/b/c)`).
- `mechanism`: trailing empty clauses drop, an empty `flow:` payload is
  an empty flow list, empty spectators drop, an empty label is kept.
- Bare keyword records (`crystal`, `spectrum`, `calc`, `zmatrix`,
  `mechanism`) are the empty record everywhere (the Rust core
  previously rejected bare `crystal`).

Fixed in the reference gem (#338) and in TypeScript (#110), Python
(#123) and Rust (#135); released as gem 1.2.20.25, npm 1.2.26, PyPI
1.2.20.8 and crates.io 1.2.29.

Supply-chain hardening across the repositories: least-privilege
workflow token permissions (read-only at the top level, write scopes on
the jobs that publish), SHA-pinned GitHub Actions (except
`ruby/setup-ruby@v1`), Dependabot configurations, CodeQL SAST
workflows, and scorecard workflows that publish on every push to main
— Ruby #337, TypeScript #109, Python #122, Rust #134, plus Scorecard,
CodeQL, Dependabot and `SECURITY.md` for asciichem-tests (#62),
asciichem-model (#27), asciichem-grammar (#18) and the spec site
(#190).

Every release now also attaches its SLSA build-provenance statement as
a `<artifact>.intoto.jsonl` release asset (Ruby #341, Python #126,
TypeScript #113, Rust #138).

## 2026-12-30 — Cross-runtime differential fuzz green: below-only conditions and bond-node text fixed; release integrity on every release

The cross-runtime differential fuzz harness
(`asciichem-tests/scripts/differential_fuzz.rb`, asciichem-tests#61) runs
seeded mutations through all four released implementations and requires
them to agree on accept/reject and on the canonical Text output. Its
first runs found a canonical-text split for a reaction with only a
below-arrow condition: `A <=>[][only-below] B` lost the empty above
bracket (rendering `<=>[only-below]`, which re-parses as *above*) in
Python and Rust, while Ruby rendered the empty bracket as a literal
`[[]]` that does not re-parse. Fixed in asciichem-ruby 1.2.20.24
(#334), asciichem-py 1.2.20.6 (#116) and asciichem-rs 1.2.27 (#128);
TypeScript already emitted `<=>[][only-below]`.

A second split: Python and Rust dropped `Bond` nodes that did not sit
immediately before an atom in the same node list. `A - C` (the spaced
bond parses as separate molecules holding a lone bond) rendered as
`A  C`, `A -` as `A `, and `A(-C)B` as `A(C)B`; Ruby and TypeScript
render every bond node in place. Fixed in asciichem-py 1.2.20.7 (#119)
and asciichem-rs 1.2.28 (#131). With both fixes the differential fuzz
run on the seed that first failed (12345, 200 mutants) passes: 54
accepted, 146 rejected, 0 disagreements.

The releases — gem 1.2.20.24, npm 1.2.25, PyPI 1.2.20.7, crates.io
1.2.28 — carry the supply-chain and release-integrity work shipped
across the repositories this week:

- **Release integrity** — every release workflow now attaches a
  CycloneDX SBOM and an SLSA build-provenance attestation of the
  published artifact to its GitHub Release (`gh attestation verify
  <artifact> --repo asciichem/<repo>`), alongside the registry's own
  provenance (npm, PyPI).
- **Supply-chain posture** — OpenSSF Scorecard workflows, `SECURITY.md`
  and scheduled dependency-vulnerability audits (bundler-audit, `npm
  audit`, pip-audit, cargo audit) in the Ruby, TypeScript, Python and
  Rust repositories.
- **Typed Python** — the Python package ships `py.typed` (PEP 561) and
  CI type-checks it with mypy.
- **Fuzzing** — the cross-runtime differential fuzz workflow
  (asciichem-tests) plus nightly mutation fuzz in Ruby and cargo-fuzz
  targets in Rust.
- **Platform smoke** — macOS and Windows CI smoke legs alongside the
  Linux matrix.

## 2026-12-29 — Performance: clean-runner benchmark workflows and the cross-runtime numbers

Every implementation now carries a `Benchmark` workflow
(`workflow_dispatch` + weekly; asciichem-ruby#325, asciichem-ts#103,
asciichem-py#109, asciichem-rs#120) that runs the ten-input shared
workload on a clean GitHub Actions runner — parse and canonical text
round-trip over a fixed time budget — and prints the table into the job
summary. The first clean-runner runs (2026-12-29, `ubuntu-latest`)
measured Rust 77 µs, TypeScript 170 µs, Python 223 µs and Ruby 515 µs
per parse input. See [Performance](/guides/performance/) for the full
table, the reproduce commands and the caveats.

## 2026-12-28 — Ractor parsing scales: parsanol releases the GVL

parsanol 1.8.23.0 shipped the GVL release around the native PARG parse
(parsanol-ruby#773, engine parsanol-rs#1083), closing the last
throughput limit on worker Ractors: asciichem-ruby's Ractor benchmark
now measures **2 Ractors 2.35×, 4 Ractors 1.86×** over the main Ractor
on a clean 4-core runner (Ruby 4.1.0, parsanol 1.8.26.1, 200 parses;
before the release the workers serialized at 0.99×). The benchmark also
runs from CI now — a `Ractor benchmark` workflow (`workflow_dispatch`
or weekly) prints the table into the job summary. The same parsanol
train also closes the ruby-head FFI gap (parsanol-ruby#775): the FFI
tier now mirrors `_register_grammar`. See [Supported
Rubies](/guides/supported-rubies/#ractors-on-41).

## 2026-12-27 — Runtime hardening: Node/Python/Rust coverage, published-artifact smoke, nightly readiness

The non-Ruby implementations now run the same CI line the Ruby gems got
the day before (asciichem-ts#97, asciichem-py#101, asciichem-rs#114):

- **Version coverage** — the TypeScript suite on Node 20, 22, 24 and 26
  (24 "Krypton" and 26 "Lithium" are the current LTS lines); the Python
  suite on 3.10–3.15 (its whole declared range) plus a `3.16-dev`
  canary; the Rust suite on stable plus a `nightly` canary (fmt and
  clippy stay stable-only).
- **Published-artifact smoke** — the *released* package from npm, PyPI
  or crates.io, installed in a clean scratch project on every supported
  version and driven through the user path (CLI and library): a
  dependency that admits a version and fails at load turns red the day
  it ships.
- **Nightly readiness** — a scheduled fresh install of the released
  package on the newest version lines and the canaries.

Declared ranges (`engines.node`, `requires-python`, the Rust toolchain)
are unchanged. See [Supported runtimes](/guides/supported-runtimes/).

## 2026-12-26 — CI hardened: ruby-head canary, published-gem smoke, nightly readiness

Every Ruby repository in the ecosystem now runs the same checks
(asciichem-ruby 1.2.20.20; chemomer-ruby, elkrb, metanorma-plugin-asciichem,
amath, latexmath and umath carry the canary leg):

- **`ruby-head` canary leg** — informational (`continue-on-error`), so
  the next Ruby's breakages surface before a release. On its first run
  it caught a real one: precompiled extensions target the released ABI,
  and on the development build parsanol's platform-gem extension does
  not load, so the gem falls into its FFI tier, which lacks
  `Native._register_grammar` (filed as parsanol/parsanol-ruby#775). The
  canary now builds the native gems from source, and the full asciichem
  suite passes on `ruby-head` (`ruby 4.1.0dev`).
- **Published-gem smoke** — the *released* gem and its released
  dependencies, installed from RubyGems in a clean `GEM_HOME` on every
  supported Ruby and driven through the user path (library, CLI, native
  InChI engine, a worker Ractor). A dependency that admits a Ruby and
  fails at load turns red the day it ships — lutaml 0.12.47's 4.1
  bundle and parsanol 1.8.21.3 did exactly that during the 4.1 wave.
- **Nightly readiness** — a scheduled fresh dependency resolution and
  smoke on 4.1 and `ruby-head`.
- **Ractor scaling benchmark** — `benchmarks/ractor_benchmark.rb`
  (main Ractor vs 2/4/8 workers). The workers are correct, but there is
  no throughput gain yet: the native PARG parse holds the GVL, so the
  workers serialize (parsanol/parsanol-ruby#773) — fixed in parsanol
  1.8.23, see the 2026-12-28 entry.

Two install-time findings from the wave are recorded on the
[Supported Rubies](/guides/supported-rubies/) page: `gem install
--force` bypasses `required_ruby_version` (on 4.1 it installed prism
2.3.0's platform gem, whose cap is `< 4.1.dev`, and the installed CLI
then failed to resolve), and the lutaml-model executable clash that
once required `--force` is gone (loc_marc 0.2.4 no longer depends on
lutaml-model).

## 2026-12-26 — Ruby 4.1: every Ruby gem released with 4.1 support

Ruby 4.1.0 landed on 2026-12-25. Every Ruby gem in the ecosystem was
verified on 4.1.0, given its CI leg, and patched the same day:

- **asciichem-ruby 1.2.20.18** — the full suite passes on 4.1.0
  (4410 examples, 0 failures) with parsanol 1.8.21.6's 4.1 MRI bundle,
  and the `4.1` CI leg is required. (1.2.20.17 first ran the leg
  informational while upstream native builds were pending: parsanol
  shipped its 4.1 bundle in 1.8.21.6; lutaml's linux 4.1 bundle works,
  its darwin one is still pending — lutaml#1945.)
- **chemomer-ruby 1.1.18.4** — green on 4.1.0 (ubuntu and macOS); the
  platform gems carry the engine cdylib through FFI, so there is no
  Ruby-ABI coupling and the `4.1` leg is required.
- **elkrb 2.0.4 / 2.0.5** — `4.1` joins the `rake` and `golden` test
  matrices (the 4.1 + windows-latest combination is excluded —
  ruby-builder ships no 4.1 for Windows yet); the ubuntu 4.1 leg is
  required and green on 4.1.0 final, and the macOS one became required
  in **2.0.5** (2026-12-27) after lutaml 0.12.48's darwin 4.1 bundle
  loaded on 4.1.0 final (lutaml#1945). 2.0.5 also raises the lutaml
  floor to `~> 0.12.48`, refreshes the benchmark evidence, and floats
  `ruby/setup-ruby` at `v1` everywhere (v1.350.0 lists 4.1.0).
- **metanorma-plugin-asciichem 0.1.12** — the CI matrix had stopped at
  3.4; `4.0` and `4.1` join as informational legs and both pass on
  4.1.0 final. The 3.3 leg is green again with **metanorma 3.6.16**,
  which carries the `Ractor.main?` fix (metanorma/metanorma#2032 —
  3.6.15 called the Ruby 3.4+ predicate at load); the suite supplies
  the predicate on 3.3 until the metanorma floor reaches 3.6.16.
- **The Plurimath family** — amath 0.2.19, latexmath 1.0.14 and umath
  0.2.15 ship 4.1 platform gems (12 platforms each), cross-built on the
  rake-compiler-dock 1.13.0.rc2 base with the rb-sys image recipe while
  the stable 4.1.0-final image is pending (rake-compiler-dock#222).

## 2026-12-25 — The layout surfaces run in worker Ractors: elkrb 2.0.3, asciichem-ruby 1.2.20.15

The last main-Ractor-only surfaces are gone. [elkrb 2.0.3](https://github.com/claricle/elkrb/releases/tag/v2.0.3)
ships the shareable class-level layout registry and option constants
(claricle/elkrb#119) and the lutaml 0.12 drift fix (#122), so
`to_structural_svg`, the laid molfile writer and the InChI identity
pipe run in a worker. Turning the gem's capability-gated examples on
exposed one more unshareable table on our side: the structural SVG's
bond strategy Procs (a shallow `.freeze` leaves them unshareable) —
**asciichem-ruby 1.2.20.15** makes that table global content through
`Global.freeze` and updates the README, ARCHITECTURE and this site.
**1.2.20.16** then moves the gem's `elkrb` floor to `~> 2.0.3`: the
three surfaces are Ractor-safe on every elkrb in range, so the
spec's capability gate is gone and its examples run unconditionally.

## 2026-12-25 — The Ractor deep audit: every surface probed, `warm_for_ractors!`

A worker-Ractor probe over every public surface of asciichem-ruby (Ruby
3.3 and 4.0), a static scan for class-level state, and a shareability
sweep of every constant; chemomer-ruby audited the same way (clean).

- **asciichem-ruby 1.2.20.14** (with 1.2.20.13) — `AsciiChem.warm_for_ractors!`
  is the documented warm-up: it publishes the first-use global content
  (the PARG grammar handle, the CML schema registration, the linter and
  wire registries, the chemomer bindings when an engine resolves), then
  resolves every lazily loaded constant — the gem's tree and lutaml's /
  yeptris's (Ruby 3.3 forbids autoload in a worker). Workers now also
  run CML, resolver and citation over a recorded transport or the
  cache, and the RInChI text edges. Fixed along the way: the resolver
  adapter's DSL configuration was unshareable; `Rinchi::NativeEngine`
  lacked the `identity` the `Rinchi.identity_for` contract drives; the
  embedded-math graft lost its explicit namespace under moxml 0.6.65+
  (restated on the assembled tree); a live lookup from a worker on Ruby
  3.3 now explains itself instead of raising the stdlib's Timeout
  isolation error. Still main-Ractor-only: the elkrb-backed layout
  surfaces (claricle/elkrb#119, fix offered) — their spec examples are
  gated on a capability probe and switch on when elkrb ships it.
- **chemomer-ruby** — its Ractor spec now covers AuxInfo, the SMILES
  identity, the RInChI lines and the decode table in workers.

## 2026-12-23 — The Ractor boundary as a Context architecture

| | engine | RubyGems | npm | PyPI |
|---|---|---|---|---|
| **asciichem** | [1.2.25](https://crates.io/crates/asciichem) | [1.2.20.18](https://rubygems.org/gems/asciichem) | `1.2.23` | [1.2.20.4](https://pypi.org/project/asciichem/) |
| **metanorma-plugin-asciichem** | — | [0.1.12](https://rubygems.org/gems/metanorma-plugin-asciichem) | — | — |

- **asciichem-ruby 1.2.20.12** — raises the `lutaml` floor to 0.12.39 (the
  float-serialization fix, lutaml#1811) and archives the dead pre-PARG
  `grammar_rules.rb`. Together with 1.2.20.11:
- **asciichem-ruby 1.2.20.11** — the Ractor boundary is now stated as an
  architecture instead of a helper. `AsciiChem::Global` holds the global
  read-only content every Ractor may read: the deep-frozen tables (bond
  kinds, elements, valences, citation profiles, registries), plus the few
  values published explicitly from the main Ractor — the native grammar
  handle, the chemomer FFI binding modules, the resolver / identifier /
  linter registries. `AsciiChem::Context` holds everything else per-Ractor
  and never shares it: the grammar and transform instances, the layout
  backend (`Layout.backend =` configures the current Ractor only), the
  resolver cache. A worker write to `Global` raises. The release also
  replaces the `json` gem with `Yeptris::JSON`, runs RuboCop in CI against
  a baseline, adds Ruby 4.0 to the test matrix, and backfills the changelog.
- **chemomer-ruby 1.1.18.2** — the same architecture for the FFI bindings:
  `Chemomer::Global` publishes the binding modules, a worker reads them and
  cannot publish; the gem's CI now gates the v0.3.77 oracle corpus
  (116,892 fixtures) and Ruby 4.0.
- **chemomer** — the engine README states the v0.3.77 corpus pin; the
  chemomer-py and chemomer-ts CI jobs bump `CORPUS_REF` to v0.3.77; the
  chemomer site adds a Quick start with one snippet per binding.
- **Site** — stale claims corrected across the syntax and reference pages,
  including the aromatic bond and hydrate notation; dependency floors
  raised.

## 2026-12-22 — Precompiled artifacts everywhere, Ractor support, and the single plurimath crate

Every Ruby gem and Python wheel in the ecosystem now installs
precompiled — no Rust toolchain needed — and the Ruby implementation
runs in worker Ractors.

| | engine | RubyGems | npm | PyPI |
|---|---|---|---|---|
| **asciichem** | [1.2.25](https://crates.io/crates/asciichem) | [1.2.20.10](https://rubygems.org/gems/asciichem) | `1.2.23` | [1.2.20.4](https://pypi.org/project/asciichem/) |
| **metanorma-plugin-asciichem** | — | [0.1.11](https://rubygems.org/gems/metanorma-plugin-asciichem) | — | — |

- **asciichem-ruby 1.2.20.10** — Ractor support: after one warm-up
  `AsciiChem.parse` on the main Ractor, a worker Ractor parses and
  renders on its own (text formats, SMILES, molfile, the linter,
  embedded math, the wire form); `to_cml` and `to_structural_svg`
  stay on the main Ractor for now. See [Ractor
  support](/implement/ruby/).
- **asciichem-rs 1.2.25** — the optional `math` feature rides the
  consolidated `plurimath` crate 0.1.2 (the five-crate workspace was
  folded into one crate).
- **chemomer-py 1.1.18.2** — the 14-wheel matrix: manylinux2014
  x86_64/i686/aarch64/armv7l/ppc64le/s390x, musllinux_1_2
  x86_64/i686/aarch64/armv7l, macOS universal2, and Windows
  win32/amd64/arm64, plus the sdist. **chemomer-ruby 1.1.18.1** ships
  precompiled platform gems bundling the engine cdylib.
- **The Plurimath family** — amath 0.2.16, umath 0.2.13, latexmath
  1.0.12, mml 2.4.16, plurimath 0.12.24: precompiled platform gems
  and Ractor-safety across the family; parsanol 1.8.20.7 is out.

## 2026-12-18 — Floors at the tip, and the citation layer rides Relaton 3.1

Every runtime's dependency floors are now raised to the tip of the net,
and the Ruby gem's citation layer migrated from `relaton-bib` to the
consolidated `relaton` 3.1 gem (`Relaton::Bib` only — the 1.x
compatibility seam is gone).

| | engine | RubyGems | npm | PyPI |
|---|---|---|---|---|
| **asciichem** | [1.2.24](https://crates.io/crates/asciichem) | [1.2.20.6](https://rubygems.org/gems/asciichem) | `1.2.22` | [1.2.20.3](https://pypi.org/project/asciichem/) |
| **metanorma-plugin-asciichem** | — | [0.1.11](https://rubygems.org/gems/metanorma-plugin-asciichem) | — | — |

- **asciichem-ruby 1.2.20.6** — chemicalml 0.4.4, elkrb 2.0.2, lutaml
  0.12.15, mml 2.4.12, moxml 0.6.57, parsanol 1.8.14, relaton 3.1.57,
  plurimath 0.12.17, thor 1.5.0; `json_schemer` moved to the Gemfile.
- **asciichem-py 1.2.20.3** — parsanol 1.8.14.0, leptris 1.10.2.0; the
  optional `asciichem[math]` extra is live on PyPI.
- **asciichem-ts 1.2.22** — leptris ^0.1.110, parsanol ^1.8.140.
- **asciichem-rs 1.2.24** — leptris 1.10.0, parsanol 1.8.14, serde
  1.0.230, serde_json 1.0.157, clap 4.6.10, ureq 2.12.1, sha2 0.10.9,
  plurimath-facade 0.1.1, criterion 0.5.1, rayon 1.12.0.
- **metanorma-plugin-asciichem 0.1.11** — asciichem ~> 1.2 (≥ 1.2.20.6),
  moxml ~> 0.6.57.

The shared contract repos' Gemfiles were raised as well (json_schemer
2.5.0, lutaml-model 0.8.219), and the site rides asciichem ^1.2.22 and
`@plurimath/plurimath` ^1.0.2.

## 2026-12-17 — Embedded math renders through the Plurimath family in every runtime

Embedded math (`` `K_c = 1` ``) now renders byte-identically with the
reference in **all four runtimes**. The Plurimath-family bindings are
the optional engine: the npm `@plurimath/plurimath` package in
TypeScript, and now the PyPI `plurimath` facade (`pip install
'asciichem[math]'`) in Python and the `plurimath-facade` crate
(`--features math`) in Rust — the same two-posture shape as the InChI
engines.

The corpus's `referenceRender` rows — goldens whose output embeds the
reference's math engine — go live in each implementation's
`plurimath-posture` CI job, and the skip has lifted everywhere. See
[Conformance levels](/guides/conformance-levels/).

## 2026-11-13 — Everything is 1.0.0: the engines anchor the version scheme

Both ecosystem engines are now **1.0.0**, and every runtime package
renumbered onto them under the shared scheme
`{engine-semver}.{runtime-increment}` (the increment resets at a new
engine major; npm flattens to `{major}.{minor}.{increment}`):

| | engine ([crates.io](https://crates.io/crates/asciichem)) | RubyGems | npm | PyPI |
|---|---|---|---|---|
| **asciichem** | 1.0.0 | [1.0.0.0](https://rubygems.org/gems/asciichem) | `1.0.0` | [1.0.0.0](https://pypi.org/project/asciichem/) |
| **chemomer** (InChI) | [1.0.0](https://crates.io/crates/chemomer) | [1.0.0.0](https://rubygems.org/gems/chemomer) | `1.0.0` | [1.0.0.0](https://pypi.org/project/chemomer/) |

The gem's 0.31.x line and the packages' 0.1.x lines were the
pre-scheme lines; every future release derives from the engine semver.
Alongside the renumbering:

- **The grammar SSOT is [asciichem-grammar](https://github.com/asciichem/asciichem-grammar)**
  (renamed from asciichem-parg) — the committed PARG text contract and
  the checksummed artifact (`grammar-v0.4.0`, sha256 `b5c1f528…`)
  every engine and runtime vendors and verifies.
- **Every CLI family case gates in every runtime** (22/22 across
  Rust, Ruby, TypeScript, and Python); Python gained its CLI, CML
  layer, and html/latex formatters; TypeScript gained its command set,
  CML, html/latex formatters, and an optional wasm InChI engine over
  `chemomer`.
- **The chemomer bindings are oracle-gated**: each of the three
  transports (FFI, wasm, PyO3) byte-compares the full inchi-tests
  identity corpus (5,598 cases, v0.3.41) in its own CI.

## 2026-11-12 — Rust is the authoritative implementation; one parse engine everywhere

The architecture directive landed across the ecosystem, in one slice:

- **asciichem-rs is the authoritative AsciiChem implementation.** The
  Rust crate completed the surface: L3 stereo
  ([asciichem-rs#17](https://github.com/asciichem/asciichem-rs/pull/17)),
  molfile interchange
  ([#19](https://github.com/asciichem/asciichem-rs/pull/19)),
  InChI identity derived in-process through
  [chemomer](https://github.com/chemomer/chemomer) — no FFI seam —
  with the recorded oracle identity family gated byte-exact
  ([#18](https://github.com/asciichem/asciichem-rs/pull/18)), the
  thirteen-check linter
  ([#20](https://github.com/asciichem/asciichem-rs/pull/20)), the
  resolver (PubChem default; OPSIN; Common Chemistry via the
  `X-API-KEY` direct-api contract, `COMMON_CHEMISTRY_API_KEY` or
  `~/.config/cas-common-chemistry-api.key`, TTL cache, provenance,
  `sources:` limiting, per-source failure isolation, on `ureq`,
  [#21](https://github.com/asciichem/asciichem-rs/pull/21)), citation
  bibitems and the CML round-trip built on the leptris XML engine
  ([#22](https://github.com/asciichem/asciichem-rs/pull/22),
  [#23](https://github.com/asciichem/asciichem-rs/pull/23)), and the
  `asciichem` CLI binary
  ([#25](https://github.com/asciichem/asciichem-rs/pull/25)).
- **One parse engine everywhere.** Every runtime parses through the
  parsanol family over one checksummed PARG artifact (grammar v0.4.0,
  sha256 `b5c1f528…`): Rust embeds it (parsanol-rs); Ruby runs the
  PARG artifact engine (0.31.16 — the parslet parser and transform,
  the engine selector, the `--engine` flag, and the parslet gem
  dependency are deleted,
  [asciichem-ruby#161](https://github.com/asciichem/asciichem-ruby/pull/161));
  TypeScript parses on the parsanol wasm build (0.1.4 — peggy
  deleted, [asciichem-ts#27](https://github.com/asciichem/asciichem-ts/pull/27));
  Python through parsanol-python (0.1.2 — rd deleted,
  [asciichem-py#20](https://github.com/asciichem/asciichem-py/pull/20)).

The convergence ports that remain are tracked openly — resolver,
citation, and linter for TypeScript
([ts#26](https://github.com/asciichem/asciichem-ts/issues/26)) and
Python ([py#19](https://github.com/asciichem/asciichem-py/issues/19)).
On performance, honestly: peggy was faster per-parse than parsanol's
portable engine; the directive is unification over speed, the
shared-workload numbers live in the gem's
[`benchmarks/RESULTS.md`](https://github.com/asciichem/asciichem-ruby/blob/main/benchmarks/RESULTS.md)
(the rs bench is `benches/parse.rs`), and the named follow-up is the
parsanol-eval optimization. See
[Implementations](/implement/) and the
[conformance levels](/guides/conformance-levels/).

## 2026-11-11 — Every resolver source is on by default

All shipped resolver sources — PubChem, OPSIN, and CAS Common
Chemistry — now resolve **by default** (asciichem 0.31.12;
metanorma-plugin-asciichem 0.1.8 carries the `asciichem-sources`
attribute and the `asciichem >= 0.31.12` floor). Common Chemistry's
data is
CC BY-NC 4.0; the judge call is the maintainer's (2026-11-11), and
the obligation rides automatically: every record and every emitted
bibitem carries the required attribution as a `type="provenance"`
note. Documents that must stay NC-free limit what `@cite` may
resolve against with the `:asciichem-sources:` document attribute
(exclusions warn and emit no bibitem); Ruby callers limit the set
with `Resolver.resolve(sources:)`. See
[citing substances](/guides/citing-substances/).

## 2026-11-03 — The playground speaks the database world: SMILES and molfile input

The playground's live renderer now takes three input grammars side by
side — AsciiChem, SMILES, and molfile — all parsing to the one
semantic model in your browser via
[asciichem-ts](https://github.com/asciichem/asciichem-ts). Paste a
database SMILES and get the model, the diagram, and the wire JSON; a
molfile's coordinates drive the diagram directly. The SMILES subset
is honest about its edges: chirality and E/Z raise the corpus-defined
error rather than a wrong structure. Alongside this, the citation
guide grew the full bibitem story — field-by-field anatomy,
InChIKey-anchored cross-referencing, reproducible builds from the
resolver cache, and the CC BY-NC opt-in obligations for CAS Common
Chemistry. See the [playground](/playground/) and
[citing substances](/guides/citing-substances/).

## 2026-10-24 — Native InChI: the engine is complete

The native InChI program is done: the Rust engine
(now [chemomer](https://github.com/chemomer/chemomer), then inchi-rs)
derives the full
standard identifier natively — canonical numbering, mobile-H groups,
tetrahedral and double-bond stereo, and the InChIKey, with a
dependency-free SHA-256 — gated 1559/1559 against the recorded
oracle corpus. It ships as a library, a C ABI (cdylib), and
feature-gated Python/WASM/Node bindings, and the Ruby gem drives it
through `AsciiChem::Inchi::NativeEngine`. The sixty-four remaining
corpus disagreements are triaged with dated, decoded reasons. See
the [conformance matrix](/guides/conformance-levels/).

## 2026-07-21 — AsciiChem v0.18: Strict body validation — TODO.complete FINISHED

v0.18.0 completes the final item in TODO.complete (all 17 phases
done). MechanismBuilder, SpectrumBuilder, and CalculationBuilder
now validate body lines at parse time — malformed entries missing
the `:` separator raise `ParseError` with line number and content,
instead of being silently dropped.

This wraps up the architectural improvement arc that started with
chemicalml 0.3.0 adoption and native CML wire migration. Every
TODO.complete workstream is now done.

## 2026-07-21 — AsciiChem v0.15-v0.17: parser errors, Crystal SVG, Point3

Three releases finishing the TODO.complete workstream (16 of 17
phases done; Phase 16 strict-grammar deferred as poor ROI):

### v0.17.0 — Atom::Point3 value object

`Atom::Point3` (Struct with x/y/z, to_a, magnitude). New
`Atom#cartesian` and `Atom#fractional` accessors bundle the flat
coordinate fields. Backwards compatible — flat accessors remain.

### v0.16.0 — Crystal 2D SVG projection

`Node#to_structural_svg` shortcut exposes the StructuralSvg
formatter. For Crystal nodes, projects fractional coordinates onto
the ab-plane with a unit cell outline and atoms placed at their
projected positions.

### v0.15.0 — Parser line/col error positions

Parser error messages now report `line N, col M` for multi-line
inputs instead of the global `char N` offset. The caret pointer
is positioned on the relevant line.

## 2026-07-21 — AsciiChem v0.12-v0.14: Convenience methods, perf, CLI JSON

Three releases continuing the architecture-quality push:

### v0.14.0 — CLI JSON lint output

`asciichem lint -f json` now emits diagnostics as a JSON array for
tooling integration (CI, editors, downstream scripts). Each entry
has `severity`, `message`, and `node` fields.

### v0.13.0 — PeriodicTable atomic masses + formula weight

`PeriodicTable.atomic_mass(symbol)` exposes IUPAC 2021 standard
atomic weights for ~50 common elements. `Molecule#formula_weight`
uses it to compute molecular weight directly — `parse("C_6H_12O_6")
.nodes.first.formula_weight` returns `180.156`.

### v0.12.0 — Hill formula, linter sorting, parser perf

- `Molecule#hill_formula` — Hill-system canonical formula (C first,
  H second, others alphabetical)
- `Linter.run` sorts by severity then deduplicates
- `Parser` caches Grammar/Transform instances (~15% throughput gain)

## 2026-07-21 — AsciiChem v0.11: Native CML wire complete

v0.11.0 completes the native-wire migration arc for every
beyond-formulas construct. ZMatrix, Calculation, Mechanism, and
reaction conditions now join Crystal (v0.9) and Spectrum (v0.10)
in using native CML wire representations.

| Construct | v0.10 wire | v0.11 wire |
|---|---|---|
| ZMatrix | `<aci:zmatrix>` text | `<zMatrix>` inside `<molecule>` |
| Calculation | `<aci:calculation>` text | `<propertyList>` of `<property>` |
| Mechanism | `<aci:mechanism>` text | `<mechanism>` inside `<reaction>` |
| Conditions | `aci:conditionsAbove` attrs | `<conditionList>` of `<scalar>` |

Other CML tools — Avogadro, Open Babel, Jmol, Mnova, ACD/Labs —
can now read **all** AsciiChem output natively without needing the
AsciiChem-specific `aci:` extension namespace. Backwards compat
preserved: legacy `aci:` text-carrier XML still parses correctly.

The native-wire migration arc (Phases 01–06 of TODO.complete) is
now complete. Future work focuses on structural representation
(currently several constructs use text-form via title attribute;
structural length/angle/torsion children for ZMatrix and step-by-step
representation for Mechanism are future enhancements).

## 2026-07-21 — AsciiChem v0.10: Native CML wire for Spectrum

v0.10.0 continues the native-wire migration. Spectrum nodes now emit
as a `<molecule>` containing a native `<spectrum>` child (with
`format` and `condition` attributes for nucleus/solvent) plus a
`<peakList>` of `<peak>` elements. Each peak carries the standard
CML attributes: `xValue` (position), `yValue` (intensity),
`yMultiplicity` (s/d/t/q/m), and `title` (assignment).

Spectrometry tools that consume CML (Mnova, ACD/Labs, etc.) can now
read AsciiChem spectrum output directly. Legacy `aci:spectrum`
text-carrier XML still parses for backwards compat.

## 2026-07-21 — AsciiChem v0.9: Native CML wire for Crystal

v0.9.0 begins the migration from aci: text-carrier representation to
native CML wire for the beyond-formulas constructs. Crystal is first:
crystal nodes now emit as a `<molecule>` containing a native
`<crystal>` child (with `<scalar>` cells and `<symmetry
spaceGroup=...>`) plus an `<atomArray>` with fractional coordinates.

Other CML tools — Avogadro, Jmol, Open Babel, any CML-aware reader —
can now consume AsciiChem crystal output directly, without needing
the AsciiChem-specific `aci:` extension namespace.

Backwards compat preserved: legacy `aci:crystal` text-carrier XML
still parses correctly. The next releases will migrate Spectrum,
ZMatrix, Mechanism, Calculation, and reaction conditions to native
wire following the same pattern.

## 2026-07-21 — AsciiChem v0.8: chemicalml 0.3.0 + Hydrogen implicit subscripts

Two releases today, both addressing long-standing feature requests.

### v0.8.0 — chemicalml 0.3.0 dependency

chemicalml 0.3.0 fixes the wire serialization gaps that had blocked
native CML round-trip for Crystal / Spectrum / ZMatrix / Mechanism /
Calculation / reaction conditions. Molecule wire now serializes
`<crystal>`, `<spectrum>`, `<zMatrix>`, `<propertyList>` children;
Reaction wire now serializes `<conditionList>`, `<spectatorList>`,
`<mechanism>` children.

This unblocks the native-wire migration for the beyond-formulas
constructs. The current aci: namespace carriers remain as a
fallback; future releases will migrate each construct to its native
CML form.

v0.8.0 also adds a manual-dispatch GHA release workflow
(`.github/workflows/release.yml`) so gem pushes no longer require
maintainer laptops.

### v0.7.0 — Implicit subscripts on Hydrogen

Casual chemistry notation uses `H2O`, `CH4`, `NH3` without explicit
underscores. AsciiChem now accepts both forms.

The feature is **Hydrogen-only** because bare digits after other
elements are already used for SMILES-style ring closures
(`C1-C-C-C-C-C1` is cyclohexane). Hydrogen cannot form ring closures
(only one bond), so bare digits after `H` are unambiguously
subscripts. This covers ~99% of the actual user need (formula
notation like `H2O`, `H2SO4`, `C6H12O6`) without breaking
structural notation.

For other elements, use the explicit form: `O_3`, `S_2`, `N_2`.

## 2026-07-14 — AsciiChem v0.2: the semantic model

v0.2 is the release that gives AsciiChem a **real chemistry model**.
Every parse now produces a typed tree — `Atom`, `Molecule`, `Bond`,
`Reaction`, `ReactionCascade`, `ElectronConfiguration`, `EmbeddedMath` —
that formatters walk via the visitor pattern.

### What shipped

- **Semantic model.** Eleven model classes with `accept(visitor)` and
  `children()` hooks. The model is the hub; formatters are the spokes.
- **Six output formats.** MathML, HTML, Text (canonicaliser), LaTeX
  (`\ce{}` via mhchem), SVG (inline), and Structural SVG (via elkrb).
- **Round-trip guarantee.** `parse(s).to_text == s` for any canonical
  input. The Text formatter is the canonicaliser.
- **Prefix isotopes done right.** `^14C` binds 14 to the atom — not to
  an empty phantom base like AsciiMath.
- **Bonds.** Single, double, triple, wedge (`>-`), hash (`-<`), dative
  (`~>`), and aromatic (`~~`). All ASCII-spelled.
- **Reactions.** Four arrow types (`->`, `<-`, `<=>`, `<->`), with
  conditions above and below the arrow.
- **Electron configurations.** `[Ar] 3d^6 4s^2` parses to a real model
  that can be queried for valence shells.
- **Embedded math.** Backtick escapes hand content to Plurimath.
- **Linter.** Balance check, valence check, bracket-balance check,
  isotope sanity check — all registry-driven (OCP).
- **CLI.** `asciichem convert`, `parse-cml`, `roundtrip`, `lint`,
  `version`. Package name is `asciichem`.

### What's deferred

- **CML round-trip** — the `chemicalml` gem has been refactored to a
  Schema3 namespace; the translator needs realignment. Specs are
  pending, not failing.
- **Structural SVG** — elkrb layout is integrated but bond connectivity
  needs a fix; flat molecules work, branched structures do not.
- **Greek words in conditions** — `alpha`, `beta`, `gamma` parse in
  stereo prefixes but not yet in reaction conditions.

Read the full breakdown on the [What's new in v0.2](/guides/whats-new/)
page.
