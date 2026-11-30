import { describe, expect, it } from "vitest";
import { isBlankHtml, plainTextFromHtml, sanitizeHtml } from "./rich-text";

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
  });

  it("escapes plain text without tags", () => {
    expect(sanitizeHtml("a < b")).toContain("&lt;");
  });
});
