import type { Severity, Task } from "./types";

/** Higher severity (and must-do) earns more toward the daily score. */
export const SEVERITY_WEIGHTS: Record<Severity, number> = {
  P0: 8,
  P1: 5,
  P2: 3,
  P3: 1,
};

export const MUST_DO_WEIGHT = 10;

export type ScoreBand = "red" | "yellow" | "green";

export type DailyScore = {
  score: number;
  band: ScoreBand;
  earned: number;
  possible: number;
  completedCount: number;
  openCount: number;
};

export function taskWeight(task: Pick<Task, "severity" | "must_do">): number {
  if (task.must_do) return MUST_DO_WEIGHT;
  return SEVERITY_WEIGHTS[task.severity] ?? SEVERITY_WEIGHTS.P2;
}

function finishedSgtDate(
  finishedAt: string | Date | null | undefined,
  toSgtDate: (iso: string) => string,
): string | null {
  if (!finishedAt) return null;
  const iso = typeof finishedAt === "string" ? finishedAt : finishedAt.toISOString();
  if (!iso) return null;
  return toSgtDate(iso);
}

/**
 * Daily score = severity-weighted completed today ÷ (due/must open today + completed today).
 * Empty plate → 100 (green). Bands: ≤60 red, 61–85 yellow, ≥86 green.
 */
export function computeDailyScore(
  tasks: Task[],
  todaySgt: string,
  toSgtDate: (iso: string) => string,
): DailyScore {
  const eligible = tasks.filter((task) => {
    const finishedDay = finishedSgtDate(task.finished_at, toSgtDate);
    if (task.status === "done" && finishedDay === todaySgt) return true;
    if (task.status !== "open") return false;
    if (task.must_do) return true;
    if (task.is_backlog) return false;
    return String(task.due_date).slice(0, 10) <= todaySgt;
  });

  let earned = 0;
  let possible = 0;
  let completedCount = 0;
  let openCount = 0;

  for (const task of eligible) {
    const w = taskWeight(task);
    possible += w;
    if (task.status === "done") {
      earned += w;
      completedCount += 1;
    } else {
      openCount += 1;
    }
  }

  const score =
    possible === 0 ? 100 : Math.max(0, Math.min(100, Math.round((100 * earned) / possible)));

  return {
    score,
    band: scoreBand(score),
    earned,
    possible,
    completedCount,
    openCount,
  };
}

export function scoreBand(score: number): ScoreBand {
  if (score <= 60) return "red";
  if (score <= 85) return "yellow";
  return "green";
}
