import { applyPostpone, applyDueDayEscalation, MAX_POSTPONES_BEFORE_ESCALATION } from "./escalation";

describe("applyPostpone", () => {
  const base = {
    severity: "P2" as const,
    due_date: "2026-03-20",
    postpone_count: 0,
    must_do: false,
    status: "open",
  };

  it("slides due date to tomorrow and increments slip count under the limit", () => {
    const result = applyPostpone({ ...base, today: "2026-03-20" });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.task.due_date).toBe("2026-03-21");
    expect(result.task.postpone_count).toBe(1);
    expect(result.escalated).toBe(false);
    expect(result.message).toMatch(/Moved to backlog/);
  });

  it("uses today + 1 when today is provided, even if due_date is further out", () => {
    const result = applyPostpone({
      ...base,
      due_date: "2026-03-25",
      today: "2026-03-20",
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.task.due_date).toBe("2026-03-21");
  });

  it("escalates P3 → P2 after three postpones", () => {
    const result = applyPostpone({
      ...base,
      severity: "P3",
      postpone_count: MAX_POSTPONES_BEFORE_ESCALATION,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.task.severity).toBe("P2");
    expect(result.task.postpone_count).toBe(0);
    expect(result.escalated).toBe(true);
  });

  it("escalates P1 → P0 after three postpones", () => {
    const result = applyPostpone({
      ...base,
      severity: "P1",
      postpone_count: 3,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.task.severity).toBe("P0");
    expect(result.task.postpone_count).toBe(0);
  });

  it("marks P0 as must do after three postpones", () => {
    const result = applyPostpone({
      ...base,
      severity: "P0",
      postpone_count: 3,
    });
    expect(result.ok).toBe(true);
    if (!result.ok) return;
    expect(result.task.must_do).toBe(true);
    expect(result.task.severity).toBe("P0");
    expect(result.escalated).toBe(true);
  });

  it("refuses must-do and completed tasks", () => {
    expect(applyPostpone({ ...base, must_do: true }).ok).toBe(false);
    expect(applyPostpone({ ...base, status: "done" }).ok).toBe(false);
  });
});

describe("applyDueDayEscalation", () => {
  it("auto-escalates when due and already at three slips", () => {
    const result = applyDueDayEscalation({
      severity: "P2",
      due_date: "2026-03-20",
      postpone_count: 3,
      must_do: false,
      status: "open",
      today: "2026-03-20",
    });
    expect(result?.ok).toBe(true);
    if (!result || !result.ok) return;
    expect(result.task.severity).toBe("P1");
    expect(result.task.postpone_count).toBe(0);
  });

  it("does nothing before the fourth day", () => {
    const result = applyDueDayEscalation({
      severity: "P0",
      due_date: "2026-03-21",
      postpone_count: 3,
      must_do: false,
      status: "open",
      today: "2026-03-20",
    });
    expect(result).toBeNull();
  });
});
