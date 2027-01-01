// @ts-check
import { defineConfig } from "astro/config";
import starlight from "@astrojs/starlight";
import mdx from "@astrojs/mdx";
import tailwindcss from "@tailwindcss/vite";
import { remarkAsciiChem } from "./src/integrations/asciichem-remark.ts";

// Site config — https://www.asciichem.org
// Deploy target is GitHub Pages from this repo (asciichem.github.io).
export default defineConfig({
  site: "https://www.asciichem.org",
  output: "static",
  trailingSlash: "ignore",
  markdown: {
    remarkPlugins: [remarkAsciiChem],
  },
  integrations: [
    starlight({
      title: "AsciiChem",
      description:
        "An ASCII syntax for representing chemistry: atoms, molecules, bonds, reactions, electron configurations, and embedded mathematics.",
      logo: {
        src: "./src/assets/logo-light.svg",
        dark: "./src/assets/logo-dark.svg",
        replacesTitle: false,
      },
      head: [
        {
          tag: "link",
          attrs: {
            rel: "icon",
            type: "image/png",
            href: "/favicon-96x96.png?v=20260723",
            sizes: "96x96",
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "icon",
            type: "image/svg+xml",
            href: "/favicon.svg?v=20260723",
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "shortcut icon",
            href: "/favicon.ico?v=20260723",
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "apple-touch-icon",
            sizes: "180x180",
            href: "/apple-touch-icon.png?v=20260723",
          },
        },
        {
          tag: "link",
          attrs: {
            rel: "manifest",
            href: "/site.webmanifest?v=20260723",
          },
        },
      ],
      pagefind: true,
      social: [
        {
          label: "GitHub",
          href: "https://github.com/asciichem/asciichem-ruby",
          icon: "github",
        },
      ],
      components: {
        Header: "./src/components/Header.astro",
        Footer: "./src/components/Footer.astro",
        Head: "./src/components/Head.astro",
        ThemeSelect: "./src/components/ThemeToggle.astro",
        SiteTitle: "./src/components/SiteTitle.astro",
      },
      sidebar: [
        {
          label: "Start",
          items: [
            { label: "Getting started", slug: "guides/getting-started" },
            { label: "Playground", slug: "playground" },
            { label: "Why AsciiChem?", slug: "guides/why-asciichem" },
            { label: "What's new", slug: "guides/whats-new" },
          ],
        },
        {
          label: "Implementations",
          items: [
            { label: "Overview", slug: "implement" },
            { label: "Conformance levels", slug: "guides/conformance-levels" },
            { label: "Ruby", slug: "implement/ruby" },
            { label: "TypeScript", slug: "implement/typescript" },
            { label: "Python", slug: "implement/python" },
            { label: "Rust", slug: "implement/rust" },
            { label: "Supported Rubies", slug: "guides/supported-rubies" },
            { label: "Supported runtimes", slug: "guides/supported-runtimes" },
            { label: "Performance", slug: "guides/performance" },
            { label: "Security and limits", slug: "guides/security-and-limits" },
          ],
        },
        {
          label: "Syntax",
          items: [
            { label: "Overview", slug: "syntax" },
            { label: "Atoms", slug: "syntax/atoms" },
            { label: "Molecules", slug: "syntax/molecules" },
            { label: "Bonds", slug: "syntax/bonds" },
            { label: "Reactions", slug: "syntax/reactions" },
            { label: "Stereochemistry", slug: "syntax/stereochemistry" },
            { label: "Coordinates", slug: "syntax/coordinates" },
            { label: "Ring closures", slug: "syntax/ring-closures" },
            { label: "Annotations", slug: "syntax/annotations" },
            { label: "Electron configurations", slug: "syntax/electron-config" },
            { label: "Embedded math", slug: "syntax/embedded-math" },
            { label: "Crystal lattice", slug: "syntax/crystallography" },
            { label: "Spectroscopy", slug: "syntax/spectroscopy" },
            { label: "Computational chemistry", slug: "syntax/calculation" },
            { label: "Z-Matrix", slug: "syntax/zmatrix" },
            { label: "Reaction mechanisms", slug: "syntax/mechanism" },
          ],
        },
        {
          label: "Model & data",
          items: [
            { label: "Semantic model", slug: "model" },
            { label: "Formula", slug: "model/formula" },
            { label: "Atom", slug: "model/atom" },
            { label: "Molecule", slug: "model/molecule" },
            { label: "Group", slug: "model/group" },
            { label: "Bond", slug: "model/bond" },
            { label: "Reaction", slug: "model/reaction" },
            { label: "ReactionCascade", slug: "model/reaction-cascade" },
            { label: "ElectronConfiguration", slug: "model/electron-configuration" },
            { label: "EmbeddedMath", slug: "model/embedded-math" },
            { label: "Text", slug: "model/text" },
            { label: "Crystal", slug: "model/crystal" },
            { label: "Spectrum", slug: "model/spectrum" },
            { label: "Calculation", slug: "model/calculation" },
            { label: "ZMatrix", slug: "model/zmatrix" },
            { label: "Mechanism", slug: "model/mechanism" },
            { label: "Wire form & schemas", slug: "models" },
          ],
        },
        {
          label: "Guides",
          items: [
            { label: "Quantitative tools", slug: "guides/quantitative-tools" },
            { label: "Structures and resolution", slug: "guides/structures-and-resolution" },
            { label: "Polymers and biologics", slug: "guides/polymers-and-biologics" },
            { label: "Perception", slug: "guides/perception" },
            { label: "Canonical form", slug: "guides/canonical-form" },
            { label: "Depiction backends", slug: "guides/depiction-backends" },
            { label: "Citing substances", slug: "guides/citing-substances" },
            { label: "Chemistry in Metanorma", slug: "guides/metanorma" },
            { label: "Troubleshooting", slug: "guides/troubleshooting" },
            { label: "Automation and CI", slug: "guides/automation" },
            { label: "MCP server", slug: "guides/mcp" },
          ],
        },
        {
          label: "Interop",
          items: [
            { label: "mhchem import", slug: "guides/interop/mhchem-import" },
            { label: "JATS output", slug: "guides/interop/jats-output" },
          ],
        },
        {
          label: "Reference",
          items: [
            { label: "Cheat sheet", slug: "reference/cheatsheet" },
            { label: "Ruby API", slug: "reference/api" },
            { label: "TypeScript API", slug: "reference/api-typescript" },
            { label: "Python API", slug: "reference/api-python" },
            { label: "CLI", slug: "reference/cli" },
            { label: "Local identity", slug: "reference/identity" },
            { label: "Output formats", slug: "reference/formats" },
            { label: "Linter", slug: "reference/linter" },
            { label: "CML round-trip", slug: "reference/cml" },
            { label: "Round-trip conformance", slug: "reference/round-trip" },
            { label: "IUPAC mapping", slug: "reference/iupac-mapping" },
          ],
        },
        {
          label: "Examples",
          items: [{ autogenerate: { directory: "examples" } }],
        },
        {
          label: "Project",
          items: [
            { label: "About", slug: "about" },
            { label: "News", slug: "news" },
          ],
        },
      ],
      customCss: [
        "./src/styles/semalume-asciichem.css",
        "./src/styles/app.css",
      ],
    }),
    mdx(),
  ],
  vite: {
    plugins: [tailwindcss()],
  },
});
