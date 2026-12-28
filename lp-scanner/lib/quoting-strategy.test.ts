import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import type { QualityLiveApiBundle } from "@/lib/quality-live-apis";
import {
  attachQuoteApis,
  buildQuotingStrategy,
  enrichQuotingLegsColumns,
} from "@/lib/quoting-strategy";
import { computeLpProductScore, scoreBand } from "@/lib/quality-research";
import { rankLpsForProduct } from "@/lib/rank";

function subjectsFor(product: string, scoreKey: "gold" | "crypto" | "fxMajors", session: string, assetClass: string) {
  const ranked = rankLpsForProduct(SEED_LPS, product, "en");
  const offered = ranked.rankings.filter((r) => r.offersProduct);
  return {
    offered,
    subjects: offered.map((r) => {
      const score = computeLpProductScore(r.lp, {
        scoreKey,
        session,
        symbol: product,
        assetClass,
      });
      return {
        name: r.lp.name,
        slug: r.lp.slug,
        logoUrl: r.lp.logoUrl,
        score,
        band: scoreBand(score),
        usedByVantage: r.lp.usedByVantage,
        offersProduct: r.offersProduct,
      };
    }),
  };
}

describe("buildQuotingStrategy", () => {
  it("returns aggregation|cascade|single with priority LPs and headline", () => {
    const { offered, subjects } = subjectsFor("XAUUSD", "gold", "24/5", "metals");
    const strategy = buildQuotingStrategy({
      locale: "zh-CN",
      product: "XAUUSD",
      subjects,
      lps: offered.map((r) => r.lp),
    });
    expect(["aggregation", "cascade", "single"]).toContain(strategy.mode);
    expect(strategy.priorityLps.length).toBeGreaterThan(0);
    expect(strategy.headline).toMatch(/优先选择|权重聚合|级联|单一/);
    expect(strategy.legs.length).toBeGreaterThan(0);
    const weightSum = strategy.legs.reduce((a, b) => a + b.weightPct, 0);
    expect(weightSum).toBeGreaterThanOrEqual(90);
    expect(weightSum).toBeLessThanOrEqual(110);
  });

  it("can recommend single when one LP dominates", () => {
    const strategy = buildQuotingStrategy({
      locale: "en",
      product: "DEMO",
      subjects: [
        {
          name: "AlphaLP",
          slug: "alpha",
          score: 96,
          band: "green",
          usedByVantage: true,
          offersProduct: true,
        },
        {
          name: "BetaLP",
          slug: "beta",
          score: 70,
          band: "yellow",
          usedByVantage: false,
          offersProduct: true,
        },
      ],
      lps: SEED_LPS.slice(0, 2).map((l, i) => ({
        ...l,
        slug: i === 0 ? "alpha" : "beta",
        name: i === 0 ? "AlphaLP" : "BetaLP",
        category: "traditional" as const,
      })),
    });
    expect(strategy.mode).toBe("single");
    expect(strategy.priorityLps).toEqual(["AlphaLP"]);
    expect(strategy.legs[0]?.weightPct).toBe(100);
  });

  it("enriches legs with API connect and metrics when scorecard present", () => {
    const { offered, subjects } = subjectsFor("XAUUSD", "gold", "24/5", "metals");
    const base = buildQuotingStrategy({
      locale: "zh-CN",
      product: "XAUUSD",
      subjects,
      lps: offered.map((r) => r.lp),
    });
    const enriched = enrichQuotingLegsColumns(base, offered.map((r) => r.lp), {
      title: "t",
      subtitle: "s",
      metrics: [
        {
          id: "effective-cost",
          name: "Effective spread / cost",
          what: "",
          how: "",
          target: "",
          status: "proxy",
          score: 80,
          valueLabel: "80",
          evidence: "",
          links: [],
          perLp: base.legs.map((l) => ({
            name: l.name,
            slug: l.slug,
            score: 80,
            note: "proxy",
          })),
        },
      ],
      dimensions: [],
      weightedScore: 80,
      weightedBand: "yellow",
      measuredCount: 1,
      unavailableCount: 0,
    });
    expect(enriched.legs[0]?.apiConnect).toBeDefined();
    expect(enriched.legs[0]?.metricsScore).toBe(80);
    expect(enriched.legs[0]?.metricsDetail).toMatch(/Effective|80/);
  });

  it("attaches reference price and copy-paste quote API URLs", () => {
    const base = buildQuotingStrategy({
      locale: "zh-CN",
      product: "BTCUSD",
      subjects: [
        {
          name: "AlphaLP",
          slug: "alpha",
          score: 90,
          band: "green",
          usedByVantage: true,
          offersProduct: true,
        },
      ],
      lps: SEED_LPS.slice(0, 1),
    });
    const liveApi: QualityLiveApiBundle = {
      fetchedAt: "2026-12-09T16:00:00.000Z",
      symbol: "BTCUSD",
      attempts: [
        {
          id: "coinbase-spot",
          name: "Coinbase spot price",
          url: "https://api.coinbase.com/v2/prices/BTC-USD/spot",
          ok: true,
          access: "open",
          summary: "BTC-USD spot=97500",
        },
        {
          id: "lp-fix",
          name: "LP FIX",
          url: "https://example.com/fix",
          ok: false,
          access: "paid",
        },
      ],
      market: {
        symbol: "BTCUSD",
        mid: 97500,
        source: "Coinbase spot",
        sourceUrl: "https://api.coinbase.com/v2/prices/BTC-USD/spot",
        asOf: "2026-12-09T16:00:00.000Z",
      },
      websiteProbes: [],
    };
    const enriched = attachQuoteApis(base, liveApi, {
      lps: SEED_LPS.filter((l) => l.slug === "binance" || l.slug === "coinbase"),
      assetClass: "crypto",
    });
    expect(enriched.referenceQuote?.mid).toBe(97500);
    expect(enriched.quoteApis?.length).toBeGreaterThan(0);
    expect(enriched.quoteApis?.some((q) => q.url.includes("BTC"))).toBe(true);
    expect(enriched.quoteApis?.every((q) => q.url.startsWith("http"))).toBe(true);
    // Reject bare homepages — every pasted URL must mention the product
    expect(enriched.quoteApis?.every((q) => /BTC/i.test(q.url))).toBe(true);
  });
});
