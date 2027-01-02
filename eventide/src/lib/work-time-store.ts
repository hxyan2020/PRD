import { sql } from "./db";
import { asDateString, asTimestamp } from "./format";
import { sgtDateString } from "./time";
import {
  addTimeToTimer,
  liveTotalMs,
  subtractTimeFromTimer,
  WORK_ADD_MAX_MS,
  workTimeBand,
  type WorkTimeBand,
  type WorkTimeJournalEntry,
  type WorkTimerSnapshot,
  type WorkTimerStatus,
} from "./work-time";

type StateRow = {
  owner_key: string;
  work_date: string | Date;
  status: string;
  segment_started_at: string | Date | null;
  accrued_ms: number | string;
  updated_at: string | Date;
};

function parseStatus(value: unknown): WorkTimerStatus {
  const v = String(value ?? "stopped");
  if (v === "running" || v === "paused") return v;
  return "stopped";
}

function normalizeJournal(row: WorkTimeJournalEntry): WorkTimeJournalEntry {
  return {
    ...row,
    work_date: asDateString(row.work_date),
    total_ms: Number(row.total_ms) || 0,
    band: (row.band as WorkTimeBand) || workTimeBand(Number(row.total_ms) || 0),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}

export async function loadWorkTimeHistory(owner: string): Promise<WorkTimeJournalEntry[]> {
  const rows = await sql<WorkTimeJournalEntry>(
    `select * from daily_work_time_journal
     where owner_key = $1
     order by work_date desc
     limit 60`,
    [owner],
  );
  return rows.map(normalizeJournal);
}

async function upsertJournal(owner: string, workDate: string, totalMs: number) {
  const band = workTimeBand(totalMs);
  const existing = await sql<{ id: string }>(
    `select id from daily_work_time_journal where owner_key = $1 and work_date = $2`,
    [owner, workDate],
  );
  if (existing[0]) {
    await sql(
      `update daily_work_time_journal
       set total_ms = $1, band = $2, updated_at = now()
       where owner_key = $3 and work_date = $4`,
      [totalMs, band, owner, workDate],
    );
  } else {
    await sql(
      `insert into daily_work_time_journal (id, owner_key, work_date, total_ms, band)
       values ($1, $2, $3, $4, $5)`,
      [crypto.randomUUID(), owner, workDate, totalMs, band],
    );
  }
}

async function readState(owner: string): Promise<StateRow | null> {
  const rows = await sql<StateRow>(`select * from work_timer_state where owner_key = $1`, [owner]);
  return rows[0] ?? null;
}

async function writeState(
  owner: string,
  input: {
    workDate: string;
    status: WorkTimerStatus;
    segmentStartedAt: string | null;
    accruedMs: number;
  },
) {
  const existing = await readState(owner);
  if (existing) {
    await sql(
      `update work_timer_state
       set work_date = $1, status = $2, segment_started_at = $3, accrued_ms = $4, updated_at = now()
       where owner_key = $5`,
      [input.workDate, input.status, input.segmentStartedAt, input.accruedMs, owner],
    );
  } else {
    await sql(
      `insert into work_timer_state (owner_key, work_date, status, segment_started_at, accrued_ms)
       values ($1, $2, $3, $4, $5)`,
      [owner, input.workDate, input.status, input.segmentStartedAt, input.accruedMs],
    );
  }
}

function snapshotFromState(row: StateRow | null, today: string, now = new Date()): WorkTimerSnapshot {
  if (!row) {
    return {
      workDate: today,
      status: "stopped",
      accruedMs: 0,
      segmentStartedAt: null,
      totalMs: 0,
      band: "green",
    };
  }
  const workDate = asDateString(row.work_date);
  const status = parseStatus(row.status);
  const segmentStartedAt = asTimestamp(row.segment_started_at);
  const accruedMs = Number(row.accrued_ms) || 0;
  const totalMs = liveTotalMs({
    accruedMs,
    status,
    segmentStartedAt,
    now,
  });
  return {
    workDate,
    status,
    accruedMs,
    segmentStartedAt,
    totalMs,
    band: workTimeBand(totalMs),
  };
}

/**
 * Roll the timer to today if needed, flush yesterday's total into the journal,
 * and keep journal row for the active day in sync.
 */
export async function syncWorkTimer(owner: string, now = new Date()): Promise<{
  timer: WorkTimerSnapshot;
  history: WorkTimeJournalEntry[];
}> {
  const today = sgtDateString(now);
  let row = await readState(owner);

  if (row) {
    const workDate = asDateString(row.work_date);
    if (workDate !== today) {
      const prev = snapshotFromState(row, workDate, now);
      await upsertJournal(owner, workDate, prev.totalMs);
      await writeState(owner, {
        workDate: today,
        status: "stopped",
        segmentStartedAt: null,
        accruedMs: 0,
      });
      row = await readState(owner);
    }
  }

  const timer = snapshotFromState(row, today, now);
  await upsertJournal(owner, timer.workDate, timer.totalMs);
  const history = await loadWorkTimeHistory(owner);
  return { timer, history };
}

export async function startOrResumeWorkTimer(owner: string): Promise<{
  timer: WorkTimerSnapshot;
  history: WorkTimeJournalEntry[];
}> {
  const now = new Date();
  await syncWorkTimer(owner, now);
  const today = sgtDateString(now);
  const row = await readState(owner);
  const current = snapshotFromState(row, today, now);
  if (current.status === "running") {
    return syncWorkTimer(owner, now);
  }
  await writeState(owner, {
    workDate: today,
    status: "running",
    segmentStartedAt: now.toISOString(),
    accruedMs: current.totalMs,
  });
  return syncWorkTimer(owner, now);
}

export async function pauseWorkTimer(owner: string): Promise<{
  timer: WorkTimerSnapshot;
  history: WorkTimeJournalEntry[];
}> {
  const now = new Date();
  await syncWorkTimer(owner, now);
  const today = sgtDateString(now);
  const row = await readState(owner);
  const current = snapshotFromState(row, today, now);
  if (current.status !== "running") {
    return syncWorkTimer(owner, now);
  }
  await writeState(owner, {
    workDate: today,
    status: "paused",
    segmentStartedAt: null,
    accruedMs: current.totalMs,
  });
  return syncWorkTimer(owner, now);
}

export async function stopWorkTimer(owner: string): Promise<{
  timer: WorkTimerSnapshot;
  history: WorkTimeJournalEntry[];
}> {
  const now = new Date();
  await syncWorkTimer(owner, now);
  const today = sgtDateString(now);
  const row = await readState(owner);
  const current = snapshotFromState(row, today, now);
  await writeState(owner, {
    workDate: today,
    status: "stopped",
    segmentStartedAt: null,
    accruedMs: current.totalMs,
  });
  return syncWorkTimer(owner, now);
}

/** Fold live time, add a manual duration, and leave the timer running. */
export async function addTimeWorkTimer(
  owner: string,
  addMs: number,
): Promise<{
  timer: WorkTimerSnapshot;
  history: WorkTimeJournalEntry[];
}> {
  const now = new Date();
  await syncWorkTimer(owner, now);
  const today = sgtDateString(now);
  const row = await readState(owner);
  const current = snapshotFromState(row, today, now);
  const next = addTimeToTimer(
    current,
    Math.max(0, Math.min(WORK_ADD_MAX_MS, Math.floor(Number(addMs) || 0))),
    today,
    now,
  );
  await writeState(owner, {
    workDate: today,
    status: "running",
    segmentStartedAt: next.segmentStartedAt,
    accruedMs: next.accruedMs,
  });
  return syncWorkTimer(owner, now);
}

/** Fold live time, subtract a manual duration (floor at 0), and leave running. */
export async function subtractTimeWorkTimer(
  owner: string,
  subtractMs: number,
): Promise<{
  timer: WorkTimerSnapshot;
  history: WorkTimeJournalEntry[];
}> {
  const now = new Date();
  await syncWorkTimer(owner, now);
  const today = sgtDateString(now);
  const row = await readState(owner);
  const current = snapshotFromState(row, today, now);
  const next = subtractTimeFromTimer(
    current,
    Math.max(0, Math.min(WORK_ADD_MAX_MS, Math.floor(Number(subtractMs) || 0))),
    today,
    now,
  );
  await writeState(owner, {
    workDate: today,
    status: "running",
    segmentStartedAt: next.segmentStartedAt,
    accruedMs: next.accruedMs,
  });
  return syncWorkTimer(owner, now);
}

/**
 * Accept a client-authoritative timer snapshot (used after offline timing).
 * Older SGT days are journaled; today’s live state is written from the client.
 */
export async function pushWorkTimer(
  owner: string,
  client: {
    workDate: string;
    status: WorkTimerStatus;
    accruedMs: number;
    segmentStartedAt: string | null;
    force?: boolean;
  },
  now = new Date(),
): Promise<{
  timer: WorkTimerSnapshot;
  history: WorkTimeJournalEntry[];
}> {
  const today = sgtDateString(now);
  const workDate =
    typeof client.workDate === "string" && /^\d{4}-\d{2}-\d{2}$/.test(client.workDate)
      ? client.workDate
      : today;
  const status = parseStatus(client.status);
  const accruedMs = Math.max(0, Math.floor(Number(client.accruedMs) || 0));
  const segmentStartedAt =
    status === "running" && client.segmentStartedAt ? String(client.segmentStartedAt) : null;
  const clientLive = liveTotalMs({
    accruedMs,
    status,
    segmentStartedAt,
    now,
  });

  if (workDate !== today) {
    await upsertJournal(owner, workDate, clientLive);
    return syncWorkTimer(owner, now);
  }

  const server = await syncWorkTimer(owner, now);
  // Prefer the larger live total so a stale tab cannot shrink time already earned.
  // Offline edits (including minus) send force so the device snapshot wins.
  if (
    !client.force &&
    clientLive + 1000 < server.timer.totalMs &&
    server.timer.status === "running"
  ) {
    return server;
  }

  await writeState(owner, {
    workDate: today,
    status,
    segmentStartedAt,
    accruedMs: status === "running" ? accruedMs : clientLive,
  });
  return syncWorkTimer(owner, now);
}
