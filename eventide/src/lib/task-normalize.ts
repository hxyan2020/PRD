import { migrateLegacyKind } from "./categories";
import { asDateString, asTimeString, asTimestamp } from "./format";
import { parseRecurrence } from "./recurrence";
import type { Task } from "./types";

export function normalizeTask(row: Task): Task {
  return {
    ...row,
    kind: migrateLegacyKind(String(row.kind)),
    due_date: row.due_date ? asDateString(row.due_date) : null,
    due_time: asTimeString(row.due_time),
    is_backlog: Boolean(row.is_backlog),
    must_do: Boolean(row.must_do),
    before_work: Boolean(row.before_work),
    recurrence: parseRecurrence(row.recurrence),
    repeat_date: row.repeat_date ? asDateString(row.repeat_date) : null,
    series_id: row.series_id ? String(row.series_id) : null,
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    finished_at: asTimestamp(row.finished_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}
