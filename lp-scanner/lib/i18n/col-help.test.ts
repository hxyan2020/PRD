import { describe, expect, it } from "vitest";
import { t, type MessageKey } from "@/lib/i18n/messages";
import type { Locale } from "@/lib/types";

const HELP_KEYS: MessageKey[] = [
  "col.help.rank",
  "col.help.name",
  "col.help.vantage",
  "col.help.category",
  "col.help.hours",
  "col.help.cost",
  "col.help.pricing",
  "col.help.optimalRegions",
  "col.help.latency",
  "col.help.apiConnect",
  "col.help.metrics",
  "col.help.score",
];

const LOCALES: Locale[] = ["en", "zh-CN", "zh-TW"];

describe("column help copy", () => {
  it("exists in every locale and score explains the formula", () => {
    for (const locale of LOCALES) {
      for (const key of HELP_KEYS) {
        const text = t(locale, key);
        expect(text.length).toBeGreaterThan(12);
      }
      const score = t(locale, "col.help.score");
      expect(score).toMatch(/0\.7|× 0\.7|×0\.7/);
      expect(score).toMatch(/\+18/);
      expect(score).toMatch(/−40|-40/);
    }
  });
});
