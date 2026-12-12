import { describe, expect, it } from "vitest";
import { SEED_LPS } from "@/lib/data/seed-lps";
import { LP_ZH } from "@/lib/data/lp-zh";
import { LP_OPTIMAL_REGIONS } from "@/lib/regions";

describe("expanded seed LPs", () => {
  it("includes new exchange and traditional candidates", () => {
    const slugs = new Set(SEED_LPS.map((l) => l.slug));
    for (const s of ["coinbase", "deribit", "kucoin", "mexc", "htx", "bitstamp", "cme", "sucden", "swissquote", "stonex", "equiti", "currenex", "cboe-fx", "marex", "b2c2", "wintermute", "cumberland", "primexm", "soft-fx", "ibkr", "starprime"]) {
      expect(slugs.has(s)).toBe(true);
      expect(LP_ZH[s]).toBeTruthy();
      expect(LP_OPTIMAL_REGIONS[s]?.length).toBeGreaterThan(0);
    }
  });

  it("imports STARPRIME from the XAUUSD quote-spread monitoring roster", () => {
    const star = SEED_LPS.find((l) => l.slug === "starprime");
    expect(star).toBeTruthy();
    expect(star!.usedByVantage).toBe(true);
    expect(star!.aliases.some((a) => /starprime|star prime/i.test(a))).toBe(true);
    expect(star!.notes).toMatch(/XAUUSD|spread|价差|priceSources/i);
    // HTX should still resolve the HUOBI market-source name from spread-monitor
    const htx = SEED_LPS.find((l) => l.slug === "htx")!;
    expect(htx.aliases.some((a) => a.toUpperCase() === "HUOBI")).toBe(true);
  });

  it("has unique ids/slugs and at least 40 LPs", () => {
    expect(SEED_LPS.length).toBeGreaterThanOrEqual(40);
    const ids = SEED_LPS.map((l) => l.id);
    const slugs = SEED_LPS.map((l) => l.slug);
    expect(new Set(ids).size).toBe(ids.length);
    expect(new Set(slugs).size).toBe(slugs.length);
  });
});
