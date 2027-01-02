import { describe, expect, it } from "vitest";
import {
  filterFinishedByRange,
  filterTasksByCategories,
  finishedGroupsByDate,
  groupOpenTasksByDueDate,
  partitionTodayTomorrow,
  sortTasksByCreatedDesc,
  sortTasksChronological,
} from "./home-tasks";
import type { Task } from "./types";

function task(partial: Partial<Task> & Pick<Task, "id" | "due_date">): Task {
  return {
    owner_key: "o",
    kind: "work",
    title: partial.title ?? partial.id,
    severity: "P2",
    due_time: null,
    postpone_count: 0,
    must_do: false,
    is_backlog: false,
    before_work: false,
    status: "open",
    journal_entry_id: null,
    recurrence: "none",
    repeat_date: null,
    series_id: null,
    created_at: "2026-11-30T01:00:00.000Z",
    finished_at: null,
    updated_at: "2026-11-30T01:00:00.000Z",
    ...partial,
  };
}

describe("home-tasks", () => {
  it("sorts chronologically by due date, due time, then created_at", () => {
    const sorted = sortTasksChronological([
      task({ id: "b", due_date: "2026-12-01", created_at: "2026-11-29T12:00:00.000Z" }),
      task({ id: "a", due_date: "2026-11-30", created_at: "2026-11-30T08:00:00.000Z" }),
      task({ id: "c", due_date: "2026-11-30", created_at: "2026-11-30T02:00:00.000Z" }),
      task({ id: "d", due_date: "2026-11-30", due_time: "14:00", created_at: "2026-11-30T09:00:00.000Z" }),
      task({ id: "e", due_date: "2026-11-30", due_time: "09:30", created_at: "2026-11-30T09:00:00.000Z" }),
    ]);
    expect(sorted.map((t) => t.id)).toEqual(["e", "d", "c", "a", "b"]);
  });

  it("sorts each bucket by created_at newest first", () => {
    const sorted = sortTasksByCreatedDesc([
      task({ id: "old", due_date: "2026-11-30", created_at: "2026-11-28T01:00:00.000Z" }),
      task({ id: "new", due_date: "2026-11-30", created_at: "2026-11-30T09:00:00.000Z" }),
      task({ id: "mid", due_date: "2026-12-01", created_at: "2026-11-29T12:00:00.000Z" }),
    ]);
    expect(sorted.map((t) => t.id)).toEqual(["new", "mid", "old"]);
  });

  it("filters tasks by category slugs (empty = all)", () => {
    const rows = [
      task({ id: "a", due_date: "2026-11-30", kind: "work_learn" }),
      task({ id: "b", due_date: "2026-11-30", kind: "health" }),
      task({ id: "c", due_date: "2026-11-30", kind: "relationship" }),
    ];
    expect(filterTasksByCategories(rows, []).map((t) => t.id)).toEqual(["a", "b", "c"]);
    expect(filterTasksByCategories(rows, ["health"]).map((t) => t.id)).toEqual(["b"]);
    expect(filterTasksByCategories(rows, ["work_learn", "relationship"]).map((t) => t.id)).toEqual([
      "a",
      "c",
    ]);
  });

  it("puts overdue and today under Today, tomorrow under Tomorrow", () => {
    const { todayTasks, tomorrowTasks } = partitionTodayTomorrow(
      [
        task({
          id: "overdue",
          due_date: "2026-11-29",
          created_at: "2026-11-28T01:00:00.000Z",
        }),
        task({
          id: "today",
          due_date: "2026-11-30",
          created_at: "2026-11-30T08:00:00.000Z",
        }),
        task({ id: "tmr", due_date: "2026-12-01", is_backlog: true }),
        task({ id: "later", due_date: "2026-12-05" }),
      ],
      "2026-11-30",
    );
    expect(todayTasks.map((t) => t.id)).toEqual(["today", "overdue"]);
    expect(tomorrowTasks.map((t) => t.id)).toEqual(["tmr"]);
  });

  it("ignores unscheduled backlog tasks with no due date", () => {
    const unscheduled = task({ id: "later", due_date: null, is_backlog: true });
    const { todayTasks, tomorrowTasks } = partitionTodayTomorrow(
      [unscheduled, task({ id: "today", due_date: "2026-11-30" })],
      "2026-11-30",
    );
    expect(todayTasks.map((t) => t.id)).toEqual(["today"]);
    expect(tomorrowTasks).toEqual([]);
    expect(groupOpenTasksByDueDate([unscheduled]).size).toBe(0);
    expect(
      sortTasksChronological([unscheduled, task({ id: "dated", due_date: "2026-12-05" })]).map(
        (t) => t.id,
      ),
    ).toEqual(["dated", "later"]);
  });

  it("groups open tasks by due date, newest created first within a day", () => {
    const map = groupOpenTasksByDueDate([
      task({ id: "1", due_date: "2026-11-30", created_at: "2026-11-30T01:00:00.000Z" }),
      task({ id: "2", due_date: "2026-11-30", created_at: "2026-11-29T00:00:00.000Z" }),
      task({ id: "3", due_date: "2026-12-01" }),
    ]);
    expect(map.get("2026-11-30")?.map((t) => t.id)).toEqual(["1", "2"]);
    expect(map.get("2026-12-01")?.map((t) => t.id)).toEqual(["3"]);
  });

  it("filters and groups finished tasks by SGT day / week", () => {
    // 2026-12-02 is Wednesday; week window is Mon 30 Nov → Wed 2 Dec.
    const rows = [
      task({
        id: "today",
        due_date: "2026-12-02",
        status: "done",
        finished_at: "2026-12-02T04:00:00.000Z", // 12:00 SGT Wed
      }),
      task({
        id: "monday",
        due_date: "2026-11-30",
        status: "done",
        finished_at: "2026-11-30T10:00:00.000Z", // 18:00 SGT Mon
      }),
      task({
        id: "last-week",
        due_date: "2026-11-20",
        status: "done",
        finished_at: "2026-11-20T04:00:00.000Z",
      }),
    ];
    expect(filterFinishedByRange(rows, "day", "2026-12-02").map((t) => t.id)).toEqual(["today"]);
    expect(filterFinishedByRange(rows, "week", "2026-12-02").map((t) => t.id)).toEqual([
      "today",
      "monday",
    ]);
    expect(filterFinishedByRange(rows, "all", "2026-12-02").map((t) => t.id)).toEqual([
      "today",
      "monday",
      "last-week",
    ]);
    const groups = finishedGroupsByDate(rows);
    expect(groups.map((g) => g.date)).toEqual(["2026-12-02", "2026-11-30", "2026-11-20"]);
  });
});
