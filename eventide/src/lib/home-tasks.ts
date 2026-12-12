import type { Task } from "./types";
import { addDays, sgtDateString } from "./time";
import { mondayOfWeek, weekRangeEndingFriday } from "./weekly";

export type FinishedRange = "day" | "week" | "all";

/** SGT calendar day a task was finished, or null if unfinished. */
export function finishedSgtDate(task: Task): string | null {
  if (!task.finished_at) return null;
  const ms = Date.parse(String(task.finished_at));
  if (Number.isNaN(ms)) return null;
  return sgtDateString(new Date(ms));
}

/** Inclusive start/end for Day / Week / All finished filters. */
export function finishedRangeBounds(
  range: FinishedRange,
  today = sgtDateString(),
): { start: string | null; end: string | null } {
  if (range === "day") return { start: today, end: today };
  if (range === "week") {
    const { start, end } = weekRangeEndingFriday(today);
    return { start, end };
  }
  return { start: null, end: null };
}

export function filterFinishedByRange(
  finished: Task[],
  range: FinishedRange,
  today = sgtDateString(),
): Task[] {
  const { start, end } = finishedRangeBounds(range, today);
  return finished.filter((task) => {
    const day = finishedSgtDate(task);
    if (!day) return false;
    if (start && day < start) return false;
    if (end && day > end) return false;
    return true;
  });
}

/** Newest finished day first; within a day, newest finish time first. */
export function finishedGroupsByDate(
  finished: Task[],
): { date: string; tasks: Task[] }[] {
  const map = groupFinishedByDate(finished);
  return [...map.entries()]
    .sort((a, b) => b[0].localeCompare(a[0]))
    .map(([date, tasks]) => ({
      date,
      tasks: [...tasks].sort((a, b) =>
        String(b.finished_at ?? "").localeCompare(String(a.finished_at ?? "")),
      ),
    }));
}

/** Monday of the current SGT week (for labels). */
export function currentWeekMonday(today = sgtDateString()): string {
  return mondayOfWeek(today);
}

/** YYYY-MM-DD, or "" for tasks with no due date (unscheduled backlog). */
function dueKey(task: Task): string {
  return task.due_date ? String(task.due_date).slice(0, 10) : "";
}

function dueTimeKey(task: Task): string {
  return task.due_time ?? "99:99";
}

/** Chronological: due date, then due time (unset last), then created_at. */
export function sortTasksChronological(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const due = (dueKey(a) || "9999-12-31").localeCompare(dueKey(b) || "9999-12-31");
    if (due !== 0) return due;
    const time = dueTimeKey(a).localeCompare(dueTimeKey(b));
    if (time !== 0) return time;
    return String(a.created_at).localeCompare(String(b.created_at));
  });
}

/** Newest created first (within a Start box or a Home day list). */
export function sortTasksByCreatedDesc(tasks: Task[]): Task[] {
  return [...tasks].sort((a, b) => {
    const byCreated = String(b.created_at ?? "").localeCompare(String(a.created_at ?? ""));
    if (byCreated !== 0) return byCreated;
    return String(b.id).localeCompare(String(a.id));
  });
}

/**
 * Keep tasks whose `kind` is in `categorySlugs`.
 * Empty / missing slugs = no filter (return a shallow copy).
 */
export function filterTasksByCategories(tasks: Task[], categorySlugs: string[]): Task[] {
  if (categorySlugs.length === 0) return [...tasks];
  const allowed = new Set(categorySlugs);
  return tasks.filter((t) => allowed.has(t.kind));
}

/**
 * Open tasks for Home: due today or earlier → Today; due tomorrow → Tomorrow.
 * Unscheduled backlog tasks (no due date) never appear here.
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
    if (!due) continue;
    if (due <= today) todayTasks.push(task);
    else if (due === tomorrow) tomorrowTasks.push(task);
  }
  return {
    todayTasks: sortTasksByCreatedDesc(todayTasks),
    tomorrowTasks: sortTasksByCreatedDesc(tomorrowTasks),
  };
}

/** Group open tasks by due date (YYYY-MM-DD). */
export function groupOpenTasksByDueDate(openTasks: Task[]): Map<string, Task[]> {
  const map = new Map<string, Task[]>();
  for (const task of openTasks) {
    if (task.status !== "open") continue;
    const due = dueKey(task);
    if (!due) continue;
    const list = map.get(due) ?? [];
    list.push(task);
    map.set(due, list);
  }
  for (const [date, list] of map) {
    map.set(date, sortTasksByCreatedDesc(list));
  }
  return map;
}

/** Finished tasks keyed by finished SGT calendar day. */
export function groupFinishedByDate(finished: Task[]): Map<string, Task[]> {
  const map = new Map<string, Task[]>();
  for (const task of finished) {
    const date = finishedSgtDate(task);
    if (!date) continue;
    const list = map.get(date) ?? [];
    list.push(task);
    map.set(date, list);
  }
  return map;
}
