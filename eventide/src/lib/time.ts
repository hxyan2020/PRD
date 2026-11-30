/** Asia/Singapore (SGT, UTC+8) helpers — no DST. */

const SGT_OFFSET_MS = 8 * 60 * 60 * 1000;

export function nowSgt(date = new Date()): Date {
  return new Date(date.getTime() + SGT_OFFSET_MS);
}

/** Calendar date in SGT as YYYY-MM-DD. */
export function sgtDateString(date = new Date()): string {
  const sgt = nowSgt(date);
  const y = sgt.getUTCFullYear();
  const m = String(sgt.getUTCMonth() + 1).padStart(2, "0");
  const d = String(sgt.getUTCDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Minutes since midnight in SGT. */
export function sgtMinutesSinceMidnight(date = new Date()): number {
  const sgt = nowSgt(date);
  return sgt.getUTCHours() * 60 + sgt.getUTCMinutes();
}

export function addDays(dateStr: string, days: number): string {
  const [y, m, d] = dateStr.split("-").map(Number);
  const utc = Date.UTC(y, m - 1, d) + days * 24 * 60 * 60 * 1000;
  const dt = new Date(utc);
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

export function daysBetween(from: string, to: string): number {
  const [y1, m1, d1] = from.split("-").map(Number);
  const [y2, m2, d2] = to.split("-").map(Number);
  return Math.round((Date.UTC(y2, m2 - 1, d2) - Date.UTC(y1, m1 - 1, d1)) / 86400000);
}

export const EVENING_PROMPT_MINUTES = 22 * 60; // 22:00 SGT
export const MORNING_GRATITUDE_MINUTES = 7 * 60 + 15; // 07:15 SGT

/** Milliseconds until the next SGT calendar day (00:00 SGT = end of prior day 23:59). */
export function msUntilNextSgtMidnight(date = new Date()): number {
  const sgt = nowSgt(date);
  const next = Date.UTC(
    sgt.getUTCFullYear(),
    sgt.getUTCMonth(),
    sgt.getUTCDate() + 1,
    0,
    0,
    0,
    0,
  );
  // `next` is expressed in the shifted SGT clock; convert back to real UTC instant.
  const nextUtc = next - SGT_OFFSET_MS;
  return Math.max(0, nextUtc - date.getTime());
}

export function isEveningWindow(date = new Date()): boolean {
  return sgtMinutesSinceMidnight(date) >= EVENING_PROMPT_MINUTES;
}

export function isMorningWindow(date = new Date()): boolean {
  const mins = sgtMinutesSinceMidnight(date);
  return mins >= MORNING_GRATITUDE_MINUTES && mins < MORNING_GRATITUDE_MINUTES + 60;
}
