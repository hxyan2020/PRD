import type { Severity, Task } from "./types";

/** Higher severity (and must-do) earns more toward the daily score. */
export type ScoreWeights = {
  must_do: number;
  P0: number;
  P1: number;
  P2: number;
  P3: number;
};

export const DEFAULT_SCORE_WEIGHTS: ScoreWeights = {
  must_do: 10,
  P0: 8,
  P1: 5,
  P2: 3,
  P3: 1,
};

/** @deprecated Prefer DEFAULT_SCORE_WEIGHTS — kept for older imports. */
export const SEVERITY_WEIGHTS: Record<Severity, number> = {
  P0: DEFAULT_SCORE_WEIGHTS.P0,
  P1: DEFAULT_SCORE_WEIGHTS.P1,
  P2: DEFAULT_SCORE_WEIGHTS.P2,
  P3: DEFAULT_SCORE_WEIGHTS.P3,
};

/** @deprecated Prefer DEFAULT_SCORE_WEIGHTS.must_do */
export const MUST_DO_WEIGHT = DEFAULT_SCORE_WEIGHTS.must_do;

export type ScoreBand = "red" | "yellow" | "green";

export type DailyScore = {
  score: number;
  band: ScoreBand;
  earned: number;
  possible: number;
  completedCount: number;
  openCount: number;
};

export function taskWeight(
  task: Pick<Task, "severity" | "must_do">,
  weights: ScoreWeights = DEFAULT_SCORE_WEIGHTS,
): number {
  if (task.must_do) return weights.must_do;
  return weights[task.severity] ?? weights.P2;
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
 * Empty plate → 0 (red). Bands: ≤60 red, 61–85 yellow, ≥86 green.
 */
export function computeDailyScore(
  tasks: Task[],
  todaySgt: string,
  toSgtDate: (iso: string) => string,
  weights: ScoreWeights = DEFAULT_SCORE_WEIGHTS,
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
    const w = taskWeight(task, weights);
    possible += w;
    if (task.status === "done") {
      earned += w;
      completedCount += 1;
    } else {
      openCount += 1;
    }
  }

  const score =
    possible === 0 ? 0 : Math.max(0, Math.min(100, Math.round((100 * earned) / possible)));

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
