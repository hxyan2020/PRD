import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import { buildQuotingStrategy } from "@/lib/quoting-strategy";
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
});
