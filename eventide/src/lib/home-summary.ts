import { finishedSgtDate, filterFinishedByRange, type FinishedRange } from "./home-tasks";
import type { ScoreJournalEntry } from "./score-history";
import { mondayOfWeek, weekRangeEndingFriday } from "./weekly";
import { addDays, sgtDateString } from "./time";
import type { Task } from "./types";
import type { WorkTimeJournalEntry } from "./work-time";

/** Progress chart ranges on Home (Day tab removed). */
export type ProgressRange = "7d" | "30d" | "all";

export type CategoryCount = {
  slug: string;
  count: number;
};

export type SummaryDayPoint = {
  date: string;
  /** Short weekday label, e.g. Mon */
  weekday: string;
  score: number;
  earned: number;
  possible: number;
  journalCompleted: number;
  openCount: number;
  finishedCount: number;
  finishedTasks: Task[];
  workMs: number;
  categories: CategoryCount[];
};

function weekdayLabel(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-SG", {
    weekday: "short",
    timeZone: "UTC",
  });
}

function categoryCounts(tasks: Task[]): CategoryCount[] {
  const map = new Map<string, number>();
  for (const task of tasks) {
    const slug = task.kind || "other";
    map.set(slug, (map.get(slug) ?? 0) + 1);
  }
  return [...map.entries()]
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
}

function scoreForDate(
  scores: ScoreJournalEntry[],
  date: string,
): ScoreJournalEntry | null {
  return scores.find((s) => s.score_date === date) ?? null;
}

function workForDate(
  works: WorkTimeJournalEntry[],
  date: string,
): WorkTimeJournalEntry | null {
  return works.find((w) => w.work_date === date) ?? null;
}

export function buildSummaryDayPoint(
  date: string,
  finished: Task[],
  scores: ScoreJournalEntry[],
  works: WorkTimeJournalEntry[],
): SummaryDayPoint {
  const dayFinished = finished.filter((t) => finishedSgtDate(t) === date);
  const score = scoreForDate(scores, date);
  const work = workForDate(works, date);
  return {
    date,
    weekday: weekdayLabel(date),
    score: score?.score ?? 0,
    earned: score?.earned ?? 0,
    possible: score?.possible ?? 0,
    journalCompleted: score?.completed_count ?? dayFinished.length,
    openCount: score?.open_count ?? 0,
    finishedCount: dayFinished.length,
    finishedTasks: dayFinished,
    workMs: work?.total_ms ?? 0,
    categories: categoryCounts(dayFinished),
  };
}

/** Mon → end (today capped at Friday) points for the current week. */
export function buildWeekSummaryPoints(
  finished: Task[],
  scores: ScoreJournalEntry[],
  works: WorkTimeJournalEntry[],
  today = sgtDateString(),
): SummaryDayPoint[] {
  const { start, end } = weekRangeEndingFriday(today);
  return buildSummaryPointsBetween(start, end, finished, scores, works);
}

/** Single-day point (kept for tests / helpers). */
export function buildDaySummaryPoint(
  finished: Task[],
  scores: ScoreJournalEntry[],
  works: WorkTimeJournalEntry[],
  today = sgtDateString(),
): SummaryDayPoint {
  return buildSummaryDayPoint(today, finished, scores, works);
}

function earliestDataDate(
  finished: Task[],
  scores: ScoreJournalEntry[],
  works: WorkTimeJournalEntry[],
  today: string,
): string {
  let earliest = today;
  for (const task of finished) {
    const day = finishedSgtDate(task);
    if (day && day < earliest) earliest = day;
  }
  for (const entry of scores) {
    if (entry.score_date && entry.score_date < earliest) earliest = entry.score_date;
  }
  for (const entry of works) {
    if (entry.work_date && entry.work_date < earliest) earliest = entry.work_date;
  }
  return earliest;
}

