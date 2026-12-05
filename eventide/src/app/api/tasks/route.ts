import { logActivity } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import {
  ensureCategories,
  ownerHasCategory,
} from "@/lib/categories";
import { sql } from "@/lib/db";
import { applyPostpone } from "@/lib/escalation";
import { parseDueTime } from "@/lib/format";
import {
  firstDueOnOrAfter,
  nextDueDate,
  parseRecurrence,
  type Recurrence,
} from "@/lib/recurrence";
import { recordTodayScore } from "@/lib/score-history";
import { normalizeTask } from "@/lib/task-normalize";
import { addDays, sgtDateString } from "@/lib/time";
import type { Severity, Task } from "@/lib/types";

function readDueTime(value: unknown): { ok: true; value: string | null } | { ok: false } {
  if (value == null || value === "") return { ok: true, value: null };
  const parsed = parseDueTime(value);
  if (!parsed) return { ok: false };
  return { ok: true, value: parsed };
}

export const dynamic = "force-dynamic";

async function spawnNextOccurrence(task: Task): Promise<Task | null> {
  const recurrence = parseRecurrence(task.recurrence);
  if (recurrence === "none" || !task.repeat_date) return null;
  const nextDue = nextDueDate(task.due_date ?? sgtDateString(), recurrence, task.repeat_date);
  // Backlog is only for tasks the user ticks; future occurrences show under Upcoming
  // and become Due today (or Before work) when their day arrives.
  const isBacklog = false;
  const id = crypto.randomUUID();
  const seriesId = task.series_id || task.id;
  await sql(
    `insert into tasks (
       id, owner_key, kind, title, severity, due_date, due_time, is_backlog, must_do, before_work,
       recurrence, repeat_date, series_id, postpone_count, status
     ) values ($1, $2, $3, $4, $5, $6, $7, $8, false, $9, $10, $11, $12, 0, 'open')`,
    [
      id,
      task.owner_key,
      task.kind,
      task.title,
      task.severity,
      nextDue,
      task.due_time,
      isBacklog,
      Boolean(task.before_work),
      recurrence,
      task.repeat_date,
      seriesId,
    ],
  );
  const rows = await sql<Task>(`select * from tasks where id = $1`, [id]);
  return rows[0] ? normalizeTask(rows[0]) : null;
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const owner = auth.owner;
  await ensureCategories(owner);

  let body: {
    action?: "create" | "create_backlog";
    category?: string;
    title?: string;
    severity?: Severity;
    dueDate?: string;
    dueTime?: string | null;
    isBacklog?: boolean;
    mustDo?: boolean;
    beforeWork?: boolean;
    recurrence?: Recurrence | string;
    repeatDate?: string;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const action = body.action ?? "create";
  if (action !== "create" && action !== "create_backlog") {
    return privateJson({ error: "Unknown action." }, 400);
  }
  if (!body.category || !(await ownerHasCategory(owner, body.category))) {
    return privateJson({ error: "Valid category is required." }, 400);
  }
  const title = (body.title ?? "").trim();
  if (!title) return privateJson({ error: "Title is required." }, 400);

  const today = sgtDateString();
  const isBacklog = action === "create_backlog" || Boolean(body.isBacklog);
  const recurrence = parseRecurrence(body.recurrence);
  const repeatDate =
    body.repeatDate && /^\d{4}-\d{2}-\d{2}$/.test(body.repeatDate) ? body.repeatDate : null;
  if (recurrence !== "none" && !repeatDate) {
    return privateJson({ error: "Select a repeating date for recurring tasks." }, 400);
  }

  // Date is optional: unscheduled backlog tasks keep no due date; other tasks default to today.
  let dueDate: string | null;
  if (recurrence !== "none" && repeatDate) {
    dueDate =
      body.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)
        ? body.dueDate
        : firstDueOnOrAfter(today, recurrence, repeatDate);
  } else if (body.dueDate && /^\d{4}-\d{2}-\d{2}$/.test(body.dueDate)) {
    dueDate = body.dueDate;
  } else {
    dueDate = isBacklog ? null : today;
  }

  const dueTimeResult = readDueTime(body.dueTime);
  if (!dueTimeResult.ok) {
    return privateJson({ error: "Due time must be HH:MM." }, 400);
  }
  const dueTime = dueTimeResult.value;

  const severity: Severity = body.severity ?? (isBacklog ? "P2" : "P1");
  const mustDo = !isBacklog && Boolean(body.mustDo);
  const beforeWork = !isBacklog && Boolean(body.beforeWork);
  const id = crypto.randomUUID();
  const seriesId = recurrence !== "none" ? id : null;

  await sql(
    `insert into tasks (
       id, owner_key, kind, title, severity, due_date, due_time, is_backlog, must_do, before_work,
       recurrence, repeat_date, series_id
     ) values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13)`,
    [
      id,
      owner,
      body.category,
      title,
      severity,
      dueDate,
      dueTime,
      isBacklog,
      mustDo,
      beforeWork,
      recurrence,
      repeatDate,
      seriesId,
    ],
  );
  const rows = await sql<Task>(`select * from tasks where id = $1`, [id]);
  const task = normalizeTask(rows[0]);
  await logActivity(
    owner,
    isBacklog ? "task.backlog_create" : "task.create",
    isBacklog ? `Backlog saved: ${title}` : `Task created: ${title}`,
    {
      id,
      category: body.category,
      severity,
      dueDate,
      dueTime,
      mustDo,
      beforeWork,
      recurrence,
      repeatDate,
    },
  );
  return privateJson(
    {
      task,
      message: isBacklog ? "Backlog item saved." : "Task created.",
    },
    201,
  );
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const owner = auth.owner;
  await ensureCategories(owner);

  let body: {
    id?: string;
    ids?: string[];
    action?: "postpone" | "complete" | "reopen" | "promote_must" | "update" | "toggle_before_work";
    title?: string;
    category?: string;
    severity?: Severity;
    dueDate?: string;
    dueTime?: string | null;
    isBacklog?: boolean;
    mustDo?: boolean;
    beforeWork?: boolean;
    status?: "open" | "done";
    recurrence?: Recurrence | string;
    repeatDate?: string | null;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  if (!body.action) {
    return privateJson({ error: "action is required." }, 400);
  }

  if (body.action === "promote_must") {
    const ids = (body.ids ?? []).filter(Boolean);
    if (ids.length === 0) return privateJson({ error: "ids are required." }, 400);
    const today = sgtDateString();
    const promoted: Task[] = [];
    for (const id of ids) {
      const rows = await sql<Task>(
        `select * from tasks where id = $1 and owner_key = $2 and status = 'open'`,
        [id, owner],
      );
      if (!rows[0]) continue;
      await sql(
        `update tasks
         set must_do = true, is_backlog = false, due_date = $1, updated_at = now()
         where id = $2 and owner_key = $3`,
        [today, id, owner],
      );
      const updated = await sql<Task>(`select * from tasks where id = $1`, [id]);
      if (updated[0]) promoted.push(normalizeTask(updated[0]));
    }
    await logActivity(
      owner,
      "task.promote_must",
      promoted.length === 1
        ? `Marked as today’s must: ${promoted[0].title}`
        : `Marked ${promoted.length} backlog items as today’s must.`,
      { ids: promoted.map((t) => t.id) },
    );
    return privateJson({
      tasks: promoted,
      message:
        promoted.length === 1
          ? "Marked as today’s must."
          : `Marked ${promoted.length} backlog items as today’s must.`,
    });
  }

  if (!body.id) {
    return privateJson({ error: "id is required." }, 400);
  }

  const rows = await sql<Task>(
    `select * from tasks where id = $1 and owner_key = $2`,
    [body.id, owner],
  );
  const task = rows[0] ? normalizeTask(rows[0]) : undefined;
  if (!task) return privateJson({ error: "Task not found." }, 404);

  if (body.action === "update") {
    const title = body.title !== undefined ? body.title.trim() : task.title;
    if (!title) return privateJson({ error: "Title is required." }, 400);
    const kind =
      body.category !== undefined
        ? body.category
        : task.kind;
    if (!(await ownerHasCategory(owner, kind))) {
      return privateJson({ error: "Valid category is required." }, 400);
    }
    const severity = body.severity ?? task.severity;
    const isBacklog = body.isBacklog ?? task.is_backlog;
    let dueDate: string | null;
    if (body.dueDate === undefined) dueDate = task.due_date;
    else if (/^\d{4}-\d{2}-\d{2}$/.test(String(body.dueDate))) dueDate = String(body.dueDate);
    else dueDate = null;
    if (!isBacklog && !dueDate) dueDate = sgtDateString();
    let dueTime = task.due_time;
    if (body.dueTime !== undefined) {
      const dueTimeResult = readDueTime(body.dueTime);
      if (!dueTimeResult.ok) {
        return privateJson({ error: "Due time must be HH:MM." }, 400);
      }
      dueTime = dueTimeResult.value;
    }
    const mustDo = body.mustDo ?? task.must_do;
    const beforeWork = body.beforeWork ?? task.before_work;
    const recurrence =
      body.recurrence !== undefined ? parseRecurrence(body.recurrence) : task.recurrence;
    let repeatDate =
      body.repeatDate === null
        ? null
        : body.repeatDate && /^\d{4}-\d{2}-\d{2}$/.test(body.repeatDate)
          ? body.repeatDate
          : task.repeat_date;
    if (recurrence === "none") repeatDate = null;
    if (recurrence !== "none" && !repeatDate) {
      return privateJson({ error: "Select a repeating date for recurring tasks." }, 400);
    }
    let status = body.status ?? task.status;
    let finishedAt = task.finished_at;
    let nextSpawn: Task | null = null;

    if (status === "done" && task.status !== "done") {
      finishedAt = new Date().toISOString();
    }
    if (status === "open" && task.status === "done") {
      finishedAt = null;
    }

    const seriesId =
      recurrence !== "none" ? task.series_id || task.id : null;

    await sql(
      `update tasks
       set title = $1, kind = $2, severity = $3, due_date = $4, due_time = $5,
           is_backlog = $6, must_do = $7, before_work = $8, status = $9, finished_at = $10,
           recurrence = $11, repeat_date = $12, series_id = $13, updated_at = now()
       where id = $14 and owner_key = $15`,
      [
        title,
        kind,
        severity,
        dueDate,
        dueTime,
        isBacklog,
        mustDo && !isBacklog,
        beforeWork && !isBacklog,
        status,
        finishedAt,
        recurrence,
        repeatDate,
        seriesId,
        task.id,
        owner,
      ],
    );
    const updated = await sql<Task>(`select * from tasks where id = $1`, [task.id]);
    const next = normalizeTask(updated[0]);
    if (status === "done" && task.status !== "done") {
      nextSpawn = await spawnNextOccurrence(next);
    }
    await logActivity(owner, "task.update", `Task updated: ${next.title}`, {
      id: next.id,
      status: next.status,
      severity: next.severity,
      recurrence,
      repeatDate,
    });
    return privateJson({
      task: next,
      nextOccurrence: nextSpawn,
      message: nextSpawn
        ? `Task updated. Next ${recurrence} due ${nextSpawn.due_date}.`
        : "Task updated.",
    });
  }

  if (body.action === "toggle_before_work") {
    if (task.is_backlog) {
      return privateJson({ error: "Move the item out of backlog before marking before work." }, 400);
    }
    const nextFlag = !task.before_work;
    await sql(
      `update tasks
       set before_work = $1, updated_at = now()
       where id = $2 and owner_key = $3`,
      [nextFlag, task.id, owner],
    );
    const updated = await sql<Task>(`select * from tasks where id = $1`, [task.id]);
    const next = normalizeTask(updated[0]);
    await logActivity(
      owner,
      nextFlag ? "task.before_work" : "task.before_work_clear",
      nextFlag ? `Before work: ${task.title}` : `Cleared before work: ${task.title}`,
      { id: task.id },
    );
    return privateJson({
      task: next,
      message: nextFlag ? "Marked as before work." : "Cleared before work.",
    });
  }

  if (body.action === "complete") {
    if (task.status === "done") {
      return privateJson({ task, message: "Already complete." });
    }
    await sql(
      `update tasks
       set status = 'done', finished_at = coalesce(finished_at, now()), updated_at = now()
       where id = $1 and owner_key = $2`,
      [task.id, owner],
    );
    const updated = await sql<Task>(`select * from tasks where id = $1`, [task.id]);
    const done = normalizeTask(updated[0]);
    const nextOccurrence = await spawnNextOccurrence(done);
    const scored = await recordTodayScore(owner);
    await logActivity(owner, "task.complete", `Completed: ${task.title}`, {
      id: task.id,
      nextDue: nextOccurrence?.due_date ?? null,
    });
    return privateJson({
      task: done,
      nextOccurrence,
      message: nextOccurrence
        ? `Marked complete. Next ${done.recurrence} due ${nextOccurrence.due_date}.`
        : "Marked complete.",
      dailyScore: scored.dailyScore,
      scoreHistory: scored.scoreHistory,
    });
  }

  if (body.action === "reopen") {
    if (task.status !== "done") {
      return privateJson({ task, message: "Already open." });
    }
    await sql(
      `update tasks
       set status = 'open', finished_at = null, updated_at = now()
       where id = $1 and owner_key = $2`,
      [task.id, owner],
    );
    const updated = await sql<Task>(`select * from tasks where id = $1`, [task.id]);
    const scored = await recordTodayScore(owner);
    await logActivity(owner, "task.reopen", `Reopened: ${task.title}`, { id: task.id });
    return privateJson({
      task: normalizeTask(updated[0]),
      message: "Reopened.",
      dailyScore: scored.dailyScore,
      scoreHistory: scored.scoreHistory,
    });
  }

  if (body.action === "postpone") {
    if (task.is_backlog) {
      return privateJson({ error: "Backlog tasks are unscheduled and do not slip." }, 400);
    }
    const today = sgtDateString();
    const result = applyPostpone({ ...task, today });
    if (!result.ok) return privateJson({ error: result.reason }, 400);

    // Due tomorrow (shows under Upcoming, then Due today / Before work on that day).
    // Backlog is only for tasks the user ticks, so postponing never parks a task there.
    await sql(
      `update tasks
       set severity = $1, due_date = $2, postpone_count = $3, must_do = $4,
           is_backlog = false, updated_at = now()
       where id = $5 and owner_key = $6`,
      [
        result.task.severity,
        result.task.due_date,
        result.task.postpone_count,
        result.task.must_do,
        task.id,
        owner,
      ],
    );

    const updated = await sql<Task>(`select * from tasks where id = $1`, [task.id]);
    await logActivity(owner, "task.postpone", `Postponed to tomorrow: ${task.title}`, {
      id: task.id,
      escalated: result.escalated,
      due_date: result.task.due_date,
    });
    return privateJson({
      task: normalizeTask(updated[0]),
      escalated: result.escalated,
      message: result.message,
      today,
    });
  }

  return privateJson({ error: "Unknown action." }, 400);
}

export async function DELETE(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { id?: string };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }
  if (!body.id) return privateJson({ error: "id is required." }, 400);

  const rows = await sql<Task>(
    `select * from tasks where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  if (!rows[0]) return privateJson({ error: "Task not found." }, 404);

  await sql(`delete from tasks where id = $1 and owner_key = $2`, [body.id, auth.owner]);
  await logActivity(auth.owner, "task.delete", `Deleted task: ${rows[0].title}`, {
    id: body.id,
  });
  return privateJson({ deleted: body.id, message: "Task deleted." });
}
