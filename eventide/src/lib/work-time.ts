/** Work-day timer thresholds (SGT calendar day). */
export const WORK_GREEN_MS = 4 * 60 * 60 * 1000;
export const WORK_YELLOW_MS = 6 * 60 * 60 * 1000;

export type WorkTimeBand = "green" | "yellow" | "red";
export type WorkTimerStatus = "stopped" | "running" | "paused";

export type WorkTimerSnapshot = {
  workDate: string;
  status: WorkTimerStatus;
  accruedMs: number;
  segmentStartedAt: string | null;
  /** Live total including the open running segment. */
  totalMs: number;
  band: WorkTimeBand;
};

export type WorkTimeJournalEntry = {
  id: string;
  owner_key: string;
  work_date: string;
  total_ms: number;
  band: WorkTimeBand;
  created_at: string;
  updated_at: string;
};

export function workTimeBand(totalMs: number): WorkTimeBand {
  const ms = Math.max(0, Math.floor(totalMs));
  if (ms > WORK_YELLOW_MS) return "red";
  if (ms > WORK_GREEN_MS) return "yellow";
  return "green";
}

export function liveTotalMs(input: {
  accruedMs: number;
  status: WorkTimerStatus;
  segmentStartedAt: string | null;
  now?: Date;
}): number {
  const accrued = Math.max(0, Math.floor(Number(input.accruedMs) || 0));
  if (input.status !== "running" || !input.segmentStartedAt) return accrued;
  const started = Date.parse(input.segmentStartedAt);
  if (!Number.isFinite(started)) return accrued;
  const now = (input.now ?? new Date()).getTime();
  return accrued + Math.max(0, now - started);
}

export function formatDuration(ms: number): string {
  const totalSec = Math.max(0, Math.floor(ms / 1000));
  const h = Math.floor(totalSec / 3600);
  const m = Math.floor((totalSec % 3600) / 60);
  const s = totalSec % 60;
  return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")}`;
}

export function formatHoursCompact(ms: number): string {
  const h = Math.max(0, ms) / (60 * 60 * 1000);
  if (h < 10) return `${h.toFixed(2)} h`;
  return `${h.toFixed(1)} h`;
}
