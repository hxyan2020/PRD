import { describe, expect, it } from "vitest";
import {
  ATTACHMENT_MAX_BYTES,
  formatByteSize,
  isAllowedMime,
  isImageMime,
  sanitizeFilename,
} from "./attachments";

describe("attachments helpers", () => {
  it("allows images, pdf, and text only", () => {
    expect(isAllowedMime("image/jpeg")).toBe(true);
    expect(isAllowedMime("application/pdf")).toBe(true);
    expect(isAllowedMime("text/plain")).toBe(true);
    expect(isAllowedMime("application/zip")).toBe(false);
    expect(isImageMime("image/png")).toBe(true);
    expect(isImageMime("application/pdf")).toBe(false);
  });

  it("sanitizes filenames and formats sizes", () => {
    expect(sanitizeFilename("../../a/b?.png")).toBe(".._.._a_b_.png");
    expect(formatByteSize(500)).toBe("500 B");
    expect(formatByteSize(2048)).toBe("2.0 KB");
    expect(ATTACHMENT_MAX_BYTES).toBeGreaterThan(1_000_000);
  });
});
