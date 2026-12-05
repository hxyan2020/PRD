import {
  filterActiveGratitudes,
  filterCoolingGratitudes,
  filterExpiredGratitudes,
  gratitudeExpiresOn,
  isGratitudeActiveOn,
  isGratitudeExpired,
  isGratitudeInCoolingWindow,
  listAllGratitudes,
  morningsRemaining,
} from "./gratitude";
import type { JournalEntry } from "./types";

function entry(partial: Partial<JournalEntry> & Pick<JournalEntry, "entry_date" | "gratitude_severity" | "gratitude_text">): JournalEntry {
  return {
    id: partial.id ?? "1",
    owner_key: "production:user:dev",
    work_text: "",
    finance_text: "",
    created_at: "",
    updated_at: "",
    ...partial,
  };
}

describe("gratitude morning windows", () => {
  it("P0 is active for 28 mornings starting the day after writing", () => {
    expect(isGratitudeActiveOn("2026-11-30", "P0", "2026-11-30")).toBe(false);
    expect(isGratitudeActiveOn("2026-11-30", "P0", "2026-12-01")).toBe(true);
    expect(isGratitudeActiveOn("2026-11-30", "P0", "2026-12-28")).toBe(true);
    expect(isGratitudeActiveOn("2026-11-30", "P0", "2026-12-29")).toBe(false);
    expect(gratitudeExpiresOn("2026-11-30", "P0")).toBe("2026-12-28");
  });

  it("cooling window includes the write day through the last morning", () => {
    expect(isGratitudeInCoolingWindow("2026-11-30", "P0", "2026-11-30")).toBe(true);
    expect(isGratitudeInCoolingWindow("2026-11-30", "P0", "2026-12-28")).toBe(true);
    expect(isGratitudeInCoolingWindow("2026-11-30", "P0", "2026-12-29")).toBe(false);
    expect(isGratitudeExpired("2026-11-30", "P0", "2026-12-29")).toBe(true);
    expect(morningsRemaining("2026-11-30", "P0", "2026-11-30")).toBe(28);
  });

  it("scales P1/P2/P3/P4 to 21/14/7/1 mornings", () => {
    expect(isGratitudeActiveOn("2026-11-30", "P1", "2026-12-21")).toBe(true);
    expect(isGratitudeActiveOn("2026-11-30", "P1", "2026-12-22")).toBe(false);
    expect(isGratitudeActiveOn("2026-11-30", "P2", "2026-12-14")).toBe(true);
    expect(isGratitudeActiveOn("2026-11-30", "P3", "2026-12-07")).toBe(true);
    expect(isGratitudeActiveOn("2026-11-30", "P4", "2026-12-01")).toBe(true);
    expect(isGratitudeActiveOn("2026-11-30", "P4", "2026-12-02")).toBe(false);
  });

  it("filters and ranks active morning gratitudes by severity", () => {
    const today = "2026-12-05";
    const active = filterActiveGratitudes(
      [
        entry({ id: "a", entry_date: "2026-11-30", gratitude_severity: "P4", gratitude_text: "gone" }),
        entry({ id: "b", entry_date: "2026-12-01", gratitude_severity: "P0", gratitude_text: "deep" }),
        entry({ id: "c", entry_date: "2026-12-02", gratitude_severity: "P2", gratitude_text: "steady" }),
        entry({ id: "d", entry_date: "2026-12-04", gratitude_severity: "P1", gratitude_text: "warm" }),
      ],
      today,
    );
    expect(active.map((e) => e.id)).toEqual(["b", "d", "c"]);
    expect(morningsRemaining("2026-12-01", "P0", today)).toBe(25);
  });

  it("splits cooling vs expired lists for Gratitude / Finished pages", () => {
    const today = "2026-12-05";
    const rows = [
      entry({ id: "tonight", entry_date: "2026-12-05", gratitude_severity: "P3", gratitude_text: "now" }),
      entry({ id: "warm", entry_date: "2026-12-04", gratitude_severity: "P1", gratitude_text: "warm" }),
      entry({ id: "gone", entry_date: "2026-11-20", gratitude_severity: "P4", gratitude_text: "old" }),
    ];
    expect(filterCoolingGratitudes(rows, today).map((e) => e.id)).toEqual(["tonight", "warm"]);
    expect(filterExpiredGratitudes(rows, today).map((e) => e.id)).toEqual(["gone"]);
  });

  it("lists all gratitudes newest-first by created_at", () => {
    const today = "2026-12-05";
    const rows = [
      entry({
        id: "older",
        entry_date: "2026-12-04",
        gratitude_severity: "P1",
        gratitude_text: "a",
        created_at: "2026-12-04T10:00:00.000Z",
      }),
      entry({
        id: "newer",
        entry_date: "2026-12-05",
        gratitude_severity: "P2",
        gratitude_text: "b",
        created_at: "2026-12-05T12:00:00.000Z",
      }),
      entry({
        id: "gone",
        entry_date: "2026-11-20",
        gratitude_severity: "P4",
        gratitude_text: "c",
        created_at: "2026-11-20T08:00:00.000Z",
      }),
    ];
    expect(listAllGratitudes(rows, today).map((e) => e.id)).toEqual(["newer", "older", "gone"]);
  });
});
