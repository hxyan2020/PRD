import { describe, expect, it } from "vitest";
import { firstDueOnOrAfter, nextDueDate, parseRecurrence, recurrenceLabel } from "./recurrence";

describe("parseRecurrence", () => {
  it("accepts daily weekly monthly", () => {
    expect(parseRecurrence("daily")).toBe("daily");
    expect(parseRecurrence("WEEKLY")).toBe("weekly");
    expect(parseRecurrence("monthly")).toBe("monthly");
    expect(parseRecurrence("nope")).toBe("none");
  });
});

describe("firstDueOnOrAfter", () => {
  it("daily uses repeat date when still ahead", () => {
    expect(firstDueOnOrAfter("2026-11-30", "daily", "2026-12-02")).toBe("2026-12-02");
    expect(firstDueOnOrAfter("2026-12-05", "daily", "2026-12-02")).toBe("2026-12-05");
  });

  it("weekly lands on matching weekday", () => {
    // 2026-11-30 is Monday; repeat_date Wednesday 2026-12-02
    expect(firstDueOnOrAfter("2026-11-30", "weekly", "2026-12-02")).toBe("2026-12-02");
    expect(firstDueOnOrAfter("2026-12-03", "weekly", "2026-12-02")).toBe("2026-12-09");
  });

  it("monthly clamps short months", () => {
    expect(firstDueOnOrAfter("2026-01-31", "monthly", "2026-01-31")).toBe("2026-01-31");
    expect(firstDueOnOrAfter("2026-02-01", "monthly", "2026-01-31")).toBe("2026-02-28");
  });
});

describe("nextDueDate", () => {
  it("advances daily weekly monthly", () => {
    expect(nextDueDate("2026-11-30", "daily", "2026-11-01")).toBe("2026-12-01");
    expect(nextDueDate("2026-12-02", "weekly", "2026-12-02")).toBe("2026-12-09");
    expect(nextDueDate("2026-01-31", "monthly", "2026-01-31")).toBe("2026-02-28");
  });
});

describe("recurrenceLabel", () => {
  it("describes patterns", () => {
    expect(recurrenceLabel("daily", "2026-11-30")).toContain("daily");
    expect(recurrenceLabel("weekly", "2026-11-30")).toContain("Monday");
    expect(recurrenceLabel("monthly", "2026-11-15")).toContain("day 15");
  });
});
