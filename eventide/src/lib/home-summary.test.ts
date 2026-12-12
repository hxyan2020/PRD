import { describe, expect, it } from "vitest";
import {
  aggregateCategories,
  buildDaySummaryPoint,
  buildProgressSummaryPoints,
  buildSummaryDayPoint,
  buildWeekSummaryPoints,
  dayMetricBars,
  filterFinishedByProgressRange,
  maxFinishedCount,
  maxScore,
  progressRangeBounds,
} from "./home-summary";
import type { ScoreJournalEntry } from "./score-history";
import type { Task } from "./types";
import type { WorkTimeJournalEntry } from "./work-time";

function task(partial: Partial<Task> & Pick<Task, "id" | "due_date">): Task {
  return {
    owner_key: "o",
    kind: "work",
    title: partial.title ?? partial.id,
    severity: "P2",
    due_time: null,
    postpone_count: 0,
    must_do: false,
    is_backlog: false,
    before_work: false,
    status: "open",
    journal_entry_id: null,
    recurrence: "none",
    repeat_date: null,
    series_id: null,
    created_at: "2026-11-30T01:00:00.000Z",
    finished_at: null,
    updated_at: "2026-11-30T01:00:00.000Z",
    ...partial,
  };
}

function score(partial: Partial<ScoreJournalEntry> & Pick<ScoreJournalEntry, "score_date">): ScoreJournalEntry {
  return {
    id: `s-${partial.score_date}`,
    owner_key: "o",
    score: 0,
    band: "green",
    earned: 0,
    possible: 0,
    completed_count: 0,
    open_count: 0,
    created_at: "2026-11-30T01:00:00.000Z",
    updated_at: "2026-11-30T01:00:00.000Z",
    ...partial,
  };
}

function work(partial: Partial<WorkTimeJournalEntry> & Pick<WorkTimeJournalEntry, "work_date">): WorkTimeJournalEntry {
  return {
    id: `w-${partial.work_date}`,
    owner_key: "o",
    total_ms: 0,
    band: "green",
    created_at: "2026-11-30T01:00:00.000Z",
    updated_at: "2026-11-30T01:00:00.000Z",
    ...partial,
  };
}

