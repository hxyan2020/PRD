import { describe, expect, it } from "vitest";
import {
  formatWeeklyNotificationBody,
  isWeeklySummaryWindow,
  mondayOfWeek,
  weekRangeEndingFriday,
  WEEKLY_SUMMARY_MINUTES,
} from "./weekly";

describe("mondayOfWeek", () => {
  it("returns Monday for mid-week and weekend dates", () => {
    expect(mondayOfWeek("2026-11-30")).toBe("2026-11-30"); // Mon
    expect(mondayOfWeek("2026-12-02")).toBe("2026-11-30"); // Wed
    expect(mondayOfWeek("2026-12-04")).toBe("2026-11-30"); // Fri
    expect(mondayOfWeek("2026-12-06")).toBe("2026-11-30"); // Sun
    expect(mondayOfWeek("2026-12-07")).toBe("2026-12-07"); // next Mon
  });
});

describe("weekRangeEndingFriday", () => {
  it("caps end at Friday once past mid-week", () => {
    expect(weekRangeEndingFriday("2026-12-02")).toEqual({
      start: "2026-11-30",
      end: "2026-12-02",
    });
    expect(weekRangeEndingFriday("2026-12-04")).toEqual({
      start: "2026-11-30",
      end: "2026-12-04",
    });
    expect(weekRangeEndingFriday("2026-12-06")).toEqual({
      start: "2026-11-30",
      end: "2026-12-04",
    });
  });
});

describe("isWeeklySummaryWindow", () => {
  it("is only Friday 17:00–17:19 SGT", () => {
    expect(isWeeklySummaryWindow(5, WEEKLY_SUMMARY_MINUTES)).toBe(true);
    expect(isWeeklySummaryWindow(5, WEEKLY_SUMMARY_MINUTES + 19)).toBe(true);
    expect(isWeeklySummaryWindow(5, WEEKLY_SUMMARY_MINUTES + 20)).toBe(false);
    expect(isWeeklySummaryWindow(5, WEEKLY_SUMMARY_MINUTES - 1)).toBe(false);
    expect(isWeeklySummaryWindow(4, WEEKLY_SUMMARY_MINUTES)).toBe(false);
  });
});

describe("formatWeeklyNotificationBody", () => {
  it("summarizes completed tasks and lodged gratitude", () => {
    expect(
      formatWeeklyNotificationBody({
        start: "2026-11-30",
        end: "2026-12-04",
        completedCount: 0,
        completedTitles: [],
        gratitudes: [],
      }),
    ).toBe("No tasks completed Mon–Fri. No gratitude lodged this week.");

    expect(
      formatWeeklyNotificationBody({
        start: "2026-11-30",
        end: "2026-12-04",
        completedCount: 2,
        completedTitles: ["A", "B"],
        gratitudes: [
          { entry_date: "2026-12-01", gratitude_text: "Quiet dinner", gratitude_severity: "P2" },
          { entry_date: "2026-12-02", gratitude_text: "Finished the brief", gratitude_severity: "P1" },
        ],
      }),
    ).toBe("2 tasks completed. 2 gratitudes: Quiet dinner · Finished the brief");
  });
});
