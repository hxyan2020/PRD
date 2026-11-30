import { recommendBacklogMustDos, slugifyCategory } from "./categories";
import type { Task } from "./types";

function task(partial: Partial<Task> & Pick<Task, "id" | "kind" | "title" | "severity">): Task {
  return {
    owner_key: "production:user:dev",
    due_date: "2026-12-10",
    due_time: null,
    postpone_count: 0,
    must_do: false,
    before_work: false,
    status: "open",
    is_backlog: true,
    journal_entry_id: null,
    recurrence: "none",
    repeat_date: null,
    series_id: null,
    created_at: "2026-11-01T00:00:00.000Z",
    finished_at: null,
    updated_at: "2026-11-01T00:00:00.000Z",
    ...partial,
  };
}

describe("slugifyCategory", () => {
  it("turns labels into stable slugs", () => {
    expect(slugifyCategory("Work & learn")).toBe("work_and_learn");
    expect(slugifyCategory("  Health!! ")).toBe("health");
  });
});

describe("recommendBacklogMustDos", () => {
  it("ranks same-category backlog by severity and skips the postponed task", () => {
    const tasks = [
      task({ id: "postponed", kind: "health", title: "Run 5k", severity: "P1", is_backlog: false }),
      task({
        id: "b1",
        kind: "health",
        title: "Stretch",
        severity: "P2",
        created_at: "2026-11-02T00:00:00.000Z",
      }),
      task({
        id: "b0",
        kind: "health",
        title: "Sleep 8h",
        severity: "P0",
        created_at: "2026-11-03T00:00:00.000Z",
      }),
      task({ id: "other", kind: "freedom", title: "Invest", severity: "P0" }),
      task({ id: "doneish", kind: "health", title: "Old", severity: "P0", must_do: true }),
    ];
    const recs = recommendBacklogMustDos(tasks, "health", {
      excludeId: "postponed",
      categoryLabel: "Health",
    });
    expect(recs.map((r) => r.task.id)).toEqual(["b0", "b1"]);
    expect(recs[0].reason).toMatch(/Health/);
  });
});