/** Inclusive start/end for progress chart ranges. */
export function progressRangeBounds(
  range: ProgressRange,
  finished: Task[],
  scores: ScoreJournalEntry[],
  works: WorkTimeJournalEntry[],
  today = sgtDateString(),
): { start: string; end: string } {
  if (range === "7d") return { start: addDays(today, -6), end: today };
  if (range === "30d") return { start: addDays(today, -29), end: today };
  return { start: earliestDataDate(finished, scores, works, today), end: today };
}

export function buildSummaryPointsBetween(
  start: string,
  end: string,
  finished: Task[],
  scores: ScoreJournalEntry[],
  works: WorkTimeJournalEntry[],
): SummaryDayPoint[] {
  if (start > end) return [];
  const points: SummaryDayPoint[] = [];
  for (let cursor = start; cursor <= end; cursor = addDays(cursor, 1)) {
    points.push(buildSummaryDayPoint(cursor, finished, scores, works));
  }
  return points;
}

/** Continuous day points for the Home progress line chart. */
export function buildProgressSummaryPoints(
  range: ProgressRange,
  finished: Task[],
  scores: ScoreJournalEntry[],
  works: WorkTimeJournalEntry[],
  today = sgtDateString(),
): SummaryDayPoint[] {
  const { start, end } = progressRangeBounds(range, finished, scores, works, today);
  return buildSummaryPointsBetween(start, end, finished, scores, works);
}

export function filterFinishedByProgressRange(
  finished: Task[],
  range: ProgressRange,
  scores: ScoreJournalEntry[] = [],
  works: WorkTimeJournalEntry[] = [],
  today = sgtDateString(),
): Task[] {
  const { start, end } = progressRangeBounds(range, finished, scores, works, today);
  return finished.filter((task) => {
    const day = finishedSgtDate(task);
    if (!day) return false;
    return day >= start && day <= end;
  });
}

/** Metric bars for a single day (score / tasks / work hours). */
export type DayMetricKey = "score" | "tasks" | "work";

export type DayMetricBar = {
  key: DayMetricKey;
  label: string;
  /** 0–1 for bar height */
  ratio: number;
  display: string;
};

export function dayMetricBars(point: SummaryDayPoint): DayMetricBar[] {
  const workHours = point.workMs / (60 * 60 * 1000);
  return [
    {
      key: "score",
      label: "Score",
      ratio: Math.min(1, point.score / 100),
      display: String(point.score),
    },
    {
      key: "tasks",
      label: "Tasks",
      ratio: Math.min(1, point.finishedCount / Math.max(point.finishedCount, 5)),
      display: String(point.finishedCount),
    },
    {
      key: "work",
      label: "Work",
      ratio: Math.min(1, workHours / 8),
      display:
        workHours >= 1
          ? `${workHours.toFixed(1)}h`
          : point.workMs > 0
            ? `${Math.round(point.workMs / 60000)}m`
            : "0h",
    },
  ];
}

export function maxFinishedCount(points: SummaryDayPoint[]): number {
  return Math.max(1, ...points.map((p) => p.finishedCount));
}

export function maxScore(points: SummaryDayPoint[]): number {
  return Math.max(100, ...points.map((p) => p.score));
}

/** Roll up category counts across one or more day points (day or week summary). */
export function aggregateCategories(points: SummaryDayPoint[]): CategoryCount[] {
  const map = new Map<string, number>();
  for (const point of points) {
    for (const cat of point.categories) {
      map.set(cat.slug, (map.get(cat.slug) ?? 0) + cat.count);
    }
  }
  return [...map.entries()]
    .map(([slug, count]) => ({ slug, count }))
    .sort((a, b) => b.count - a.count || a.slug.localeCompare(b.slug));
}

/** Filter finished for the active range (used by lists beside charts). */
export function summaryFinished(
  finished: Task[],
  range: FinishedRange,
  today = sgtDateString(),
): Task[] {
  return filterFinishedByRange(finished, range, today);
}

export function weekStartLabel(today = sgtDateString()): string {
  return mondayOfWeek(today);
}
