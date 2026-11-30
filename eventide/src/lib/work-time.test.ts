import { describe, expect, it } from "vitest";
import {
  formatDuration,
  liveTotalMs,
  workTimeBand,
  WORK_GREEN_MS,
  WORK_YELLOW_MS,
} from "./work-time";

describe("workTimeBand", () => {
  it("marks ≤4h green, >4h yellow, >6h red", () => {
    expect(workTimeBand(0)).toBe("green");
    expect(workTimeBand(WORK_GREEN_MS)).toBe("green");
    expect(workTimeBand(WORK_GREEN_MS + 1)).toBe("yellow");
    expect(workTimeBand(WORK_YELLOW_MS)).toBe("yellow");
    expect(workTimeBand(WORK_YELLOW_MS + 1)).toBe("red");
  });
});

describe("liveTotalMs", () => {
  it("adds open running segment", () => {
    const now = new Date("2026-11-30T10:00:00.000Z");
    const started = "2026-11-30T09:30:00.000Z";
    expect(
      liveTotalMs({
        accruedMs: 600_000,
        status: "running",
        segmentStartedAt: started,
        now,
      }),
    ).toBe(600_000 + 30 * 60 * 1000);
    expect(
      liveTotalMs({
        accruedMs: 600_000,
        status: "paused",
        segmentStartedAt: null,
        now,
      }),
    ).toBe(600_000);
  });
});

describe("formatDuration", () => {
  it("formats hh:mm:ss", () => {
    expect(formatDuration(0)).toBe("00:00:00");
    expect(formatDuration(3661000)).toBe("01:01:01");
  });
});
