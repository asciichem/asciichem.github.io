import { describe, it, expect } from "vitest";
import fc from "fast-check";
import { escapeHtml } from "../src/lib/escape.ts";

describe("escapeHtml", () => {
  it("escapes ampersands", () => {
    expect(escapeHtml("a & b")).toBe("a &amp; b");
  });

  it("escapes angle brackets", () => {
    expect(escapeHtml("<tag>")).toBe("&lt;tag&gt;");
  });

  it("escapes double quotes", () => {
    expect(escapeHtml('"hi"')).toBe("&quot;hi&quot;");
  });

  it("passes through chemistry source unchanged", () => {
    expect(escapeHtml("H_2O")).toBe("H_2O");
    expect(escapeHtml("^14C")).toBe("^14C");
    expect(escapeHtml("Ca^2+")).toBe("Ca^2+");
  });

  it("handles empty strings", () => {
    expect(escapeHtml("")).toBe("");
  });

  describe("properties", () => {
    it("never emits raw HTML-significant characters", () => {
      fc.assert(
        fc.property(fc.string(), (input) => {
          const escaped = escapeHtml(input);
          expect(escaped).not.toMatch(/[<>"]/);
          expect(escaped).not.toMatch(/&(?!amp;|lt;|gt;|quot;)/);
        }),
      );
    });

    it("round-trips through HTML entity decoding", () => {
      fc.assert(
        fc.property(fc.string(), (input) => {
          const decoded = escapeHtml(input)
            .replace(/&lt;/g, "<")
            .replace(/&gt;/g, ">")
            .replace(/&quot;/g, '"')
            .replace(/&amp;/g, "&");
          expect(decoded).toBe(input);
        }),
      );
    });

    it("leaves strings without special characters unchanged", () => {
      const safeChar = fc
        .integer({ min: 0x20, max: 0x7e })
        .filter((code) => ![0x22, 0x26, 0x3c, 0x3e].includes(code))
        .map((code) => String.fromCharCode(code));
      fc.assert(
        fc.property(fc.string({ unit: safeChar }), (input) => {
          expect(escapeHtml(input)).toBe(input);
        }),
      );
    });
  });
});
