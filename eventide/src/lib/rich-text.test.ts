import { describe, expect, it } from "vitest";
import {
  decodeHtmlEntities,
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
