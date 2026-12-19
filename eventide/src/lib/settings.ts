import {
  DEFAULT_GRATITUDE_MORNING_DAYS,
  type GratitudeMorningDays,
} from "./gratitude";
import { DEFAULT_SCORE_WEIGHTS, type ScoreWeights } from "./score";

export type OwnerSettings = {
  scoreWeights: ScoreWeights;
  gratitudeMorningDays: GratitudeMorningDays;
};

export const DEFAULT_OWNER_SETTINGS: OwnerSettings = {
  scoreWeights: { ...DEFAULT_SCORE_WEIGHTS },
  gratitudeMorningDays: { ...DEFAULT_GRATITUDE_MORNING_DAYS },
};

function asObject(value: unknown): Record<string, unknown> {
  if (typeof value === "string") {
    try {
      const parsed: unknown = JSON.parse(value);
      if (parsed && typeof parsed === "object" && !Array.isArray(parsed)) {
        return parsed as Record<string, unknown>;
      }
    } catch {
      return {};
    }
    return {};
  }
  if (value && typeof value === "object" && !Array.isArray(value)) {
    return value as Record<string, unknown>;
  }
  return {};
}

function clampInt(value: unknown, fallback: number, min: number, max: number): number {
  const n = typeof value === "number" ? value : Number(value);
  if (!Number.isFinite(n)) return fallback;
  return Math.max(min, Math.min(max, Math.round(n)));
}

export function normalizeScoreWeights(raw: unknown): ScoreWeights {
  const obj = asObject(raw);
  return {
    must_do: clampInt(obj.must_do, DEFAULT_SCORE_WEIGHTS.must_do, 1, 100),
    P0: clampInt(obj.P0, DEFAULT_SCORE_WEIGHTS.P0, 1, 100),
    P1: clampInt(obj.P1, DEFAULT_SCORE_WEIGHTS.P1, 1, 100),
    P2: clampInt(obj.P2, DEFAULT_SCORE_WEIGHTS.P2, 1, 100),
    P3: clampInt(obj.P3, DEFAULT_SCORE_WEIGHTS.P3, 1, 100),
  };
}

export function normalizeGratitudeMorningDays(raw: unknown): GratitudeMorningDays {
  const obj = asObject(raw);
  return {
    P0: clampInt(obj.P0, DEFAULT_GRATITUDE_MORNING_DAYS.P0, 1, 365),
    P1: clampInt(obj.P1, DEFAULT_GRATITUDE_MORNING_DAYS.P1, 1, 365),
    P2: clampInt(obj.P2, DEFAULT_GRATITUDE_MORNING_DAYS.P2, 1, 365),
    P3: clampInt(obj.P3, DEFAULT_GRATITUDE_MORNING_DAYS.P3, 1, 365),
    P4: clampInt(obj.P4, DEFAULT_GRATITUDE_MORNING_DAYS.P4, 1, 365),
  };
}

export function normalizeOwnerSettings(partial?: {
  scoreWeights?: unknown;
  gratitudeMorningDays?: unknown;
}): OwnerSettings {
  return {
    scoreWeights: normalizeScoreWeights(
      partial?.scoreWeights ?? DEFAULT_OWNER_SETTINGS.scoreWeights,
    ),
    gratitudeMorningDays: normalizeGratitudeMorningDays(
      partial?.gratitudeMorningDays ?? DEFAULT_OWNER_SETTINGS.gratitudeMorningDays,
    ),
  };
}
