import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import { rankLpsForProduct } from "@/lib/rank";
import {
  EMPTY_PRODUCT_FILTERS,
  filterLpsByLpFilters,
  filterRankingsByProductFilters,
  lpFiltersActive,
  productFiltersActive,
} from "@/lib/scan-filters";

describe("scan filters", () => {
  it("defaults to inactive when empty", () => {
    expect(productFiltersActive(EMPTY_PRODUCT_FILTERS)).toBe(false);
    expect(lpFiltersActive({ category: "", region: "", hours: "", vantage: "", paid: "" })).toBe(
      false,
    );
  });

  it("filters product rankings by region and paid=public", () => {
    const ranked = rankLpsForProduct(SEED_LPS, "BTCUSD", "en");
    const onlyPublic = filterRankingsByProductFilters(
      ranked.rankings,
      { ...EMPTY_PRODUCT_FILTERS, paid: "public" },
      ranked.product,
      ranked.assetClass,
    );
    expect(onlyPublic.length).toBeGreaterThan(0);
    expect(onlyPublic.every((r) => !!r.productQuoteUrl || r.lp.category === "crypto")).toBe(true);

    const asia = filterRankingsByProductFilters(
      ranked.rankings,
      { ...EMPTY_PRODUCT_FILTERS, region: "ASIA" },
      ranked.product,
      ranked.assetClass,
    );
    expect(asia.length).toBeGreaterThan(0);
    expect(asia.length).toBeLessThanOrEqual(ranked.rankings.length);
  });

  it("filters LP name search by category + hours", () => {
    const hits = filterLpsByLpFilters(
      SEED_LPS,
      { category: "crypto", region: "", hours: "24/7", vantage: "", paid: "" },
      "bit",
    );
    expect(hits.every((l) => l.category === "crypto" && l.hours === "24/7")).toBe(true);
    expect(hits.some((l) => /bit/i.test(l.name) || /bit/i.test(l.slug))).toBe(true);
  });

  it("filters vantage used flag", () => {
    const used = filterLpsByLpFilters(
      SEED_LPS,
      { category: "", region: "", hours: "", vantage: "yes", paid: "" },
      "",
    );
    expect(used.length).toBeGreaterThan(0);
    expect(used.every((l) => l.usedByVantage)).toBe(true);
  });
});
