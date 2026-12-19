import { describe, expect, it } from "vitest";
import { normalizeScoreRow } from "./score-history";

describe("normalizeScoreRow", () => {
  it("normalizes date and numeric fields", () => {
    const row = normalizeScoreRow({
      id: "a",
      owner_key: "o",
      score_date: "2026-11-29T00:00:00.000Z" as unknown as string,
      score: "72" as unknown as number,
      band: "yellow",
      earned: "10" as unknown as number,
      possible: "14" as unknown as number,
      completed_count: "2" as unknown as number,
      open_count: "1" as unknown as number,
      created_at: "2026-11-29T01:00:00.000Z",
      updated_at: "2026-11-29T02:00:00.000Z",
    });
    expect(row.score_date).toBe("2026-11-29");
    expect(row.score).toBe(72);
    expect(row.earned).toBe(10);
    expect(row.band).toBe("yellow");
  });
});
