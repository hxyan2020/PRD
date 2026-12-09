import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import { buildQualityMetricsScorecard } from "@/lib/quality-metrics-scorecard";

describe("buildQualityMetricsScorecard", () => {
  it("covers all 8 execution metrics and marks live-only gaps", () => {
    const lps = SEED_LPS.filter((l) =>
      ["isprime", "finalto", "cmc-markets", "lmax"].includes(l.slug),
    );
    const card = buildQualityMetricsScorecard({
      locale: "zh-CN",
      product: "XAUUSD",
      session: "24/5",
      scoreKey: "gold",
      lps,
      offersBySlug: Object.fromEntries(lps.map((l) => [l.slug, true])),
    });
    expect(card.metrics).toHaveLength(8);
    expect(card.metrics.filter((m) => m.status === "unavailable").map((m) => m.id)).toEqual(
      expect.arrayContaining(["fill-ratio", "reject-rate", "slippage"]),
    );
    expect(card.metrics.find((m) => m.id === "latency")?.score).toBeGreaterThan(50);
    expect(card.dimensions.some((d) => d.weightPct > 0)).toBe(true);
    expect(card.weightedScore).toBeGreaterThan(0);
    expect(card.weightedScore).toBeLessThanOrEqual(100);
    // Every metric must expose real clickable data / acquisition links
    for (const m of card.metrics) {
      expect(m.links.length).toBeGreaterThan(0);
      expect(m.links.every((l) => l.url.length > 0 && l.label.length > 0)).toBe(true);
    }
    const fill = card.metrics.find((m) => m.id === "fill-ratio")!;
    expect(fill.links.some((l) => l.url.startsWith("http"))).toBe(true);
    expect(fill.links.some((l) => /isprime|finalto|cmc|lmax/i.test(l.url))).toBe(true);
  });
});
