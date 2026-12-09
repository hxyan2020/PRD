import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import {
  fetchQualityLiveApis,
  liveAttemptToDataSource,
  marketSummaryLine,
} from "@/lib/quality-live-apis";
import { buildQualityReport } from "@/lib/quality-research";
import { rankLpsForProduct } from "@/lib/rank";

describe("quality live APIs (real network)", () => {
  it(
    "fetches Coinbase/CoinGecko for BTCUSD and marks LP-private gaps",
    async () => {
      const lps = SEED_LPS.filter((l) =>
        ["binance", "okx", "kraken", "isprime", "lmax"].includes(l.slug),
      );
      const bundle = await fetchQualityLiveApis({
        locale: "en",
        symbol: "BTCUSD",
        assetClass: "crypto",
        lps,
      });

      expect(bundle.attempts.length).toBeGreaterThan(5);
      const okIds = bundle.attempts.filter((a) => a.ok).map((a) => a.id);
      // At least one public market source should succeed from this environment
      expect(
        okIds.some((id) =>
          ["coinbase-ticker", "coinbase-book", "coingecko"].includes(id),
        ),
      ).toBe(true);
      expect(bundle.market?.mid).toBeGreaterThan(1000);
      expect(bundle.candles?.bars.length).toBeGreaterThanOrEqual(100);
      expect(bundle.candles?.stats?.bars).toBeGreaterThanOrEqual(100);
      expect(bundle.attempts.some((a) => a.id === "history-candles" && a.ok)).toBe(true);

      for (const id of ["lp-fix", "lp-tca", "lp-lastlook", "lp-stress"]) {
        const gap = bundle.attempts.find((a) => a.id === id)!;
        expect(gap.ok).toBe(false);
        expect(gap.howToGet).toMatch(/Demo|UAT|paid|drop-copy|FIX|TCA|stress/i);
      }

      const line = marketSummaryLine(bundle.market, "en");
      expect(line).toMatch(/Public market|Coinbase/i);
    },
    45_000,
  );

  it(
    "fetches Frankfurter for EURUSD and states FX BBO unavailable",
    async () => {
      const bundle = await fetchQualityLiveApis({
        locale: "zh-CN",
        symbol: "EURUSD",
        assetClass: "fx",
        lps: SEED_LPS.slice(0, 2),
      });
      const frank = bundle.attempts.find((a) => a.id === "frankfurter");
      expect(frank?.ok).toBe(true);
      expect(bundle.market?.mid).toBeGreaterThan(0.5);
      expect(bundle.market?.mid).toBeLessThan(2);
      expect(bundle.candles?.bars.length).toBeGreaterThanOrEqual(100);
      expect(bundle.candles?.note || bundle.candles?.source).toMatch(/Frankfurter|ECB|合成|Synthetic/i);
      const bbo = bundle.attempts.find((a) => a.id === "fx-bbo")!;
      expect(bbo.ok).toBe(false);
      expect(bbo.howToGet).toMatch(/无法|FIX|bid\/ask/i);
    },
    30_000,
  );

  it(
    "fetches Coinbase spot for XAUUSD",
    async () => {
      const bundle = await fetchQualityLiveApis({
        locale: "en",
        symbol: "XAUUSD",
        assetClass: "metals",
        lps: [],
      });
      const ok = bundle.attempts.some(
        (a) => a.ok && (a.id === "coinbase-spot" || a.id === "coinbase-ticker"),
      );
      expect(ok).toBe(true);
      expect(bundle.market?.mid).toBeGreaterThan(500);
    },
    30_000,
  );

  it(
    "states market tick unavailable for indices with how-to-get",
    async () => {
      const bundle = await fetchQualityLiveApis({
        locale: "en",
        symbol: "US30",
        assetClass: "indices",
        lps: [],
      });
      const tick = bundle.attempts.find((a) => a.id === "market-tick")!;
      expect(tick.ok).toBe(false);
      expect(tick.howToGet).toBeTruthy();
      expect(bundle.market).toBeUndefined();
    },
    20_000,
  );

  it("wires live API into every quality step dataSources", async () => {
    const ranked = rankLpsForProduct(SEED_LPS, "BTCUSD", "en");
    const pool = ranked.rankings.filter((r) => r.offersProduct);
    const liveApi = await fetchQualityLiveApis({
      locale: "en",
      symbol: "BTCUSD",
      assetClass: "crypto",
      lps: pool.slice(0, 3).map((r) => r.lp),
    });
    const report = buildQualityReport({
      mode: "product",
      locale: "en",
      product: ranked.product,
      lps: pool.map((r) => r.lp),
      rankings: pool,
      liveApi,
    });

    expect(report.liveApi?.market?.mid).toBeGreaterThan(1000);
    for (const step of report.steps) {
      expect((step.dataSources?.length ?? 0) > 0).toBe(true);
      // Every step must either cite a successful live API or an explicit unavailable source
      const hasLiveOrGap = step.dataSources!.some(
        (d) =>
          (d.available && d.note) ||
          (!d.available && (d.howToGet?.length ?? 0) > 0),
      );
      expect(hasLiveOrGap).toBe(true);
    }

    const dataStep = report.steps.find((s) => s.id === "data")!;
    expect(report.liveApi?.candles?.bars.length).toBeGreaterThanOrEqual(100);
    const costStep = report.steps.find((s) => s.id === "cost")!;
    expect(costStep.charts!.some((c) => c.kind === "candles" && (c.candles?.length ?? 0) > 50)).toBe(
      true,
    );
    expect(dataStep.dataSources!.some((d) => d.id === "coinbase-ticker" && d.available)).toBe(
      true,
    );
    expect(dataStep.dataSources!.some((d) => d.id === "lp-fix" && !d.available && d.howToGet)).toBe(
      true,
    );
    expect(report.steps.every((s) => (s.dataSources ?? []).every((d) => Boolean(d.url)))).toBe(true);
    expect(
      report.metricsScorecard.metrics.every(
        (m) => m.links.length > 0 && m.links.every((l) => l.url.length > 0),
      ),
    ).toBe(true);
    expect(dataStep.analysis).toMatch(/real API|fetched|Public/i);

    const lastLook = report.steps.find((s) => s.id === "lastlook")!;
    expect(lastLook.details.some((d) => /Unavailable|无法获取/i.test(d))).toBe(true);

    const ds = liveAttemptToDataSource(liveApi.attempts.find((a) => a.ok)!);
    expect(ds.available).toBe(true);
    expect(ds.note).toBeTruthy();
  }, 60_000);
});
