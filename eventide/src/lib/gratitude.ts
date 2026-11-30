import { isBlankHtml } from "./rich-text";
import type { GratitudeSeverity, JournalEntry } from "./types";
import { addDays, daysBetween } from "./time";

export type GratitudeMorningDays = Record<GratitudeSeverity, number>;

/** Morning appearances after the evening you write it. */
export const DEFAULT_GRATITUDE_MORNING_DAYS: GratitudeMorningDays = {
  P0: 28,
  P1: 21,
  P2: 14,
  P3: 7,
  P4: 1,
};

/** @deprecated Prefer DEFAULT_GRATITUDE_MORNING_DAYS */
export const GRATITUDE_MORNING_DAYS = DEFAULT_GRATITUDE_MORNING_DAYS;

/** Ranks you can pick when writing gratitude (P4 kept in the type for older entries). */
export const GRATITUDE_SEVERITIES: GratitudeSeverity[] = ["P0", "P1", "P2", "P3"];

export function gratitudeMorningDays(
  severity: GratitudeSeverity,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): number {
  return days[severity];
}

/**
 * Active on mornings from the day after writing through `window` mornings.
 * Example: written 2026-11-30 evening as P0 → mornings 2026-12-01 … 2026-12-28.
 */
export function isGratitudeActiveOn(
  entryDate: string,
  severity: GratitudeSeverity,
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): boolean {
  const age = daysBetween(entryDate, today);
  const window = days[severity];
  return age >= 1 && age <= window;
}

/**
 * Cooling window = write day through the last morning-light day (inclusive).
 * Example: written 2026-11-30 as P0 → still cooling through 2026-12-28.
 */
export function isGratitudeInCoolingWindow(
  entryDate: string,
  severity: GratitudeSeverity,
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): boolean {
  const age = daysBetween(entryDate, today);
  const window = days[severity];
  return age >= 0 && age <= window;
}

export function isGratitudeExpired(
  entryDate: string,
  severity: GratitudeSeverity,
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): boolean {
  return daysBetween(entryDate, today) > days[severity];
}

export function gratitudeExpiresOn(
  entryDate: string,
  severity: GratitudeSeverity,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): string {
  return addDays(entryDate, days[severity]);
}

export function morningsRemaining(
  entryDate: string,
  severity: GratitudeSeverity,
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): number {
  if (!isGratitudeInCoolingWindow(entryDate, severity, today, days)) return 0;
  const age = daysBetween(entryDate, today);
  const window = days[severity];
  // Write day: all configured mornings are still ahead.
  if (age === 0) return window;
  return window - age + 1;
}

export type ActiveGratitude = JournalEntry & {
  mornings_remaining: number;
  expires_on: string;
  morning_days: number;
};

function annotateGratitude(
  entry: JournalEntry,
  today: string,
  days: GratitudeMorningDays,
): ActiveGratitude {
  return {
    ...entry,
    morning_days: days[entry.gratitude_severity],
    mornings_remaining: morningsRemaining(
      entry.entry_date,
      entry.gratitude_severity,
      today,
      days,
    ),
    expires_on: gratitudeExpiresOn(entry.entry_date, entry.gratitude_severity, days),
  };
}

function sortBySeverityThenRecent(a: ActiveGratitude, b: ActiveGratitude) {
  const sev = a.gratitude_severity.localeCompare(b.gratitude_severity);
  if (sev !== 0) return sev;
  return b.entry_date.localeCompare(a.entry_date);
}

/** Morning-light only (excludes the write-day evening). Used on Start. */
export function filterActiveGratitudes(
  entries: JournalEntry[],
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): ActiveGratitude[] {
  return entries
    .filter((e) => !isBlankHtml(e.gratitude_text))
    .filter((e) => isGratitudeActiveOn(e.entry_date, e.gratitude_severity, today, days))
    .map((e) => annotateGratitude(e, today, days))
    .sort(sortBySeverityThenRecent);
}

/** All saved gratitudes still inside the cooling window (includes tonight). */
export function filterCoolingGratitudes(
  entries: JournalEntry[],
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): ActiveGratitude[] {
  return entries
    .filter((e) => !isBlankHtml(e.gratitude_text))
    .filter((e) => isGratitudeInCoolingWindow(e.entry_date, e.gratitude_severity, today, days))
    .map((e) => annotateGratitude(e, today, days))
    .sort((a, b) => {
      const byDate = b.entry_date.localeCompare(a.entry_date);
      if (byDate !== 0) return byDate;
      return a.gratitude_severity.localeCompare(b.gratitude_severity);
    });
}

/** Gratitudes whose cooling window has ended. */
export function filterExpiredGratitudes(
  entries: JournalEntry[],
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): ActiveGratitude[] {
  return entries
    .filter((e) => !isBlankHtml(e.gratitude_text))
    .filter((e) => isGratitudeExpired(e.entry_date, e.gratitude_severity, today, days))
    .map((e) => annotateGratitude(e, today, days))
    .sort(sortByRecentCreated);
}

/** Every saved gratitude, newest first (by created_at, then entry_date). */
export function listAllGratitudes(
  entries: JournalEntry[],
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): ActiveGratitude[] {
  return entries
    .filter((e) => !isBlankHtml(e.gratitude_text))
    .map((e) => annotateGratitude(e, today, days))
    .sort(sortByRecentCreated);
}

function sortByRecentCreated(a: ActiveGratitude, b: ActiveGratitude) {
  const byCreated = String(b.created_at ?? "").localeCompare(String(a.created_at ?? ""));
  if (byCreated !== 0) return byCreated;
  const byDate = b.entry_date.localeCompare(a.entry_date);
  if (byDate !== 0) return byDate;
  return a.gratitude_severity.localeCompare(b.gratitude_severity);
}

/** Look back far enough to cover the longest configured window. */
export function gratitudeLookbackStart(
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): string {
  const maxDays = Math.max(...Object.values(days), DEFAULT_GRATITUDE_MORNING_DAYS.P0);
  return addDays(today, -maxDays);
}
