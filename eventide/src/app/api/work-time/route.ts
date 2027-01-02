import { logActivity } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import { sql } from "@/lib/db";
import { persistenceMode } from "@/lib/db";
import { sgtDateString } from "@/lib/time";
import { workTimeBand } from "@/lib/work-time";
import { WORK_ADD_MAX_MS } from "@/lib/work-time";
import {
  addTimeWorkTimer,
  pauseWorkTimer,
  pushWorkTimer,
  startOrResumeWorkTimer,
  stopWorkTimer,
  subtractTimeWorkTimer,
  syncWorkTimer,
} from "@/lib/work-time-store";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const { timer, history } = await syncWorkTimer(auth.owner);
  return privateJson({
    timer,
    history,
    thresholds: {
      greenMaxHours: 4,
      yellowMaxHours: 6,
    },
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: {
    action?: "start" | "resume" | "pause" | "stop" | "sync" | "seed" | "push" | "add" | "subtract";
    seedTotalMs?: number;
    seedDate?: string;
    addMs?: number;
    addHours?: number;
    addMinutes?: number;
    subtractMs?: number;
    subtractHours?: number;
    subtractMinutes?: number;
    timer?: {
      workDate?: string;
      status?: string;
      accruedMs?: number;
      segmentStartedAt?: string | null;
      force?: boolean;
    };
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const action = body.action ?? "sync";

  // Local/smoke only: set accrued work time to demo journal bands.
  if (
    action === "seed" &&
    (process.env.EVENTIDE_ALLOW_SEED === "1" || persistenceMode() === "local-file")
  ) {
    const today = sgtDateString();
    const workDate =
      body.seedDate && /^\d{4}-\d{2}-\d{2}$/.test(body.seedDate) ? body.seedDate : today;
    const totalMs = Math.max(0, Math.floor(Number(body.seedTotalMs) || 0));
    const band = workTimeBand(totalMs);

    if (workDate === today) {
      const existing = await sql<{ owner_key: string }>(
        `select owner_key from work_timer_state where owner_key = $1`,
        [auth.owner],
      );
      if (existing[0]) {
        await sql(
          `update work_timer_state
           set work_date = $1, status = 'paused', segment_started_at = null, accrued_ms = $2, updated_at = now()
           where owner_key = $3`,
          [workDate, totalMs, auth.owner],
        );
      } else {
        await sql(
          `insert into work_timer_state (owner_key, work_date, status, segment_started_at, accrued_ms)
           values ($1, $2, 'paused', null, $3)`,
          [auth.owner, workDate, totalMs],
        );
      }
    } else {
      // Past/future journal rows only — leave today's live timer alone.
      const existing = await sql<{ id: string }>(
        `select id from daily_work_time_journal where owner_key = $1 and work_date = $2`,
        [auth.owner, workDate],
      );
      if (existing[0]) {
        await sql(
          `update daily_work_time_journal
           set total_ms = $1, band = $2, updated_at = now()
           where owner_key = $3 and work_date = $4`,
          [totalMs, band, auth.owner, workDate],
        );
      } else {
        await sql(
          `insert into daily_work_time_journal (id, owner_key, work_date, total_ms, band)
           values ($1, $2, $3, $4, $5)`,
          [crypto.randomUUID(), auth.owner, workDate, totalMs, band],
        );
      }
    }

    const result = await syncWorkTimer(auth.owner);
    return privateJson({
      timer: result.timer,
      history: result.history,
      thresholds: { greenMaxHours: 4, yellowMaxHours: 6 },
      message: "Seeded work time.",
    });
  }

  let result;
  if (action === "start" || action === "resume") {
    result = await startOrResumeWorkTimer(auth.owner);
    await logActivity(
      auth.owner,
      action === "start" ? "work_timer.start" : "work_timer.resume",
      action === "start" ? "Work timer started." : "Work timer resumed.",
      { totalMs: result.timer.totalMs, band: result.timer.band },
    );
  } else if (action === "pause") {
    result = await pauseWorkTimer(auth.owner);
    await logActivity(auth.owner, "work_timer.pause", "Work timer paused.", {
      totalMs: result.timer.totalMs,
      band: result.timer.band,
    });
  } else if (action === "stop") {
    result = await stopWorkTimer(auth.owner);
    await logActivity(auth.owner, "work_timer.stop", "Work timer stopped for today.", {
      totalMs: result.timer.totalMs,
      band: result.timer.band,
    });
  } else if (action === "add") {
    const fromParts =
      Math.max(0, Math.floor(Number(body.addHours) || 0)) * 60 * 60 * 1000 +
      Math.max(0, Math.floor(Number(body.addMinutes) || 0)) * 60 * 1000;
    const addMs = Math.max(
      0,
      Math.min(
        WORK_ADD_MAX_MS,
        Math.floor(Number(body.addMs) || 0) || fromParts,
      ),
    );
    if (addMs < 60_000) {
      return privateJson({ error: "Add at least 1 minute." }, 400);
    }
    result = await addTimeWorkTimer(auth.owner, addMs);
    await logActivity(auth.owner, "work_timer.add", "Added time to work timer.", {
      addMs,
      totalMs: result.timer.totalMs,
      band: result.timer.band,
    });
  } else if (action === "subtract") {
    const fromParts =
      Math.max(0, Math.floor(Number(body.subtractHours) || 0)) * 60 * 60 * 1000 +
      Math.max(0, Math.floor(Number(body.subtractMinutes) || 0)) * 60 * 1000;
    const subtractMs = Math.max(
      0,
      Math.min(
        WORK_ADD_MAX_MS,
        Math.floor(Number(body.subtractMs) || 0) || fromParts,
      ),
    );
    if (subtractMs < 60_000) {
      return privateJson({ error: "Subtract at least 1 minute." }, 400);
    }
    result = await subtractTimeWorkTimer(auth.owner, subtractMs);
    await logActivity(auth.owner, "work_timer.subtract", "Subtracted time from work timer.", {
      subtractMs,
      totalMs: result.timer.totalMs,
      band: result.timer.band,
    });
  } else if (action === "sync") {
    result = await syncWorkTimer(auth.owner);
  } else if (action === "push") {
    const t = body.timer;
    if (!t) return privateJson({ error: "Missing timer snapshot." }, 400);
    result = await pushWorkTimer(auth.owner, {
      workDate: String(t.workDate ?? ""),
      status: (t.status as "stopped" | "running" | "paused") ?? "stopped",
      accruedMs: Number(t.accruedMs) || 0,
      segmentStartedAt: t.segmentStartedAt ?? null,
      force: Boolean(t.force),
    });
    await logActivity(auth.owner, "work_timer.push", "Work timer synced after offline.", {
      totalMs: result.timer.totalMs,
      band: result.timer.band,
      status: result.timer.status,
    });
  } else {
    return privateJson({ error: "Unknown action." }, 400);
  }

  return privateJson({
    timer: result.timer,
    history: result.history,
    thresholds: {
      greenMaxHours: 4,
      yellowMaxHours: 6,
    },
    message:
      action === "pause"
        ? "Paused."
        : action === "stop"
          ? "Stopped."
          : action === "start" || action === "resume"
            ? "Timer running."
            : action === "add"
              ? "Time added — timer running."
              : action === "subtract"
                ? "Time subtracted — timer running."
                : action === "push"
                  ? "Synced offline time."
                  : "Synced.",
  });
}
