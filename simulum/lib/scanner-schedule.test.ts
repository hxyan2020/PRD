import { describe, expect, it } from "vitest";
import {
  getNextDailyScanAt,
  getTodaysDailyScanMs,
  isDailyScanDue,
} from "@/lib/scanner";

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
    expect(new Date(getNextDailyScanAt(now)).getTime()).toBeGreaterThan(
      now.getTime(),
    );
  });
});

describe("isDailyScanDue", () => {
  it("is false before today's 07:00 SGT", () => {
    const now = new Date("2026-11-28T22:30:00.000Z"); // 06:30 SGT
    expect(isDailyScanDue(null, now)).toBe(false);
    expect(isDailyScanDue("2026-11-27T23:00:00.000Z", now)).toBe(false);
  });

  it("is true after 07:00 SGT when no prior scan exists", () => {
    const now = new Date("2026-11-28T23:05:00.000Z"); // 07:05 SGT
    expect(isDailyScanDue(null, now)).toBe(true);
  });

  it("is true after 07:00 SGT when last scan was before today's window", () => {
    const now = new Date("2026-11-28T23:05:00.000Z"); // 07:05 SGT
    expect(isDailyScanDue("2026-11-27T23:00:00.000Z", now)).toBe(true);
  });

  it("is false when last scan already covered today's window", () => {
    const now = new Date("2026-11-28T23:30:00.000Z"); // 07:30 SGT
    expect(isDailyScanDue("2026-11-28T23:01:00.000Z", now)).toBe(false);
  });

  it("aligns today's window with getTodaysDailyScanMs", () => {
    const now = new Date("2026-11-28T23:05:00.000Z");
    expect(getTodaysDailyScanMs(now)).toBe(
      new Date("2026-11-28T23:00:00.000Z").getTime(),
    );
  });
});