describe("home-summary", () => {
  it("builds a day point from finished tasks, score, and work", () => {
    const finished = [
      task({
        id: "a",
        due_date: "2026-12-02",
        kind: "work",
        status: "done",
        finished_at: "2026-12-02T04:00:00.000Z",
      }),
      task({
        id: "b",
        due_date: "2026-12-02",
        kind: "home",
        status: "done",
        finished_at: "2026-12-02T05:00:00.000Z",
      }),
      task({
        id: "other-day",
        due_date: "2026-12-01",
        status: "done",
        finished_at: "2026-12-01T04:00:00.000Z",
      }),
    ];
    const point = buildSummaryDayPoint(
      "2026-12-02",
      finished,
      [score({ score_date: "2026-12-02", score: 72, earned: 9, possible: 12, completed_count: 2, open_count: 1 })],
      [work({ work_date: "2026-12-02", total_ms: 90 * 60 * 1000 })],
    );
    expect(point.weekday).toBe("Wed");
    expect(point.score).toBe(72);
    expect(point.earned).toBe(9);
    expect(point.possible).toBe(12);
    expect(point.finishedCount).toBe(2);
    expect(point.workMs).toBe(90 * 60 * 1000);
    expect(point.categories.map((c) => c.slug)).toEqual(["home", "work"]);
    expect(point.categories.find((c) => c.slug === "work")?.count).toBe(1);
  });

  it("builds Mon→today week points ending Friday window", () => {
    // Wed 2026-12-02 → Mon 30 Nov … Wed 2 Dec
    const points = buildWeekSummaryPoints(
      [
        task({
          id: "mon",
          due_date: "2026-11-30",
          status: "done",
          finished_at: "2026-11-30T04:00:00.000Z",
        }),
        task({
          id: "wed",
          due_date: "2026-12-02",
          status: "done",
          finished_at: "2026-12-02T04:00:00.000Z",
        }),
      ],
      [score({ score_date: "2026-11-30", score: 40 }), score({ score_date: "2026-12-02", score: 80 })],
      [work({ work_date: "2026-12-02", total_ms: 3_600_000 })],
      "2026-12-02",
    );
    expect(points.map((p) => p.date)).toEqual(["2026-11-30", "2026-12-01", "2026-12-02"]);
    expect(points[0].finishedCount).toBe(1);
    expect(points[0].score).toBe(40);
    expect(points[1].finishedCount).toBe(0);
    expect(points[2].score).toBe(80);
    expect(points[2].workMs).toBe(3_600_000);
  });

  it("exposes day metric bars with capped ratios", () => {
    const point = buildDaySummaryPoint(
      [
        task({
          id: "1",
          due_date: "2026-12-02",
          status: "done",
          finished_at: "2026-12-02T04:00:00.000Z",
        }),
      ],
      [score({ score_date: "2026-12-02", score: 150 })],
      [work({ work_date: "2026-12-02", total_ms: 10 * 60 * 60 * 1000 })],
      "2026-12-02",
    );
    const bars = dayMetricBars(point);
    expect(bars.map((b) => b.key)).toEqual(["score", "tasks", "work"]);
    expect(bars[0].ratio).toBe(1);
    expect(bars[0].display).toBe("150");
    expect(bars[2].display).toBe("10.0h");
    expect(bars[2].ratio).toBe(1);
  });

  it("aggregates categories across day points", () => {
    const points = buildWeekSummaryPoints(
      [
        task({
          id: "w1",
          due_date: "2026-11-30",
          kind: "work",
          status: "done",
          finished_at: "2026-11-30T04:00:00.000Z",
        }),
        task({
          id: "w2",
          due_date: "2026-12-02",
          kind: "work",
          status: "done",
          finished_at: "2026-12-02T04:00:00.000Z",
        }),
        task({
          id: "h1",
          due_date: "2026-12-02",
          kind: "home",
          status: "done",
          finished_at: "2026-12-02T05:00:00.000Z",
        }),
      ],
      [],
      [],
      "2026-12-02",
    );
    expect(aggregateCategories(points)).toEqual([
      { slug: "work", count: 2 },
      { slug: "home", count: 1 },
    ]);
  });

  it("computes chart max helpers", () => {
    const points = [
      buildSummaryDayPoint("2026-12-01", [], [score({ score_date: "2026-12-01", score: 120 })], []),
      buildSummaryDayPoint(
        "2026-12-02",
        [
          task({
            id: "a",
            due_date: "2026-12-02",
            status: "done",
            finished_at: "2026-12-02T04:00:00.000Z",
          }),
          task({
            id: "b",
            due_date: "2026-12-02",
            status: "done",
            finished_at: "2026-12-02T05:00:00.000Z",
          }),
        ],
        [],
        [],
      ),
    ];
    expect(maxScore(points)).toBe(120);
    expect(maxFinishedCount(points)).toBe(2);
  });

  it("builds past-7-day and past-month continuous points ending today", () => {
    const finished = [
      task({
        id: "old",
        due_date: "2026-11-01",
        status: "done",
        finished_at: "2026-11-01T04:00:00.000Z",
      }),
      task({
        id: "recent",
        due_date: "2026-12-08",
        status: "done",
        finished_at: "2026-12-08T04:00:00.000Z",
      }),
    ];
    const seven = buildProgressSummaryPoints("7d", finished, [], [], "2026-12-11");
    expect(seven).toHaveLength(7);
    expect(seven[0].date).toBe("2026-12-05");
    expect(seven[6].date).toBe("2026-12-11");
    expect(seven.find((p) => p.date === "2026-12-08")?.finishedCount).toBe(1);

    const month = buildProgressSummaryPoints("30d", finished, [], [], "2026-12-11");
    expect(month).toHaveLength(30);
    expect(month[0].date).toBe("2026-11-12");
    expect(month[29].date).toBe("2026-12-11");
  });

  it("builds all-history from earliest data through today", () => {
    const finished = [
      task({
        id: "old",
        due_date: "2026-11-28",
        status: "done",
        finished_at: "2026-11-28T04:00:00.000Z",
      }),
    ];
    const scores = [score({ score_date: "2026-11-25", score: 50 })];
    const bounds = progressRangeBounds("all", finished, scores, [], "2026-12-02");
    expect(bounds).toEqual({ start: "2026-11-25", end: "2026-12-02" });

    const points = buildProgressSummaryPoints("all", finished, scores, [], "2026-12-02");
    expect(points[0].date).toBe("2026-11-25");
    expect(points[points.length - 1].date).toBe("2026-12-02");
    expect(points[0].score).toBe(50);
  });

  it("filters finished tasks by progress range", () => {
    const finished = [
      task({
        id: "in-window",
        due_date: "2026-12-09",
        status: "done",
        finished_at: "2026-12-09T04:00:00.000Z",
      }),
      task({
        id: "too-old",
        due_date: "2026-11-01",
        status: "done",
        finished_at: "2026-11-01T04:00:00.000Z",
      }),
    ];
    const filtered = filterFinishedByProgressRange(finished, "7d", [], [], "2026-12-11");
    expect(filtered.map((t) => t.id)).toEqual(["in-window"]);
  });
});
