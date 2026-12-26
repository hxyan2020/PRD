import { describe, expect, it } from "vitest";
import { hashPassword, isValidEmail, normalizeEmail, verifyPassword } from "./password";

describe("password helpers", () => {
  it("hashes and verifies", () => {
    const stored = hashPassword("correct-horse");
    expect(verifyPassword("correct-horse", stored)).toBe(true);
    expect(verifyPassword("wrong-horse", stored)).toBe(false);
  });

  it("normalizes and validates email", () => {
    expect(normalizeEmail("  Ada@Example.COM ")).toBe("ada@example.com");
    expect(isValidEmail("ada@example.com")).toBe(true);
    expect(isValidEmail("nope")).toBe(false);
  });
});
