import { requireOwner, privateJson } from "@/lib/auth";
import { CATEGORY_LABELS, isCategory, migrateLegacyKind, recommendBacklogMustDos } from "@/lib/categories";
import { sql } from "@/lib/db";
import { applyPostpone } from "@/lib/escalation";
import { asDateString, asTimestamp } from "@/lib/format";
import { sgtDateString } from "@/lib/time";
import type { Category, Severity, Task } from "@/lib/types";

export const dynamic = "force-dynamic";

function normalizeTask(row: Task): Task {
  return {
    ...row,
    kind: migrateLegacyKind(String(row.kind)),
    due_date: asDateString(row.due_date),
    is_backlog: Boolean(row.is_backlog),
    must_do: Boolean(row.must_do),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    finished_at: asTimestamp(row.finished_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}

async function loadOpenTasks(owner: string): Promise<Task[]> {
  return (
    await sql<Task>(`select * from tasks where owner_key = $1 and status = 'open'`, [owner])
  ).map(normalizeTask);
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const owner = auth.owner;

  let body: {
    action?: "create_backlog";
    category?: string;
    title?: string;
    severity?: Severity;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  if (body.action !== "create_backlog") {
    return privateJson({ error: "Unknown action." }, 400);
  }
  if (!body.category || !isCategory(body.category)) {
    return privateJson({ error: "Valid category is required." }, 400);
  }
  const title = (body.title ?? "").trim();
  if (!title) return privateJson({ error: "Backlog title is required." }, 400);

  const today = sgtDateString();
  const id = crypto.randomUUID();
  const severity: Severity = body.severity ?? "P2";
  await sql(
    `insert into tasks (id, owner_key, kind, title, severity, due_date, is_backlog)
     values ($1, $2, $3, $4, $5, $6, true)`,
    [id, owner, body.category, title, severity, today],
  );
  const rows = await sql<Task>(`select * from tasks where id = $1`, [id]);
  return privateJson({ task: normalizeTask(rows[0]), message: "Backlog item saved." }, 201);
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const owner = auth.owner;

  let body: {
    id?: string;
    ids?: string[];
    action?: "postpone" | "complete" | "promote_must";
    backlogTitles?: string[];
    backlogSeverity?: Severity;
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

  if (body.action === "complete") {
    await sql(
      `update tasks
       set status = 'done', finished_at = coalesce(finished_at, now()), updated_at = now()
       where id = $1 and owner_key = $2`,
      [task.id, owner],
    );
    const updated = await sql<Task>(`select * from tasks where id = $1`, [task.id]);
    return privateJson({ task: normalizeTask(updated[0]), message: "Marked complete." });
  }

  if (body.action === "postpone") {
    const result = applyPostpone(task);
    if (!result.ok) return privateJson({ error: result.reason }, 400);

    await sql(
      `update tasks
       set severity = $1, due_date = $2, postpone_count = $3, must_do = $4, updated_at = now()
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

    const createdBacklog: Task[] = [];
    const titles = (body.backlogTitles ?? [])
      .map((t) => t.trim())
      .filter(Boolean)
      .slice(0, 8);
    const backlogSeverity: Severity = body.backlogSeverity ?? "P2";
    const today = sgtDateString();
    for (const title of titles) {
      const id = crypto.randomUUID();
      await sql(
        `insert into tasks (id, owner_key, kind, title, severity, due_date, is_backlog)
         values ($1, $2, $3, $4, $5, $6, true)`,
        [id, owner, task.kind, title, backlogSeverity, today],
      );
      const created = await sql<Task>(`select * from tasks where id = $1`, [id]);
      if (created[0]) createdBacklog.push(normalizeTask(created[0]));
    }

    const open = await loadOpenTasks(owner);
    const recommendations = recommendBacklogMustDos(open, task.kind as Category, {
      excludeId: task.id,
      limit: 3,
    });

    const updated = await sql<Task>(`select * from tasks where id = $1`, [task.id]);
    const categoryLabel = CATEGORY_LABELS[task.kind as Category] ?? task.kind;
    return privateJson({
      task: normalizeTask(updated[0]),
      escalated: result.escalated,
      message: result.message,
      today,
      category: task.kind,
      categoryLabel,
      createdBacklog,
      recommendations: recommendations.map((r) => ({
        id: r.task.id,
        title: r.task.title,
        severity: r.task.severity,
        reason: r.reason,
      })),
      prompt: `You postponed a ${categoryLabel} task. Capture backlog for ${categoryLabel}, and consider marking other backlog items as today’s must.`,
    });
  }

  return privateJson({ error: "Unknown action." }, 400);
}
