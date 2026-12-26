import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import {
  buildLpProductQuoteApi,
  isProductSpecificQuoteUrl,
  listLpsWithProductQuoteApis,
} from "@/lib/product-quote-apis";
import { rankLpsForProduct } from "@/lib/rank";

describe("product-specific quote APIs", () => {
  it("builds Binance/OKX URLs that embed BTCUSDT / BTC-USDT", () => {
    const binance = SEED_LPS.find((l) => l.slug === "binance")!;
    const okx = SEED_LPS.find((l) => l.slug === "okx")!;
    const b = buildLpProductQuoteApi(binance, "BTCUSD", "crypto")!;
    const o = buildLpProductQuoteApi(okx, "BTCUSD", "crypto")!;
    expect(b.url).toContain("symbol=BTCUSDT");
    expect(o.url).toContain("instId=BTC-USDT");
    expect(isProductSpecificQuoteUrl(b.url, b.venueSymbol)).toBe(true);
    expect(isProductSpecificQuoteUrl("https://www.binance.com/", "BTCUSDT")).toBe(false);
  });

  it("builds XRP product URLs and filters BTCUSD rankings to API-ready LPs", () => {
    const withApis = listLpsWithProductQuoteApis(SEED_LPS, "XRPUSD", "crypto");
    expect(withApis.length).toBeGreaterThanOrEqual(5);
    expect(withApis.every((x) => x.quote.url.toUpperCase().includes("XRP"))).toBe(true);

    const ranked = rankLpsForProduct(SEED_LPS, "BTCUSD", "en");
    expect(ranked.assetClass).toBe("crypto");
    expect(ranked.productQuoteFilterApplied).toBe(true);
    expect(ranked.rankings.length).toBeGreaterThan(0);
    expect(ranked.rankings.every((r) => !!r.productQuoteUrl)).toBe(true);
    // Venue encodings vary (BTCUSDT, BTC-USD, XBTUSD, btcusdt) but must name the instrument
    expect(
      ranked.rankings.every((r) => /BTC|XBT/i.test(r.productQuoteUrl!)),
    ).toBe(true);
  });

  it("does not invent product URLs for traditional FX LPs", () => {
    const isprime = SEED_LPS.find((l) => l.slug === "isprime")!;
    expect(buildLpProductQuoteApi(isprime, "EURUSD", "fx")).toBeNull();
    const ranked = rankLpsForProduct(SEED_LPS, "EURUSD", "en");
    expect(ranked.assetClass).toBe("fx");
    // Not enough public LP product APIs → filter off; coverage LPs still returned
    expect(ranked.productQuoteFilterApplied).toBe(false);
    expect(ranked.rankings.length).toBeGreaterThan(0);
  });

  it("recognizes GER40 as indices", () => {
    const ranked = rankLpsForProduct(SEED_LPS, "GER40", "zh-CN");
    expect(ranked.assetClass).toBe("indices");
    expect(ranked.product).toBe("GER40");
  });
});
