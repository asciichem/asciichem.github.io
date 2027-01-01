import { describe, it, expect } from "vitest";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";
import { load as yamlLoad } from "js-yaml";
import {
  blogPostingJsonLd,
  breadcrumbJsonLd,
  isoDateTime,
  jsonLdHead,
  serializeJsonLd,
  SITE_ORIGIN,
} from "../src/lib/structured-data.ts";

const BLOG_DIR = "src/pages/blog";
const ISO_WITH_ZONE = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}[+-]\d{2}:\d{2}$/;

function frontmatterOf(file: string): Record<string, any> {
  const source = readFileSync(file, "utf8");
  const match = /^---\n([\s\S]*?)\n---/.exec(source);
  expect(match, `${file} has frontmatter`).not.toBeNull();
  return yamlLoad(match![1]) as Record<string, any>;
}

const posts = readdirSync(BLOG_DIR)
  .filter((name) => name.endsWith(".md"))
  .sort()
  .map((name) => {
    const slug = name.replace(/\.md$/, "");
    const frontmatter = frontmatterOf(join(BLOG_DIR, name));
    return {
      slug,
      frontmatter,
      url: `${SITE_ORIGIN}/blog/${slug}/`,
    };
  });

describe("isoDateTime", () => {
  it("gives a bare date UTC midnight with an explicit offset", () => {
    expect(isoDateTime("2027-01-01")).toBe("2027-01-01T00:00:00+00:00");
  });

  it("adds seconds and a UTC offset to a zone-less timestamp", () => {
    expect(isoDateTime("2027-01-01T09:30")).toBe("2027-01-01T09:30:00+00:00");
  });

  it("keeps a non-UTC offset and normalises Z to +00:00", () => {
    expect(isoDateTime("2027-01-01T09:30:00+08:00")).toBe("2027-01-01T09:30:00+08:00");
    expect(isoDateTime("2027-01-01T09:30:00Z")).toBe("2027-01-01T09:30:00+00:00");
  });

  it("renders Date objects in UTC with an offset", () => {
    expect(isoDateTime(new Date("2027-01-01T09:30:00Z"))).toBe("2027-01-01T09:30:00+00:00");
  });

  it("returns undefined for missing or invalid values", () => {
    expect(isoDateTime(undefined)).toBeUndefined();
    expect(isoDateTime("not-a-date")).toBeUndefined();
  });
});

