import { describe, expect, it } from "vitest";
import { applyMutationToDashboard, type OfflineDashboard } from "./offline-journal";
import type { JournalEntry, Task } from "./types";

function task(partial: Partial<Task> & Pick<Task, "id" | "title">): Task {
  return {
    owner_key: "o",
    kind: "work_learn",
    severity: "P2",
    due_date: "2026-12-19",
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
    created_at: "2026-12-19T01:00:00.000Z",
    finished_at: null,
    updated_at: "2026-12-19T01:00:00.000Z",
    ...partial,
  };
}

function dash(tasks: Task[], entries: JournalEntry[] = []): OfflineDashboard {
  return {
    today: "2026-12-19",
    todayEntry: null,
    entries,
    tasks,
    backlog: [],
    finished: [],
    activeGratitudes: [],
    categories: [],
  };
}

describe("offline journal mutations", () => {
  it("completes a task locally", () => {
    const next = applyMutationToDashboard(dash([task({ id: "t1", title: "Ship" })]), {
      path: "/api/tasks",
      method: "PATCH",
      body: { id: "t1", action: "complete" },
    });
    expect(next.tasks).toHaveLength(0);
    expect(next.finished[0]?.id).toBe("t1");
    expect(next.finished[0]?.status).toBe("done");
  });

  it("updates a gratitude note locally", () => {
    const entry: JournalEntry = {
      id: "g1",
      owner_key: "o",
      entry_date: "2026-12-19",
      work_text: "",
      finance_text: "",
      gratitude_text: "old",
      gratitude_severity: "P2",
      created_at: "2026-12-19T01:00:00.000Z",
      updated_at: "2026-12-19T01:00:00.000Z",
    };
    const next = applyMutationToDashboard(dash([], [entry]), {
      path: "/api/gratitude",
      method: "PATCH",
      body: { id: "g1", gratitudeText: "edited offline", gratitudeSeverity: "P1" },
    });
    expect(next.entries[0]?.gratitude_text).toBe("edited offline");
    expect(next.entries[0]?.gratitude_severity).toBe("P1");
    expect(next.coolingGratitudes?.[0]?.gratitude_text).toBe("edited offline");
  });
});
