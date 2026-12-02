import { describe, expect, it } from "vitest";
import { backlogDueActivation } from "./backlog-due";

const base = {
  is_backlog: true,
  status: "open" as const,
  must_do: false,
  due_date: "2026-12-02",
  updated_at: "2026-12-01T05:25:00.000Z",
};

describe("backlogDueActivation", () => {
  it("returns a backlog task to today once its due day arrives", () => {
    expect(backlogDueActivation(base, "2026-12-02")).toEqual({ due_date: "2026-12-02" });
  });

  it("resurfaces overdue parked tasks due today without keeping the old date", () => {
    expect(
      backlogDueActivation({ ...base, due_date: "2026-11-28" }, "2026-12-02"),
    ).toEqual({ due_date: "2026-12-02" });
  });

  it("keeps future-due backlog parked", () => {
    expect(backlogDueActivation({ ...base, due_date: "2026-12-03" }, "2026-12-02")).toBeNull();
  });

  it("keeps items parked today with a same-day due date until tomorrow", () => {
    expect(
      backlogDueActivation(
        { ...base, updated_at: "2026-12-02T01:00:00.000Z" },
        "2026-12-02",
      ),
    ).toBeNull();
    expect(
      backlogDueActivation(
        { ...base, updated_at: "2026-12-02T01:00:00.000Z" },
        "2026-12-03",
      ),
    ).toEqual({ due_date: "2026-12-03" });
  });

  it("ignores non-backlog, done, and must-do tasks", () => {
    expect(backlogDueActivation({ ...base, is_backlog: false }, "2026-12-02")).toBeNull();
    expect(backlogDueActivation({ ...base, status: "done" }, "2026-12-02")).toBeNull();
    expect(backlogDueActivation({ ...base, must_do: true }, "2026-12-02")).toBeNull();
  });
});
