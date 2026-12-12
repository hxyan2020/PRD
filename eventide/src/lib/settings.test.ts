import { describe, expect, it } from "vitest";
import {
  DEFAULT_OWNER_SETTINGS,
  normalizeGratitudeMorningDays,
  normalizeOwnerSettings,
  normalizeScoreWeights,
} from "./settings";

describe("normalizeScoreWeights", () => {
  it("keeps defaults for empty input", () => {
    expect(normalizeScoreWeights({})).toEqual(DEFAULT_OWNER_SETTINGS.scoreWeights);
  });

  it("clamps and rounds custom weights", () => {
    expect(
      normalizeScoreWeights({ must_do: 12.4, P0: 0, P1: 999, P2: "4", P3: null }),
    ).toEqual({ must_do: 12, P0: 1, P1: 100, P2: 4, P3: 1 });
  });
});

describe("normalizeGratitudeMorningDays", () => {
  it("clamps morning durations", () => {
    expect(normalizeGratitudeMorningDays({ P0: 40, P1: 0, P4: 500 })).toMatchObject({
      P0: 40,
      P1: 1,
      P4: 365,
    });
  });
});

describe("normalizeOwnerSettings", () => {
  it("merges partial updates onto defaults", () => {
    const next = normalizeOwnerSettings({
      scoreWeights: { P0: 9 },
      gratitudeMorningDays: { P2: 10 },
    });
    expect(next.scoreWeights.P0).toBe(9);
    expect(next.scoreWeights.must_do).toBe(10);
    expect(next.gratitudeMorningDays.P2).toBe(10);
    expect(next.gratitudeMorningDays.P0).toBe(28);
  });
});
