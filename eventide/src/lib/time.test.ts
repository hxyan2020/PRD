import { describe, expect, it } from "vitest";
import { msUntilNextSgtMidnight, sgtDateString, sgtMinutesSinceMidnight } from "./time";

describe("sgtDateString", () => {
  it("uses Asia/Singapore calendar date (UTC+8)", () => {
    // 2026-11-30 15:30 UTC = 2026-11-30 23:30 SGT
    expect(sgtDateString(new Date("2026-11-30T15:30:00.000Z"))).toBe("2026-11-30");
    // 2026-11-30 16:00 UTC = 2026-12-01 00:00 SGT — new day
    expect(sgtDateString(new Date("2026-11-30T16:00:00.000Z"))).toBe("2026-12-01");
  });

  it("rolls at exactly 00:00 SGT after 23:59 SGT", () => {
    // 23:59:59.999 SGT = 15:59:59.999 UTC
    expect(sgtDateString(new Date("2026-11-30T15:59:59.999Z"))).toBe("2026-11-30");
    // 00:00:00.000 SGT next day = 16:00:00.000 UTC
    expect(sgtDateString(new Date("2026-11-30T16:00:00.000Z"))).toBe("2026-12-01");
  });
});

describe("msUntilNextSgtMidnight", () => {
  it("returns time until 00:00 SGT from mid-evening", () => {
    // 22:00 SGT on 30 Nov = 14:00 UTC → 2 hours until midnight SGT
    const at = new Date("2026-11-30T14:00:00.000Z");
    expect(msUntilNextSgtMidnight(at)).toBe(2 * 60 * 60 * 1000);
  });

  it("returns under one minute when just before 23:59→00:00 SGT", () => {
    // 23:59:30 SGT = 15:59:30 UTC → 30s until midnight
    const at = new Date("2026-11-30T15:59:30.000Z");
    expect(msUntilNextSgtMidnight(at)).toBe(30_000);
  });

  it("returns nearly a full day just after midnight SGT", () => {
    // 00:00:01 SGT = 16:00:01 UTC
    const at = new Date("2026-11-30T16:00:01.000Z");
    expect(msUntilNextSgtMidnight(at)).toBe(24 * 60 * 60 * 1000 - 1000);
  });
});

describe("sgtMinutesSinceMidnight", () => {
  it("reads 23:59 SGT as 1439 minutes", () => {
    expect(sgtMinutesSinceMidnight(new Date("2026-11-30T15:59:00.000Z"))).toBe(23 * 60 + 59);
  });

  it("reads 00:00 SGT as 0 minutes", () => {
    expect(sgtMinutesSinceMidnight(new Date("2026-11-30T16:00:00.000Z"))).toBe(0);
  });
});
