import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import { rankExplanations, rankLpsForProduct } from "@/lib/rank";

describe("rankLpsForProduct", () => {
  it("ranks gold specialists highly for XAUUSD", () => {
    const result = rankLpsForProduct(SEED_LPS, "XAUUSD", "en");
    expect(result.product).toBe("XAUUSD");
    expect(result.rankings.length).toBeGreaterThan(3);
    const topNames = result.rankings.slice(0, 3).map((r) => r.lp.name);
    expect(topNames.some((n) => n === "iSPrime" || n === "Finalto")).toBe(true);
    expect(result.rankings.every((r) => r.offersProduct || r.score > 35)).toBe(true);
  });

  it("prefers crypto exchanges for BTCUSD and requires product quote URLs", () => {
    const result = rankLpsForProduct(SEED_LPS, "BTCUSD", "en");
    const top = result.rankings[0];
    expect(result.assetClass).toBe("crypto");
    expect(top.lp.category).toBe("crypto");
    expect(["Binance", "Bybit", "OKX"]).toContain(top.lp.name);
    expect(result.productQuoteFilterApplied).toBe(true);
    expect(result.rankings.every((r) => r.productQuoteUrl?.includes("http"))).toBe(true);
  });

  it("localizes ranking reasons and live notes for zh-CN", () => {
    const isprime = SEED_LPS.find((lp) => lp.slug === "isprime")!;
    const { reasons, liveNotes } = rankExplanations(isprime, "XAUUSD", "zh-CN");
    expect(reasons.join("\n")).toMatch(/知识库|识别资产类型/);
    expect(reasons.join("\n")).toMatch(/定价质量|成本档位|交易时段/);
    expect(reasons.join("\n")).not.toMatch(/KB capability|Cost tier:|Pricing quality rated/);
    expect(liveNotes.join("\n")).toMatch(/最佳场景|实时研究|公开报价 API|FIX|休市说明/);
    expect(liveNotes.join("\n")).not.toMatch(/Best-fit use cases|Live research note/);
  });

  it("localizes ranking reasons for zh-TW", () => {
    const isprime = SEED_LPS.find((lp) => lp.slug === "isprime")!;
    const { reasons } = rankExplanations(isprime, "XAUUSD", "zh-TW");
    expect(reasons.join("\n")).toMatch(/知識庫|定價品質|成本檔位|識別資產類型|休市/);
  });
});
