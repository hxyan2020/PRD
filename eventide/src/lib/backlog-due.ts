import { sgtDateString } from "./time";
import type { Task } from "./types";

type BacklogCandidate = Pick<
  Task,
  "is_backlog" | "status" | "must_do" | "due_date" | "updated_at"
>;

/**
 * A parked (backlog) task whose due day has arrived returns to the open lists:
 * Due today, or Before work when it carries that flag. Items parked earlier today
 * with a same-day due date stay parked until the next SGT day. Overdue parked
 * items resurface due today (no slip — they were deliberately parked, not missed).
 */
export function backlogDueActivation(
  task: BacklogCandidate,
  today: string,
): { due_date: string } | null {
  if (!task.is_backlog || task.status !== "open" || task.must_do) return null;
  const due = String(task.due_date).slice(0, 10);
  if (due > today) return null;

  if (due === today) {
    const parkedDay = task.updated_at ? sgtDateString(new Date(task.updated_at)) : "";
    if (parkedDay === today) return null;
  }

  return { due_date: today };
}
