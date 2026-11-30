import { plainTextFromHtml } from "./rich-text";
import { addDays } from "./time";

/** Minutes since midnight for the Friday weekly push (17:00 SGT). */
export const WEEKLY_SUMMARY_MINUTES = 17 * 60;

/** Monday (YYYY-MM-DD) of the SGT calendar week that contains `dateStr`. */
export function mondayOfWeek(dateStr: string): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d);
  const dow = new Date(utc).getUTCDay(); // 0 = Sun … 6 = Sat
  const daysFromMon = (dow + 6) % 7; // Mon = 0
  return addDays(dateStr, -daysFromMon);
}

/** Inclusive Mon–Fri (or Mon–today if before Friday) window for the week of `todaySgt`. */
export function weekRangeEndingFriday(todaySgt: string): { start: string; end: string } {
  const start = mondayOfWeek(todaySgt);
  const friday = addDays(start, 4);
  const end = todaySgt < friday ? todaySgt : friday;
  return { start, end };
}

/** Monday–Friday range whose Friday is `fridaySgt`. */
export function weekRangeForFriday(fridaySgt: string): { start: string; end: string } {
  return { start: addDays(fridaySgt, -4), end: fridaySgt };
}

/**
 * Friday (YYYY-MM-DD) for the week-review report that should surface on Home /
 * after the Friday 17:00 push: the most recent Friday whose 17:00 SGT has passed.
 */
export function activeWeeklyReportFriday(
  todaySgt: string,
  minutesSinceMidnight: number,
): string {
  const monday = mondayOfWeek(todaySgt);
  const friday = addDays(monday, 4);
  if (todaySgt > friday) return friday;
  if (todaySgt === friday && minutesSinceMidnight >= WEEKLY_SUMMARY_MINUTES) return friday;
  return addDays(friday, -7);
}

export function homeWeeklyDismissKey(fridaySgt: string): string {
  return `eventide:home-weekly-dismissed:${fridaySgt}`;
}

export type WeeklyGratitude = {
  entry_date: string;
  gratitude_text: string;
  gratitude_severity: string;
};

export type WeeklySummary = {
  start: string;
  end: string;
  completedCount: number;
  completedTitles: string[];
  gratitudes: WeeklyGratitude[];
};

/** Build a short browser-notification body for the Friday weekly push. */
export function formatWeeklyNotificationBody(summary: WeeklySummary): string {
  const taskPart =
    summary.completedCount === 0
      ? "No tasks completed Mon–Fri."
      : summary.completedCount === 1
        ? "1 task completed."
        : `${summary.completedCount} tasks completed.`;

  const texts = summary.gratitudes
    .map((g) => plainTextFromHtml(g.gratitude_text))
    .filter(Boolean);
  if (texts.length === 0) {
    return `${taskPart} No gratitude lodged this week.`;
  }

  const preview = texts
    .slice(0, 3)
    .map((t) => (t.length > 60 ? `${t.slice(0, 57)}…` : t))
    .join(" · ");
  const more = texts.length > 3 ? ` (+${texts.length - 3} more)` : "";
  const countLabel = texts.length === 1 ? "1 gratitude" : `${texts.length} gratitudes`;
  return `${taskPart} ${countLabel}: ${preview}${more}`;
}

export function isFridaySgt(weekday: number): boolean {
  return weekday === 5; // Date.getUTCDay() style, after shifting into SGT
}

export function isWeeklySummaryWindow(weekday: number, minutesSinceMidnight: number): boolean {
  return (
    isFridaySgt(weekday) &&
    minutesSinceMidnight >= WEEKLY_SUMMARY_MINUTES &&
    minutesSinceMidnight < WEEKLY_SUMMARY_MINUTES + 20
  );
}
