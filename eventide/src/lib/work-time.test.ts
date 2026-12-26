import { describe, expect, it } from "vitest";
import {
  addTimeToTimer,
  applyTimerAction,
  formatDuration,
  liveTotalMs,
  parseAddDurationMs,
  rollTimerToDate,
  subtractTimeFromTimer,
  workTimeBand,
  WORK_ADD_MAX_MS,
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

describe("applyTimerAction", () => {
  it("starts, pauses, and resumes using wall clock", () => {
    const t0 = new Date("2026-11-30T01:00:00.000Z");
    const started = applyTimerAction(
      {
        workDate: "2026-11-30",
        status: "stopped",
        accruedMs: 0,
        segmentStartedAt: null,
        totalMs: 0,
        band: "green",
      },
      "start",
      "2026-11-30",
      t0,
    );
    expect(started.status).toBe("running");
    expect(started.segmentStartedAt).toBe(t0.toISOString());

    const t1 = new Date("2026-11-30T01:10:00.000Z");
    const paused = applyTimerAction(started, "pause", "2026-11-30", t1);
    expect(paused.status).toBe("paused");
    expect(paused.accruedMs).toBe(10 * 60 * 1000);
    expect(paused.segmentStartedAt).toBeNull();

    const t2 = new Date("2026-11-30T01:15:00.000Z");
    const resumed = applyTimerAction(paused, "resume", "2026-11-30", t2);
    expect(resumed.status).toBe("running");
    expect(resumed.accruedMs).toBe(10 * 60 * 1000);
    expect(resumed.segmentStartedAt).toBe(t2.toISOString());
  });
});

describe("rollTimerToDate", () => {
  it("closes yesterday and opens a fresh day", () => {
    const now = new Date("2026-12-01T02:00:00.000Z");
    const { timer, closedDay } = rollTimerToDate(
      {
        workDate: "2026-11-30",
        status: "running",
        accruedMs: 3_600_000,
        segmentStartedAt: "2026-11-30T20:00:00.000Z",
        totalMs: 3_600_000,
        band: "green",
      },
      "2026-12-01",
      now,
    );
    expect(timer.workDate).toBe("2026-12-01");
    expect(timer.status).toBe("stopped");
    expect(timer.accruedMs).toBe(0);
    expect(closedDay?.workDate).toBe("2026-11-30");
    expect(closedDay?.totalMs).toBeGreaterThan(3_600_000);
  });
});

describe("addTimeToTimer", () => {
  it("adds duration and keeps the timer running", () => {
    const t0 = new Date("2026-11-30T01:00:00.000Z");
    const running = applyTimerAction(
      {
        workDate: "2026-11-30",
        status: "stopped",
        accruedMs: 0,
        segmentStartedAt: null,
        totalMs: 0,
        band: "green",
      },
      "start",
      "2026-11-30",
      t0,
    );
    const t1 = new Date("2026-11-30T01:05:00.000Z");
    const added = addTimeToTimer(running, 30 * 60 * 1000, "2026-11-30", t1);
    expect(added.status).toBe("running");
    expect(added.accruedMs).toBe(5 * 60 * 1000 + 30 * 60 * 1000);
    expect(added.segmentStartedAt).toBe(t1.toISOString());
    const t2 = new Date("2026-11-30T01:06:00.000Z");
    expect(
      liveTotalMs({
        accruedMs: added.accruedMs,
        status: added.status,
        segmentStartedAt: added.segmentStartedAt,
        now: t2,
      }),
    ).toBe(5 * 60 * 1000 + 30 * 60 * 1000 + 60_000);
  });

  it("caps a single add at 12 hours", () => {
    expect(parseAddDurationMs(20, 0)).toBe(WORK_ADD_MAX_MS);
    const now = new Date("2026-11-30T01:00:00.000Z");
    const added = addTimeToTimer(
      {
        workDate: "2026-11-30",
        status: "stopped",
        accruedMs: 0,
        segmentStartedAt: null,
        totalMs: 0,
        band: "green",
      },
      20 * 60 * 60 * 1000,
      "2026-11-30",
      now,
    );
    expect(added.accruedMs).toBe(WORK_ADD_MAX_MS);
    expect(added.status).toBe("running");
  });

  it("subtracts time and floors at zero while keeping the timer running", () => {
    const now = new Date("2026-11-30T02:00:00.000Z");
    const base = {
      workDate: "2026-11-30",
      status: "paused" as const,
      accruedMs: 90 * 60 * 1000,
      segmentStartedAt: null,
      totalMs: 90 * 60 * 1000,
      band: "green" as const,
    };
    const cut = subtractTimeFromTimer(base, 30 * 60 * 1000, "2026-11-30", now);
    expect(cut.status).toBe("running");
    expect(cut.accruedMs).toBe(60 * 60 * 1000);
    expect(cut.segmentStartedAt).toBe(now.toISOString());

    const floored = subtractTimeFromTimer(base, 3 * 60 * 60 * 1000, "2026-11-30", now);
    expect(floored.accruedMs).toBe(0);
    expect(floored.status).toBe("running");
  });
});
