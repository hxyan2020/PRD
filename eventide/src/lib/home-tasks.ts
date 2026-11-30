import type { Task } from "./types";
import { addDays, sgtDateString } from "./time";

function dueKey(task: Task): string {
  return String(task.due_date).slice(0, 10);
}

function dueTimeKey(task: Task): string {
  return task.due_time ?? "99:99";
}

/** Chronological: due date, then due time (unset last), then created_at. */
export function sortTasksChronological(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const due = dueKey(a).localeCompare(dueKey(b));
    if (due !== 0) return due;
    const time = dueTimeKey(a).localeCompare(dueTimeKey(b));
    if (time !== 0) return time;
    return String(a.created_at).localeCompare(String(b.created_at));
  });
}

/**
 * Open tasks for Home: due today or earlier → Today; due tomorrow → Tomorrow.
 * Includes backlog rows that still have a due date in that window (e.g. postponed).
 */
export function partitionTodayTomorrow(
  openTasks: Task[],
  today = sgtDateString(),
): { todayTasks: Task[]; tomorrowTasks: Task[] } {
  const tomorrow = addDays(today, 1);
  const todayTasks: Task[] = [];
  const tomorrowTasks: Task[] = [];
  for (const task of openTasks) {
    if (task.status !== "open") continue;
    const due = dueKey(task);
    if (due <= today) todayTasks.push(task);
    else if (due === tomorrow) tomorrowTasks.push(task);
  }
  return {
    todayTasks: sortTasksChronological(todayTasks),
    tomorrowTasks: sortTasksChronological(tomorrowTasks),
  };
}

/** Group open tasks by due date (YYYY-MM-DD). */
export function groupOpenTasksByDueDate(openTasks: Task[]): Map<string, Task[]> {
  const map = new Map<string, Task[]>();
  for (const task of openTasks) {
    if (task.status !== "open") continue;
    const due = dueKey(task);
    const list = map.get(due) ?? [];
    list.push(task);
    map.set(due, list);
  }
  for (const [date, list] of map) {
    map.set(date, sortTasksChronological(list));
  }
  return map;
}

/** Finished tasks keyed by finished SGT calendar day. */
export function groupFinishedByDate(finished: Task[]): Map<string, Task[]> {
  const map = new Map<string, Task[]>();
  for (const task of finished) {
    if (!task.finished_at) continue;
    const date = sgtDateString(new Date(task.finished_at));
    const list = map.get(date) ?? [];
    list.push(task);
    map.set(date, list);
  }
  return map;
}
