/**
 * Singapore rest days for Eventide prompts: Sat/Sun SGT + MOM gazetted public holidays.
 * Sources: mom.gov.sg public holidays (2025–2027), including Sunday→Monday substitutes.
 */

export type RestReason = "weekend" | "public_holiday";

export type RestDayInfo = {
  restDay: boolean;
  reason: RestReason | null;
  /** Holiday name when reason is public_holiday; weekday label for weekends. */
  label: string | null;
  date: string;
  /** True when the calendar date is Sat/Sun, even if it is also a public holiday. */
  weekend: boolean;
};

/** Short UI mark for a rest day. */
export type DayMark = {
  kind: RestReason;
  /** Always "Weekend" or "Singapore public holiday". */
  mark: string;
  /** Saturday/Sunday, or the holiday name. */
  detail: string;
  weekend: boolean;
};

/** Gazetted / observed public holidays (YYYY-MM-DD → name). */
const SG_PUBLIC_HOLIDAYS: Record<string, string> = {
  // 2025
  "2025-01-01": "New Year’s Day",
  "2025-01-29": "Chinese New Year",
  "2025-01-30": "Chinese New Year",
  "2025-03-31": "Hari Raya Puasa",
  "2025-04-18": "Good Friday",
  "2025-05-01": "Labour Day",
  "2025-05-03": "Polling Day",
  "2025-05-12": "Vesak Day",
  "2025-06-07": "Hari Raya Haji",
  "2025-08-09": "National Day",
  "2025-10-20": "Deepavali",
  "2025-12-25": "Christmas Day",

  // 2026 (+ Monday substitutes when the holiday falls on Sunday)
  "2026-01-01": "New Year’s Day",
  "2026-02-17": "Chinese New Year",
  "2026-02-18": "Chinese New Year",
  "2026-03-21": "Hari Raya Puasa",
  "2026-04-03": "Good Friday",
  "2026-05-01": "Labour Day",
  "2026-05-27": "Hari Raya Haji",
  "2026-05-31": "Vesak Day",
  "2026-06-01": "Vesak Day (observed)",
  "2026-08-09": "National Day",
  "2026-08-10": "National Day (observed)",
  "2026-11-08": "Deepavali",
  "2026-11-09": "Deepavali (observed)",
  "2026-12-25": "Christmas Day",

  // 2027 (+ Monday substitute for CNY Sunday)
  "2027-01-01": "New Year’s Day",
  "2027-02-06": "Chinese New Year",
  "2027-02-07": "Chinese New Year",
  "2027-02-08": "Chinese New Year (observed)",
  "2027-03-10": "Hari Raya Puasa",
  "2027-03-26": "Good Friday",
  "2027-05-01": "Labour Day",
  "2027-05-17": "Hari Raya Haji",
  "2027-05-20": "Vesak Day",
  "2027-08-09": "National Day",
  "2027-10-28": "Deepavali",
  "2027-12-25": "Christmas Day",
};

const WEEKDAY_LABELS = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];

/** Weekday for a YYYY-MM-DD calendar date (0 = Sunday … 6 = Saturday). */
export function weekdayFromDateString(dateStr: string): number {
  const [y, m, d] = dateStr.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).getUTCDay();
}

export function isWeekend(dateStr: string): boolean {
  const day = weekdayFromDateString(dateStr);
  return day === 0 || day === 6;
}

export function singaporeHolidayName(dateStr: string): string | null {
  return SG_PUBLIC_HOLIDAYS[dateStr] ?? null;
}

/** True when Eventide should not nudge for evening/morning input. */
export function isRestDay(dateStr: string): boolean {
  return isWeekend(dateStr) || singaporeHolidayName(dateStr) != null;
}

export function restDayInfo(dateStr: string): RestDayInfo {
  const weekend = isWeekend(dateStr);
  const holiday = singaporeHolidayName(dateStr);
  if (holiday) {
    return {
      restDay: true,
      reason: "public_holiday",
      label: holiday,
      date: dateStr,
      weekend,
    };
  }
  if (weekend) {
    const day = weekdayFromDateString(dateStr);
    return {
      restDay: true,
      reason: "weekend",
      label: WEEKDAY_LABELS[day] ?? "Weekend",
      date: dateStr,
      weekend: true,
    };
  }
  return { restDay: false, reason: null, label: null, date: dateStr, weekend: false };
}

/** Badge copy for UI: marks the day as Weekend or Singapore public holiday. */
export function dayMarkForDate(dateStr: string): DayMark | null {
  const info = restDayInfo(dateStr);
  if (!info.restDay || !info.reason) return null;
  if (info.reason === "public_holiday") {
    return {
      kind: "public_holiday",
      mark: "Singapore public holiday",
      detail: info.label ?? "Public holiday",
      weekend: info.weekend,
    };
  }
  return {
    kind: "weekend",
    mark: "Weekend",
    detail: info.label ?? "Weekend",
    weekend: true,
  };
}

export function restDayMessage(info: RestDayInfo): string {
  if (!info.restDay) return "";
  if (info.reason === "public_holiday") {
    const weekendNote = info.weekend ? " (also weekend)" : "";
    return `Quiet day · Singapore public holiday · ${info.label}${weekendNote}. No evening or morning prompts unless you choose to write.`;
  }
  return `Quiet day · Weekend · ${info.label}. No evening or morning prompts unless you choose to write.`;
}
