# Security Policy

## Supported versions

The site is deployed continuously from the `main` branch; there are no
versioned releases. Security fixes land on `main` and are deployed by
the site workflow.

| Version | Supported |
|---|---|
| `main` (deployed) | yes |
| older commits | no |

## Reporting a vulnerability

Please report security vulnerabilities privately through GitHub's
private vulnerability reporting:

<https://github.com/asciichem/asciichem.github.io/security/advisories/new>

Do not open a public issue, pull request, or discussion for a suspected
vulnerability.

Please include:

- a description of the vulnerability and its impact
- steps to reproduce, or a proof of concept
- the affected version(s) and environment (browser, Node.js version, OS)
- any suggested remediation

We will acknowledge the report in the GitHub advisory thread, investigate
it, and coordinate a fix and disclosure with you. Please allow time for a
fix to be released before public disclosure.

## Scope

In scope:

- the specification site: the Astro/Starlight source under `src/`, its
  content, and the build and conformance scripts
- the live playground and any other page that executes code in the
  browser
- the GitHub Actions workflows in this repository

Out of scope:

- the parser the playground renders with (the `asciichem` npm package)
  and the other implementations — report those to their own projects
- vulnerabilities in optional extras such as `chemomer` or
  `@plurimath/plurimath` — report those to their own projects
- vulnerabilities in the transitive dependencies of the site build —
  report those to the upstream package maintainers (our scheduled
  dependency scan surfaces them here as well)
