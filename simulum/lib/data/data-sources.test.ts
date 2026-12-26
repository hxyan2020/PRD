import { describe, expect, it } from "vitest";
import { LOCALES } from "@/lib/i18n/locales";
import {
  DATA_SOURCES,
  dataSourceLanguageCoverage,
  dataSourcesForLanguage,
} from "@/lib/data/data-sources";

describe("DATA_SOURCES", () => {
  it("registers enough sources including forums and social hubs", () => {
    expect(DATA_SOURCES.length).toBeGreaterThanOrEqual(40);
    const forums = DATA_SOURCES.filter((s) => s.kind === "forum");
    const social = DATA_SOURCES.filter((s) => s.kind === "social");
    expect(forums.length).toBeGreaterThanOrEqual(15);
    expect(social.length).toBeGreaterThanOrEqual(5);
  });

  it("covers every major UI locale language", () => {
    const covered = new Set(dataSourceLanguageCoverage());
    for (const loc of LOCALES) {
      expect(covered.has(loc.code), `missing language ${loc.code}`).toBe(true);
      expect(dataSourcesForLanguage(loc.code).length).toBeGreaterThan(0);
    }
  });

  it("gives each major language a Wikipedia source plus a forum or social feed", () => {
    for (const loc of LOCALES) {
      const sources = dataSourcesForLanguage(loc.code);
      expect(sources.some((s) => s.id === `wikipedia-${loc.code}`)).toBe(true);
      expect(
        sources.some((s) => s.kind === "forum" || s.kind === "social"),
        `no forum/social for ${loc.code}`,
      ).toBe(true);
    }
  });

  it("has unique ids and probe urls", () => {
    const ids = DATA_SOURCES.map((s) => s.id);
    expect(new Set(ids).size).toBe(ids.length);
    for (const s of DATA_SOURCES) {
      expect(s.probeUrl.startsWith("https://")).toBe(true);
      expect(s.homeUrl.startsWith("https://")).toBe(true);
      expect(s.languages.length).toBeGreaterThan(0);
    }
  });
});
