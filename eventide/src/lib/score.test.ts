import { describe, expect, it } from "vitest";
import { computeDailyScore, scoreBand, taskWeight } from "./score";
import type { Task } from "./types";

function task(partial: Partial<Task> & Pick<Task, "id" | "title" | "severity">): Task {
  return {
    owner_key: "t",
    kind: "work_learn",
    due_date: "2026-11-30",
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
  it("returns 100 green when nothing is due", () => {
    const result = computeDailyScore([], "2026-11-30", toSgt);
    expect(result).toMatchObject({ score: 100, band: "green", possible: 0 });
  });

  it("scores by severity weights as tasks complete", () => {
    const openP0 = task({ id: "1", title: "P0", severity: "P0", status: "open" });
    const openP3 = task({ id: "2", title: "P3", severity: "P3", status: "open" });
    // only P3 done → 1/(8+1) ≈ 11 → red
    const mid = computeDailyScore(
      [
        openP0,
        {
          ...openP3,
          status: "done",
          finished_at: "2026-11-30T02:00:00.000Z",
        },
      ],
      "2026-11-30",
      toSgt,
    );
    expect(mid.score).toBe(11);
    expect(mid.band).toBe("red");

    // both done → 100 green
    const done = computeDailyScore(
      [
        { ...openP0, status: "done", finished_at: "2026-11-30T03:00:00.000Z" },
        { ...openP3, status: "done", finished_at: "2026-11-30T02:00:00.000Z" },
      ],
      "2026-11-30",
      toSgt,
    );
    expect(done.score).toBe(100);
    expect(done.band).toBe("green");
  });

  it("lands in yellow for partial high-severity completion", () => {
    // must(10) done + P0(8) open → 10/18 ≈ 56 red; must+P1 done + P2 open → 15/18 ≈ 83 yellow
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
        task({
          id: "p1",
          title: "p1",
          severity: "P1",
          status: "done",
          finished_at: "2026-11-30T01:30:00.000Z",
        }),
        task({ id: "p2", title: "p2", severity: "P2", status: "open" }),
      ],
      "2026-11-30",
      toSgt,
    );
    expect(result.score).toBe(83);
    expect(result.band).toBe("yellow");
  });
});
