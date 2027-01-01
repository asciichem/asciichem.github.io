/**
 * Structured data (schema.org JSON-LD) for AsciiChem blog articles.
 *
 * Each post emits a BlogPosting node plus a BreadcrumbList. Dates are
 * normalised to ISO 8601 with an explicit time and UTC offset because
 * frontmatter carries date-only values (Google News expects a date and
 * time; Google Search recommends a timezone).
 */

export const SITE_ORIGIN = "https://www.asciichem.org";

const ISO_DATE = /^(\d{4})-(\d{2})-(\d{2})$/;
const ISO_DATETIME =
  /^(\d{4}-\d{2}-\d{2})[T ](\d{2}):(\d{2})(?::(\d{2}))?(?:\.\d+)?(Z|[+-]\d{2}:?\d{2})?$/;

export type DateInput = string | Date | undefined | null;

function normaliseOffset(zone: string | undefined): string {
  if (!zone || zone === "Z" || zone === "z") return "+00:00";
  const match = /^([+-])(\d{2}):?(\d{2})$/.exec(zone);
  if (!match) return "+00:00";
  return `${match[1]}${match[2]}:${match[3]}`;
}

/**
 * Normalise a frontmatter date, git commit date or Date into an ISO 8601
 * timestamp carrying a time and a timezone offset.
 *
 * - `2026-12-09` -> `2026-12-09T00:00:00+00:00` (UTC midnight).
 * - `2026-12-09T09:30` (no zone) -> `2026-12-09T09:30:00+00:00`.
 * - `2026-12-09T09:30:00Z` -> `2026-12-09T09:30:00+00:00`.
 * - `2026-12-09T09:30:00+08:00` is preserved, seconds added if missing.
 * - a `Date` is rendered in UTC.
 */
export function isoDateTime(value: DateInput): string | undefined {
  if (value == null) return undefined;

  const raw = value instanceof Date ? "" : String(value).trim();
  if (raw) {
    const dateOnly = ISO_DATE.exec(raw);
    if (dateOnly) return `${dateOnly[1]}-${dateOnly[2]}-${dateOnly[3]}T00:00:00+00:00`;

    const stamp = ISO_DATETIME.exec(raw);
    if (stamp) {
      const [, date, hour, minute, second = "00", zone] = stamp;
      return `${date}T${hour}:${minute}:${second}${normaliseOffset(zone)}`;
    }
  }

  const parsed = value instanceof Date ? value : new Date(raw);
  if (Number.isNaN(parsed.getTime())) return undefined;
  return `${parsed.toISOString().slice(0, 19)}+00:00`;
}

export interface AuthorEntry {
  "@type": "Person" | "Organization";
  name: string;
  url: string;
  sameAs?: string[];
}

export function authorEntries(authors: string[] | string | undefined): AuthorEntry[] {
  const list = Array.isArray(authors) ? authors : authors ? [authors] : [];
  return list
    .map((name) => (typeof name === "string" ? name.trim() : ""))
    .filter(Boolean)
    .map((name) =>
      name === "AsciiChem Team"
        ? {
            "@type": "Organization" as const,
            name,
            url: `${SITE_ORIGIN}/about/`,
            sameAs: ["https://github.com/asciichem"],
          }
        : {
            "@type": "Person" as const,
            name,
            url: `${SITE_ORIGIN}/about/`,
          },
    );
}

export interface BlogPostingInput {
  title: string;
  description?: string;
  date: DateInput;
  updated?: DateInput;
  authors?: string[] | string;
  url: string;
  image?: string;
}

function absoluteUrl(value: string): string {
  return new URL(value, SITE_ORIGIN).href;
}

export function blogPostingJsonLd(
  input: BlogPostingInput,
): Record<string, unknown> | undefined {
  const datePublished = isoDateTime(input.date);
  if (!input.title || !datePublished) return undefined;
  const dateModified = isoDateTime(input.updated) ?? datePublished;
  const authors = authorEntries(input.authors);
  const imageUrl = absoluteUrl(input.image ?? "/og/blog.png");

  return {
    "@context": "https://schema.org",
    "@type": "BlogPosting",
    headline: input.title,
    ...(input.description ? { description: input.description } : {}),
    url: input.url,
    mainEntityOfPage: {
      "@type": "WebPage",
      "@id": input.url,
    },
    datePublished,
    dateModified,
    ...(authors.length ? { author: authors } : {}),
    publisher: {
      "@type": "Organization",
      name: "AsciiChem",
      url: SITE_ORIGIN,
      logo: {
        "@type": "ImageObject",
        url: `${SITE_ORIGIN}/web-app-manifest-512x512.png`,
        width: 512,
        height: 512,
      },
    },
    image: {
      "@type": "ImageObject",
      url: imageUrl,
      width: 1200,
      height: 630,
    },
    isPartOf: {
      "@type": "Blog",
      name: "AsciiChem Blog",
      url: `${SITE_ORIGIN}/blog/`,
    },
    inLanguage: "en",
  };
}

export function breadcrumbJsonLd(title: string, url: string): Record<string, unknown> {
  return {
    "@context": "https://schema.org",
    "@type": "BreadcrumbList",
    itemListElement: [
      {
        "@type": "ListItem",
        position: 1,
        name: "Home",
        item: `${SITE_ORIGIN}/`,
      },
      {
        "@type": "ListItem",
        position: 2,
        name: "Blog",
        item: `${SITE_ORIGIN}/blog/`,
      },
      {
        "@type": "ListItem",
        position: 3,
        name: title,
        item: url,
      },
    ],
  };
}

/** Serialise a JSON-LD node safely for inline `<script>` content. */
export function serializeJsonLd(node: Record<string, unknown>): string {
  return JSON.stringify(node).replace(/</g, "\\u003c");
}

export interface JsonLdHeadEntry {
  tag: "script";
  attrs: { type: "application/ld+json" };
  content: string;
}

/** Build Starlight per-page `head` entries for the given JSON-LD nodes. */
export function jsonLdHead(nodes: Array<Record<string, unknown> | undefined>): JsonLdHeadEntry[] {
  return nodes
    .filter((node): node is Record<string, unknown> => Boolean(node))
    .map((node) => ({
      tag: "script" as const,
      attrs: { type: "application/ld+json" as const },
      content: serializeJsonLd(node),
    }));
}
