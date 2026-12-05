import { describe, expect, it } from "vitest";
import {
  dayMarkForDate,
  isRestDay,
  isWeekend,
  restDayInfo,
  singaporeHolidayName,
  weekdayFromDateString,
} from "./sg-calendar";

describe("sg-calendar", () => {
  it("treats Saturday and Sunday as weekends", () => {
    expect(isWeekend("2026-11-28")).toBe(true); // Sat
    expect(isWeekend("2026-11-29")).toBe(true); // Sun
    expect(isWeekend("2026-11-30")).toBe(false); // Mon
    expect(weekdayFromDateString("2026-11-30")).toBe(1);
  });

  it("recognises gazetted Singapore public holidays", () => {
    expect(singaporeHolidayName("2025-10-20")).toBe("Deepavali");
    expect(singaporeHolidayName("2025-05-03")).toBe("Polling Day");
    expect(singaporeHolidayName("2026-02-17")).toBe("Chinese New Year");
    expect(isRestDay("2025-08-09")).toBe(true);
  });

  it("includes Sunday→Monday substitutes", () => {
    expect(singaporeHolidayName("2026-06-01")).toBe("Vesak Day (observed)");
    expect(singaporeHolidayName("2027-02-08")).toBe("Chinese New Year (observed)");
    expect(isRestDay("2026-08-10")).toBe(true);
  });

  it("builds rest-day info for prompts", () => {
    const ph = restDayInfo("2025-12-25");
    expect(ph).toMatchObject({
      restDay: true,
      reason: "public_holiday",
      label: "Christmas Day",
      weekend: false,
    });
    const we = restDayInfo("2026-11-28");
    expect(we).toMatchObject({ restDay: true, reason: "weekend", label: "Saturday", weekend: true });
    expect(restDayInfo("2026-11-30").restDay).toBe(false);
  });

  it("marks days as Weekend or Singapore public holiday", () => {
    expect(dayMarkForDate("2026-11-28")).toMatchObject({
      kind: "weekend",
      mark: "Weekend",
      detail: "Saturday",
    });
    expect(dayMarkForDate("2025-12-25")).toMatchObject({
      kind: "public_holiday",
      mark: "Singapore public holiday",
      detail: "Christmas Day",
    });
    // Holiday on Saturday
    expect(dayMarkForDate("2025-08-09")).toMatchObject({
      kind: "public_holiday",
      mark: "Singapore public holiday",
      detail: "National Day",
      weekend: true,
    });
    expect(dayMarkForDate("2026-11-30")).toBeNull();
  });
});
