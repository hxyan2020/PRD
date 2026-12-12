/** Normalize PG/PGlite date fields to YYYY-MM-DD. */
export function asDateString(value: string | Date): string {
  if (value instanceof Date) {
    const y = value.getUTCFullYear();
    const m = String(value.getUTCMonth() + 1).padStart(2, "0");
    const d = String(value.getUTCDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  }
  return String(value).slice(0, 10);
}

/** Normalize PG/PGlite time fields to HH:MM (24h), or null. */
export function asTimeString(value: string | Date | null | undefined): string | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) {
    const h = String(value.getUTCHours()).padStart(2, "0");
    const m = String(value.getUTCMinutes()).padStart(2, "0");
    return `${h}:${m}`;
  }
  const match = String(value).trim().match(/^(\d{1,2}):(\d{2})/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return `${String(hours).padStart(2, "0")}:${String(minutes).padStart(2, "0")}`;
}

/** Accept HH:MM (optional :SS) from the client; reject anything else. */
export function parseDueTime(value: unknown): string | null {
  if (value == null || value === "") return null;
  const match = String(value).trim().match(/^(\d{2}):(\d{2})(?::\d{2}(?:\.\d+)?)?$/);
  if (!match) return null;
  const hours = Number(match[1]);
  const minutes = Number(match[2]);
  if (hours > 23 || minutes > 59) return null;
  return `${match[1]}:${match[2]}`;
}

/** Display due date, optionally with time (SGT clock). */
export function formatDueWhen(
  dueDate: string | Date | null | undefined,
  dueTime?: string | null,
): string {
  const time = asTimeString(dueTime ?? null);
  if (!dueDate) return time ?? "";
  const date = formatDisplayDate(dueDate);
  return time ? `${date}, ${time}` : date;
}

export function asTimestamp(value: string | Date | null | undefined): string | null {
  if (value == null || value === "") return null;
  if (value instanceof Date) return value.toISOString();
  return String(value);
}

export function formatDisplayDate(value: string | Date): string {
  const iso = asDateString(value);
  const [y, m, d] = iso.split("-").map(Number);
  return new Date(Date.UTC(y, m - 1, d)).toLocaleDateString("en-SG", {
    weekday: "short",
    month: "short",
    day: "numeric",
    timeZone: "UTC",
  });
}

/** Format an instant in Asia/Singapore. */
export function formatSgtTimestamp(value: string | Date | null | undefined): string {
  const iso = asTimestamp(value);
  if (!iso) return "—";
  const date = new Date(iso);
  if (Number.isNaN(date.getTime())) return "—";
  return date.toLocaleString("en-SG", {
    timeZone: "Asia/Singapore",
    weekday: "short",
    day: "numeric",
    month: "short",
    hour: "2-digit",
    minute: "2-digit",
    hour12: false,
  });
}
