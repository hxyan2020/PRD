import { describe, expect, it } from "vitest";
import {
  activeWeeklyReportFriday,
  formatWeeklyNotificationBody,
  homeWeeklyDismissKey,
  isWeeklySummaryWindow,
  mondayOfWeek,
  weekRangeEndingFriday,
  weekRangeForFriday,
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

describe("activeWeeklyReportFriday", () => {
  it("uses previous Friday before this week’s 17:00 push", () => {
    expect(activeWeeklyReportFriday("2026-11-30", 12 * 60)).toBe("2026-11-27"); // Mon
    expect(activeWeeklyReportFriday("2026-12-04", WEEKLY_SUMMARY_MINUTES - 1)).toBe("2026-11-27");
  });

  it("switches to this Friday at 17:00 and keeps it through the weekend", () => {
    expect(activeWeeklyReportFriday("2026-12-04", WEEKLY_SUMMARY_MINUTES)).toBe("2026-12-04");
    expect(activeWeeklyReportFriday("2026-12-06", 9 * 60)).toBe("2026-12-04");
  });
});

describe("weekRangeForFriday", () => {
  it("returns Mon–Fri for that Friday", () => {
    expect(weekRangeForFriday("2026-12-04")).toEqual({
      start: "2026-11-30",
      end: "2026-12-04",
    });
  });
});

describe("homeWeeklyDismissKey", () => {
  it("keys dismiss by Friday date", () => {
    expect(homeWeeklyDismissKey("2026-11-27")).toBe("eventide:home-weekly-dismissed:2026-11-27");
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
