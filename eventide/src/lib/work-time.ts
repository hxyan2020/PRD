/** Work-day timer thresholds (SGT calendar day). */
export const WORK_GREEN_MS = 4 * 60 * 60 * 1000;
export const WORK_YELLOW_MS = 6 * 60 * 60 * 1000;

export type WorkTimeBand = "green" | "yellow" | "red";
export type WorkTimerStatus = "stopped" | "running" | "paused";
export type WorkTimerAction = "start" | "resume" | "pause" | "stop";

/** Max duration that can be added in one step (12 hours). */
export const WORK_ADD_MAX_MS = 12 * 60 * 60 * 1000;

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

export function emptyWorkTimer(workDate: string): WorkTimerSnapshot {
  return {
    workDate,
    status: "stopped",
    accruedMs: 0,
    segmentStartedAt: null,
    totalMs: 0,
    band: "green",
  };
}

export function withLiveTotals(timer: WorkTimerSnapshot, now = new Date()): WorkTimerSnapshot {
  const totalMs = liveTotalMs({
    accruedMs: timer.accruedMs,
    status: timer.status,
    segmentStartedAt: timer.segmentStartedAt,
    now,
  });
  return {
    ...timer,
    totalMs,
    band: workTimeBand(totalMs),
  };
}

/** If the SGT calendar day rolled over, freeze yesterday’s total and start a fresh day. */
export function rollTimerToDate(
  timer: WorkTimerSnapshot,
  today: string,
  now = new Date(),
): { timer: WorkTimerSnapshot; closedDay: { workDate: string; totalMs: number } | null } {
  const live = withLiveTotals(timer, now);
  if (live.workDate === today) {
    return { timer: live, closedDay: null };
  }
  return {
    timer: emptyWorkTimer(today),
    closedDay: { workDate: live.workDate, totalMs: live.totalMs },
  };
}

export function applyTimerAction(
  timer: WorkTimerSnapshot,
  action: WorkTimerAction,
  today: string,
  now = new Date(),
): WorkTimerSnapshot {
  const { timer: rolled } = rollTimerToDate(timer, today, now);
  const live = withLiveTotals(rolled, now);

  if (action === "start" || action === "resume") {
    if (live.status === "running") return live;
    return withLiveTotals(
      {
        workDate: today,
        status: "running",
        accruedMs: live.totalMs,
        segmentStartedAt: now.toISOString(),
        totalMs: live.totalMs,
        band: live.band,
      },
      now,
    );
  }

  if (action === "pause") {
    if (live.status !== "running") return live;
    return {
      workDate: today,
      status: "paused",
      accruedMs: live.totalMs,
      segmentStartedAt: null,
      totalMs: live.totalMs,
      band: workTimeBand(live.totalMs),
    };
  }

  // stop
  return {
    workDate: today,
    status: "stopped",
    accruedMs: live.totalMs,
    segmentStartedAt: null,
    totalMs: live.totalMs,
    band: workTimeBand(live.totalMs),
  };
}

/**
 * Add wall-clock time to today’s total, then keep the timer running so it
 * continues to count from the new total.
 */
export function addTimeToTimer(
  timer: WorkTimerSnapshot,
  addMs: number,
  today: string,
  now = new Date(),
): WorkTimerSnapshot {
  const delta = Math.max(0, Math.min(WORK_ADD_MAX_MS, Math.floor(Number(addMs) || 0)));
  const { timer: rolled } = rollTimerToDate(timer, today, now);
  const live = withLiveTotals(rolled, now);
  const accruedMs = live.totalMs + delta;
  return withLiveTotals(
    {
      workDate: today,
      status: "running",
      accruedMs,
      segmentStartedAt: now.toISOString(),
      totalMs: accruedMs,
      band: workTimeBand(accruedMs),
    },
    now,
  );
}

/**
 * Subtract wall-clock time from today’s total (floor at 0), then keep the
 * timer running so it continues to count from the new total.
 */
export function subtractTimeFromTimer(
  timer: WorkTimerSnapshot,
  subtractMs: number,
  today: string,
  now = new Date(),
): WorkTimerSnapshot {
  const delta = Math.max(0, Math.min(WORK_ADD_MAX_MS, Math.floor(Number(subtractMs) || 0)));
  const { timer: rolled } = rollTimerToDate(timer, today, now);
  const live = withLiveTotals(rolled, now);
  const accruedMs = Math.max(0, live.totalMs - delta);
  return withLiveTotals(
    {
      workDate: today,
      status: "running",
      accruedMs,
      segmentStartedAt: now.toISOString(),
      totalMs: accruedMs,
      band: workTimeBand(accruedMs),
    },
    now,
  );
}

export function parseAddDurationMs(hours: number, minutes: number): number {
  const h = Math.max(0, Math.floor(Number(hours) || 0));
  const m = Math.max(0, Math.floor(Number(minutes) || 0));
  return Math.min(WORK_ADD_MAX_MS, h * 60 * 60 * 1000 + m * 60 * 1000);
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
