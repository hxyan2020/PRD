import { describe, expect, it } from "vitest";
import { flagForLanguageCode, LOCALES } from "./locales";

describe("flagForLanguageCode", () => {
  it("maps UI locales to their national flags", () => {
    expect(flagForLanguageCode("de")).toBe("de");
    expect(flagForLanguageCode("ja")).toBe("jp");
    expect(flagForLanguageCode("en")).toBe("gb");
    expect(flagForLanguageCode("zh")).toBe("cn");
    expect(flagForLanguageCode("uk")).toBe("ua");
  });

  it("handles case and regional variants", () => {
    expect(flagForLanguageCode("DE")).toBe("de");
    expect(flagForLanguageCode("zh-CN")).toBe("cn");
    expect(flagForLanguageCode("pt-BR")).toBe("br");
  });

  it("covers every LOCALES entry", () => {
    for (const loc of LOCALES) {
      expect(flagForLanguageCode(loc.code)).toBe(loc.flag);
    }
  });
});
