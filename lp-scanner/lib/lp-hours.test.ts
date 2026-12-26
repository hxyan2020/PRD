import { describe, expect, it } from "vitest";
import { describeLpHours, formatLpHoursCell } from "@/lib/lp-hours";
import { SEED_LPS } from "@/lib/data/seed-lps";
import { rankExplanations } from "@/lib/rank";

describe("LP closed-session labels", () => {
  it("marks weekend close for 24/5 traditional LPs", () => {
    const finalto = SEED_LPS.find((l) => l.slug === "finalto")!;
    const s = describeLpHours(finalto, "zh-CN");
    expect(s.openShort).toBe("24/5");
    expect(s.closedShort).toMatch(/周末休市/);
    expect(s.closedDetail).toMatch(/周五|周日|假日/);
  });

  it("marks no fixed weekly close for 24/7 crypto LPs", () => {
    const binance = SEED_LPS.find((l) => l.slug === "binance")!;
    const s = describeLpHours(binance, "zh-CN");
    expect(s.openShort).toBe("24/7");
    expect(s.closedShort).toMatch(/无固定休市/);
  });

  it("exposes open+closed in every seed for table cells", () => {
    for (const lp of SEED_LPS) {
      const cell = formatLpHoursCell(lp, "en");
      expect(cell.open.length).toBeGreaterThan(0);
      expect(cell.closed.length).toBeGreaterThan(0);
      expect(cell.title).toMatch(/close|weekend|maintenance|holiday|continuous|Closed|No fixed/i);
    }
  });

  it("surfaces closed hours in ranking explanations", () => {
    const isprime = SEED_LPS.find((l) => l.slug === "isprime")!;
    const { reasons, liveNotes } = rankExplanations(isprime, "XAUUSD", "zh-CN");
    expect(reasons.join("\n")).toMatch(/休市/);
    expect(liveNotes.join("\n")).toMatch(/休市说明/);
  });
});
