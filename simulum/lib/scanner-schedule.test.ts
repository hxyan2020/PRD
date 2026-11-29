import { describe, expect, it } from "vitest";
import { getNextDailyScanAt } from "@/lib/scanner";

describe("getNextDailyScanAt", () => {
  it("returns today's 07:00 SGT when still earlier in the day", () => {
    // 2026-11-29 06:30 SGT = 2026-11-28 22:30 UTC
    const now = new Date("2026-11-28T22:30:00.000Z");
    expect(getNextDailyScanAt(now)).toBe("2026-11-28T23:00:00.000Z");
  });

  it("rolls to tomorrow after 07:00 SGT", () => {
    // 2026-11-29 15:16 SGT = 2026-11-29 07:16 UTC
    const now = new Date("2026-11-29T07:16:00.000Z");
    expect(getNextDailyScanAt(now)).toBe("2026-11-29T23:00:00.000Z");
  });

  it("is always in the future relative to now", () => {
    const now = new Date();
    expect(new Date(getNextDailyScanAt(now)).getTime()).toBeGreaterThan(now.getTime());
  });
});
