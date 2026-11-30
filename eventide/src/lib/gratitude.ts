import { isBlankHtml } from "./rich-text";
import type { GratitudeSeverity, JournalEntry } from "./types";
import { addDays, daysBetween } from "./time";

/** Morning appearances after the evening you write it. */
export const GRATITUDE_MORNING_DAYS: Record<GratitudeSeverity, number> = {
  P0: 28,
  P1: 21,
  P2: 14,
  P3: 7,
  P4: 1,
};

export const GRATITUDE_SEVERITIES: GratitudeSeverity[] = ["P0", "P1", "P2", "P3", "P4"];

export function gratitudeMorningDays(severity: GratitudeSeverity): number {
  return GRATITUDE_MORNING_DAYS[severity];
}

/**
 * Active on mornings from the day after writing through `window` mornings.
 * Example: written 2026-11-30 evening as P0 → mornings 2026-12-01 … 2026-12-28.
 */
export function isGratitudeActiveOn(entryDate: string, severity: GratitudeSeverity, today: string): boolean {
  const age = daysBetween(entryDate, today);
  const window = GRATITUDE_MORNING_DAYS[severity];
  return age >= 1 && age <= window;
}

export function gratitudeExpiresOn(entryDate: string, severity: GratitudeSeverity): string {
  return addDays(entryDate, GRATITUDE_MORNING_DAYS[severity]);
}

export function morningsRemaining(entryDate: string, severity: GratitudeSeverity, today: string): number {
  if (!isGratitudeActiveOn(entryDate, severity, today)) return 0;
  const age = daysBetween(entryDate, today);
  return GRATITUDE_MORNING_DAYS[severity] - age + 1;
}

export type ActiveGratitude = JournalEntry & {
  mornings_remaining: number;
  expires_on: string;
  morning_days: number;
};

export function filterActiveGratitudes(entries: JournalEntry[], today: string): ActiveGratitude[] {
  return entries
    .filter((e) => !isBlankHtml(e.gratitude_text))
    .filter((e) => isGratitudeActiveOn(e.entry_date, e.gratitude_severity, today))
    .map((e) => ({
      ...e,
      morning_days: GRATITUDE_MORNING_DAYS[e.gratitude_severity],
      mornings_remaining: morningsRemaining(e.entry_date, e.gratitude_severity, today),
      expires_on: gratitudeExpiresOn(e.entry_date, e.gratitude_severity),
    }))
    .sort((a, b) => {
      const sev = a.gratitude_severity.localeCompare(b.gratitude_severity);
      if (sev !== 0) return sev;
      return b.entry_date.localeCompare(a.entry_date);
    });
}

/** Look back far enough to cover the longest window (P0 = 28). */
export function gratitudeLookbackStart(today: string): string {
  return addDays(today, -GRATITUDE_MORNING_DAYS.P0);
}
