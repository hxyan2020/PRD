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

export const GRATITUDE_SEVERITIES: GratitudeSeverity[] = ["P0", "P1", "P2", "P3", "P4"];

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
  if (!isGratitudeActiveOn(entryDate, severity, today, days)) return 0;
  const age = daysBetween(entryDate, today);
  return days[severity] - age + 1;
}

export type ActiveGratitude = JournalEntry & {
  mornings_remaining: number;
  expires_on: string;
  morning_days: number;
};

export function filterActiveGratitudes(
  entries: JournalEntry[],
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): ActiveGratitude[] {
  return entries
    .filter((e) => !isBlankHtml(e.gratitude_text))
    .filter((e) => isGratitudeActiveOn(e.entry_date, e.gratitude_severity, today, days))
    .map((e) => ({
      ...e,
      morning_days: days[e.gratitude_severity],
      mornings_remaining: morningsRemaining(e.entry_date, e.gratitude_severity, today, days),
      expires_on: gratitudeExpiresOn(e.entry_date, e.gratitude_severity, days),
    }))
    .sort((a, b) => {
      const sev = a.gratitude_severity.localeCompare(b.gratitude_severity);
      if (sev !== 0) return sev;
      return b.entry_date.localeCompare(a.entry_date);
    });
}

/** Look back far enough to cover the longest configured window. */
export function gratitudeLookbackStart(
  today: string,
  days: GratitudeMorningDays = DEFAULT_GRATITUDE_MORNING_DAYS,
): string {
  const maxDays = Math.max(...Object.values(days), DEFAULT_GRATITUDE_MORNING_DAYS.P0);
  return addDays(today, -maxDays);
}