describe("blogPostingJsonLd", () => {
  it("emits complete BlogPosting structured data for every blog post", () => {
    expect(posts.length).toBeGreaterThan(0);
    for (const { slug, frontmatter, url } of posts) {
      const node = blogPostingJsonLd({
        title: frontmatter.title,
        description: frontmatter.description,
        date: frontmatter.date,
        updated: "2027-01-02T00:05:00+00:00",
        authors: frontmatter.authors,
        url,
      });

      expect(node, slug).toBeDefined();
      expect(node!["@context"], slug).toBe("https://schema.org");
      expect(node!["@type"], slug).toBe("BlogPosting");
      expect(node!.headline, slug).toBe(frontmatter.title);
      expect(node!.description, slug).toBe(frontmatter.description);
      expect(node!.url, slug).toBe(url);
      expect(node!.mainEntityOfPage, slug).toEqual({ "@type": "WebPage", "@id": url });
      expect(node!.datePublished, slug).toMatch(ISO_WITH_ZONE);
      expect(node!.dateModified, slug).toBe("2027-01-02T00:05:00+00:00");

      expect(Array.isArray(node!.author), slug).toBe(true);
      const authors = node!.author as Array<Record<string, unknown>>;
      expect(authors.length, slug).toBeGreaterThan(0);
      for (const author of authors) {
        expect(author.name, slug).toBeTruthy();
        expect(String(author.url), slug).toMatch(/^https:\/\/www\.asciichem\.org\//);
      }
      const team = authors.find((author) => author.name === "AsciiChem Team");
      expect(team, `${slug} credits AsciiChem Team`).toBeDefined();
      expect(team!["@type"], slug).toBe("Organization");
      expect(team!.sameAs, slug).toEqual(["https://github.com/asciichem"]);

      const publisher = node!.publisher as Record<string, any>;
      expect(publisher["@type"], slug).toBe("Organization");
      expect(publisher.name, slug).toBe("AsciiChem");
      expect(publisher.url, slug).toBe(SITE_ORIGIN);
      expect(publisher.logo.url, slug).toBe(
        `${SITE_ORIGIN}/web-app-manifest-512x512.png`,
      );

      const image = node!.image as Record<string, any>;
      expect(image["@type"], slug).toBe("ImageObject");
      expect(image.url, slug).toBe(`${SITE_ORIGIN}/og/blog.png`);
      expect(image.width, slug).toBe(1200);
      expect(image.height, slug).toBe(630);
    }
  });

  it("falls back to datePublished for dateModified when no update exists", () => {
    const node = blogPostingJsonLd({
      title: "Post",
      date: "2027-01-01",
      authors: ["AsciiChem Team"],
      url: `${SITE_ORIGIN}/blog/post/`,
    });
    expect(node!.datePublished).toBe("2027-01-01T00:00:00+00:00");
    expect(node!.dateModified).toBe(node!.datePublished);
  });

  it("resolves a custom image path against the site origin", () => {
    const node = blogPostingJsonLd({
      title: "Post",
      date: "2027-01-01",
      authors: ["AsciiChem Team"],
      url: `${SITE_ORIGIN}/blog/post/`,
      image: "/og/custom.png",
    });
    expect((node!.image as Record<string, unknown>).url).toBe(`${SITE_ORIGIN}/og/custom.png`);
  });

  it("returns undefined without a title or a parseable date", () => {
    expect(
      blogPostingJsonLd({ title: "", date: "2027-01-01", url: `${SITE_ORIGIN}/blog/x/` }),
    ).toBeUndefined();
    expect(
      blogPostingJsonLd({ title: "Post", date: "", url: `${SITE_ORIGIN}/blog/x/` }),
    ).toBeUndefined();
  });
});

describe("breadcrumbJsonLd", () => {
  it("links Home, Blog and the article in order", () => {
    const url = `${SITE_ORIGIN}/blog/2027-01-01-asciichem-in-2027/`;
    const node = breadcrumbJsonLd("AsciiChem in 2027", url);
    expect(node["@type"]).toBe("BreadcrumbList");
    expect(
      (node.itemListElement as Array<Record<string, unknown>>).map((item) => [
        item.position,
        item.name,
        item.item,
      ]),
    ).toEqual([
      [1, "Home", `${SITE_ORIGIN}/`],
      [2, "Blog", `${SITE_ORIGIN}/blog/`],
      [3, "AsciiChem in 2027", url],
    ]);
    for (const item of node.itemListElement as Array<Record<string, unknown>>) {
      expect(item["@type"]).toBe("ListItem");
    }
  });
});

describe("jsonLdHead", () => {
  it("emits script tags and escapes markup-significant brackets", () => {
    const node = blogPostingJsonLd({
      title: "A <script> title",
      date: "2027-01-01",
      authors: ["AsciiChem Team"],
      url: `${SITE_ORIGIN}/blog/x/`,
    });
    const head = jsonLdHead([node, undefined, breadcrumbJsonLd("A <script> title", `${SITE_ORIGIN}/blog/x/`)]);
    expect(head).toHaveLength(2);
    for (const entry of head) {
      expect(entry.tag).toBe("script");
      expect(entry.attrs).toEqual({ type: "application/ld+json" });
      expect(entry.content).not.toContain("<");
      expect(JSON.parse(entry.content)["@context"]).toBe("https://schema.org");
    }
    expect(serializeJsonLd(node!)).toBe(head[0].content);
  });
});
