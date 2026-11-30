import { requireOwner, privateJson } from "@/lib/auth";
import { sql } from "@/lib/db";
import { applyPostpone } from "@/lib/escalation";
import { asDateString } from "@/lib/format";
import { sgtDateString } from "@/lib/time";
import type { Task } from "@/lib/types";

export const dynamic = "force-dynamic";

function normalizeTask(row: Task): Task {
  return { ...row, due_date: asDateString(row.due_date) };
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { id?: string; action?: "postpone" | "complete" };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  if (!body.id || !body.action) {
    return privateJson({ error: "id and action are required." }, 400);
  }

  const rows = await sql<Task>(
    `select * from tasks where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  const task = rows[0] ? normalizeTask(rows[0]) : undefined;
  if (!task) return privateJson({ error: "Task not found." }, 404);

  if (body.action === "complete") {
    await sql(
      `update tasks set status = 'done', updated_at = now() where id = $1 and owner_key = $2`,
      [task.id, auth.owner],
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
        auth.owner,
      ],
    );
    const updated = await sql<Task>(`select * from tasks where id = $1`, [task.id]);
    return privateJson({
      task: normalizeTask(updated[0]),
      escalated: result.escalated,
      message: result.message,
      today: sgtDateString(),
    });
  }

  return privateJson({ error: "Unknown action." }, 400);
}
