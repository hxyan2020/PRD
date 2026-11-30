import { describe, expect, it } from "vitest";
import {
  decodeHtmlEntities,
  extractImagesFromHtml,
  isBlankHtml,
  plainTextFromHtml,
  sanitizeHtml,
} from "./rich-text";

describe("rich-text helpers", () => {
  it("detects blank html shells", () => {
    expect(isBlankHtml("")).toBe(true);
    expect(isBlankHtml("<br>")).toBe(true);
    expect(isBlankHtml("<div><br></div>")).toBe(true);
    expect(isBlankHtml("<p>Hello</p>")).toBe(false);
  });

  it("strips tags for plain text", () => {
    expect(plainTextFromHtml("<b>Quiet</b> dinner")).toBe("Quiet dinner");
    expect(plainTextFromHtml("a<br>b")).toBe("a\nb");
    expect(plainTextFromHtml("Test gratitude&amp;amp;nbsp;")).toBe("Test gratitude");
  });

  it("escapes plain text without tags", () => {
    expect(sanitizeHtml("a < b")).toContain("&lt;");
  });

  it("extracts images into a horizontal-row payload", () => {
    const split = extractImagesFromHtml(
      `<p>First shrimp fishing</p><img src="data:image/png;base64,aaa" alt="a" /><img src="/api/attachments/1" alt="b" /><p><br></p>`,
    );
    expect(split.images).toHaveLength(2);
    expect(split.images[0]?.src).toContain("data:image/png");
    expect(split.images[1]?.src).toBe("/api/attachments/1");
    expect(split.html).toContain("First shrimp fishing");
    expect(split.html).not.toMatch(/<img/i);
  });

  it("does not compound contentEditable nbsp entities", () => {
    expect(decodeHtmlEntities("Test&amp;amp;nbsp;")).toBe("Test\u00A0");
    const once = sanitizeHtml("Test gratitude&nbsp;");
    expect(once).not.toMatch(/&amp;/);
    expect(plainTextFromHtml(once)).toBe("Test gratitude");
    const twice = sanitizeHtml(once);
    expect(plainTextFromHtml(twice)).toBe("Test gratitude");
    expect(sanitizeHtml("Test gratitude&amp;amp;nbsp;")).not.toMatch(/&amp;amp;/);
  });
});
