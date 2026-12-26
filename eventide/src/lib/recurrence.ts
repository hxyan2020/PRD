import { addDays } from "./time";

export type Recurrence = "none" | "daily" | "weekly" | "monthly";

const WEEKDAYS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

export function parseRecurrence(value: unknown): Recurrence {
  const v = String(value ?? "none").toLowerCase();
  if (v === "daily" || v === "weekly" || v === "monthly") return v;
  return "none";
}

function parts(dateStr: string): { y: number; m: number; d: number } {
  const [y, m, d] = dateStr.split("-").map(Number);
  return { y, m, d };
}

function toDateStr(y: number, m: number, d: number): string {
  const dt = new Date(Date.UTC(y, m - 1, d));
  const yy = dt.getUTCFullYear();
  const mm = String(dt.getUTCMonth() + 1).padStart(2, "0");
  const dd = String(dt.getUTCDate()).padStart(2, "0");
  return `${yy}-${mm}-${dd}`;
}

function weekday(dateStr: string): number {
  const { y, m, d } = parts(dateStr);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

function daysInMonth(y: number, m: number): number {
  return new Date(Date.UTC(y, m, 0)).getUTCDate();
}

/** First occurrence on or after `fromDate` for the chosen pattern. */
export function firstDueOnOrAfter(
  fromDate: string,
  recurrence: Recurrence,
  repeatDate: string,
): string {
  if (recurrence === "none") return fromDate;
  if (recurrence === "daily") {
    return repeatDate >= fromDate ? repeatDate : fromDate;
  }
  if (recurrence === "weekly") {
    const want = weekday(repeatDate);
    let cursor = fromDate;
    for (let i = 0; i < 8; i++) {
      if (weekday(cursor) === want) return cursor;
      cursor = addDays(cursor, 1);
    }
    return fromDate;
  }
  // monthly
  const wantDay = parts(repeatDate).d;
  let { y, m } = parts(fromDate);
  for (let i = 0; i < 14; i++) {
    const dim = daysInMonth(y, m);
    const day = Math.min(wantDay, dim);
    const candidate = toDateStr(y, m, day);
    if (candidate >= fromDate) return candidate;
    m += 1;
    if (m > 12) {
      m = 1;
      y += 1;
    }
  }
  return fromDate;
}

/** Next due after completing an occurrence on `completedDue`. */
export function nextDueDate(
  completedDue: string,
  recurrence: Recurrence,
  repeatDate: string,
): string {
  if (recurrence === "none") return completedDue;
  if (recurrence === "daily") return addDays(completedDue, 1);
  return firstDueOnOrAfter(addDays(completedDue, 1), recurrence, repeatDate);
}

export function recurrenceLabel(
  recurrence: Recurrence,
  repeatDate: string | null | undefined,
): string {
  if (recurrence === "none") return "";
  if (!repeatDate) return recurrence;
  if (recurrence === "daily") return `daily from ${repeatDate}`;
  if (recurrence === "weekly") return `weekly · ${WEEKDAYS[weekday(repeatDate)]}`;
  const day = parts(repeatDate).d;
  return `monthly · day ${day}`;
}
