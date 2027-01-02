import { describe, expect, it } from "vitest";
import { computeDailyScore, scoreBand, taskWeight } from "./score";
import type { Task } from "./types";

function task(partial: Partial<Task> & Pick<Task, "id" | "title" | "severity">): Task {
  return {
    owner_key: "t",
    kind: "work_learn",
    due_date: "2026-11-30",
    due_time: null,
    postpone_count: 0,
    must_do: false,
    before_work: false,
    is_backlog: false,
    status: "open",
    journal_entry_id: null,
    recurrence: "none",
    repeat_date: null,
    series_id: null,
    created_at: "2026-11-30T00:00:00.000Z",
    finished_at: null,
    updated_at: "2026-11-30T00:00:00.000Z",
    ...partial,
  };
}

const toSgt = (iso: string) => {
  const ms = Date.parse(iso) + 8 * 60 * 60 * 1000;
  const d = new Date(ms);
  const y = d.getUTCFullYear();
  const m = String(d.getUTCMonth() + 1).padStart(2, "0");
  const day = String(d.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${day}`;
};

describe("taskWeight", () => {
  it("weights must-do above P0", () => {
    expect(taskWeight({ severity: "P3", must_do: false })).toBe(1);
    expect(taskWeight({ severity: "P0", must_do: false })).toBe(8);
    expect(taskWeight({ severity: "P3", must_do: true })).toBe(10);
  });
});

describe("scoreBand", () => {
  it("maps ≤60 red, 61–85 yellow, ≥86 green", () => {
    expect(scoreBand(0)).toBe("red");
    expect(scoreBand(60)).toBe("red");
    expect(scoreBand(61)).toBe("yellow");
    expect(scoreBand(85)).toBe("yellow");
    expect(scoreBand(86)).toBe("green");
    expect(scoreBand(100)).toBe("green");
  });
});

describe("computeDailyScore", () => {
  it("returns 0 red when nothing is completed", () => {
    const result = computeDailyScore(
      [task({ id: "1", title: "open", severity: "P0", status: "open" })],
      "2026-11-30",
      toSgt,
    );
    expect(result).toMatchObject({
      score: 0,
      band: "red",
      earned: 0,
      possible: 8,
      openCount: 1,
      completedCount: 0,
    });
  });

  it("adds weight points for each completion — one task is not 100", () => {
    const onlyP1Done = computeDailyScore(
      [
        task({
          id: "1",
          title: "P1",
          severity: "P1",
          status: "done",
          finished_at: "2026-11-30T02:00:00.000Z",
        }),
      ],
      "2026-11-30",
      toSgt,
    );
    expect(onlyP1Done.score).toBe(5);
    expect(onlyP1Done.band).toBe("red");
    expect(onlyP1Done.earned).toBe(5);
    expect(onlyP1Done.possible).toBe(5);

    const p3DoneP0Open = computeDailyScore(
      [
        task({ id: "1", title: "P0", severity: "P0", status: "open" }),
        task({
          id: "2",
          title: "P3",
          severity: "P3",
          status: "done",
          finished_at: "2026-11-30T02:00:00.000Z",
        }),
      ],
      "2026-11-30",
      toSgt,
    );
    expect(p3DoneP0Open.score).toBe(1);
    expect(p3DoneP0Open.earned).toBe(1);
    expect(p3DoneP0Open.possible).toBe(9);
    expect(p3DoneP0Open.band).toBe("red");
  });

  it("sums completed weights and caps at 100", () => {
    const tasks = Array.from({ length: 12 }, (_, i) =>
      task({
        id: `m${i}`,
        title: `must ${i}`,
        severity: "P0",
        must_do: true,
        status: "done",
        finished_at: "2026-11-30T01:00:00.000Z",
      }),
    );
    // 12 × 10 = 120 → capped at 100 green
    const result = computeDailyScore(tasks, "2026-11-30", toSgt);
    expect(result.earned).toBe(120);
    expect(result.score).toBe(100);
    expect(result.band).toBe("green");
  });

  it("resets to 0 on the next SGT day after 23:59 (yesterday finishes no longer count)", () => {
    const yesterdayDone = task({
      id: "y",
      title: "done before midnight",
      severity: "P0",
      status: "done",
      // 23:30 SGT on 30 Nov = 15:30 UTC
      finished_at: "2026-11-30T15:30:00.000Z",
      due_date: "2026-11-30",
    });
    const onNov30 = computeDailyScore([yesterdayDone], "2026-11-30", toSgt);
    expect(onNov30.earned).toBe(8);
    expect(onNov30.score).toBe(8);

    // After 23:59 → 00:00 SGT on 1 Dec, same task must not count.
    const onDec1 = computeDailyScore([yesterdayDone], "2026-12-01", toSgt);
    expect(onDec1.earned).toBe(0);
    expect(onDec1.score).toBe(0);
    expect(onDec1.band).toBe("red");
  });

  it("reaches yellow when earned points cross 61", () => {
    // must(10) + 7×P0(8) done = 10+56 = 66
    const result = computeDailyScore(
      [
        task({
          id: "m",
          title: "must",
          severity: "P1",
          must_do: true,
          status: "done",
          finished_at: "2026-11-30T01:00:00.000Z",
        }),
        ...Array.from({ length: 7 }, (_, i) =>
          task({
            id: `p${i}`,
            title: `p0-${i}`,
            severity: "P0",
            status: "done",
            finished_at: "2026-11-30T01:30:00.000Z",
          }),
        ),
        task({ id: "still-open", title: "open", severity: "P2", status: "open" }),
      ],
      "2026-11-30",
      toSgt,
    );
    expect(result.earned).toBe(66);
    expect(result.score).toBe(66);
    expect(result.band).toBe("yellow");
    expect(result.possible).toBe(69);
  });
});
