import type { PostponeResult, Severity } from "./types";
import { addDays } from "./time";

export const MAX_POSTPONES_BEFORE_ESCALATION = 3;

const NEXT_SEVERITY: Record<Exclude<Severity, "P0">, Severity> = {
  P1: "P0",
  P2: "P1",
  P3: "P2",
};

export function escalateSeverity(severity: Severity): Severity | "must_do" {
  if (severity === "P0") return "must_do";
  return NEXT_SEVERITY[severity];
}

/**
 * Postpone by one day (due date → tomorrow from `today`, else due_date + 1).
 * Moves the task to backlog unless it escalates to must-do.
 * After 3 postpones, the next postpone (4th day) escalates:
 *   P0 → must do (cannot slip further)
 *   P1 → P0, postpone count resets
 *   P2 → P1, postpone count resets
 *   P3 → P2, postpone count resets
 */
export function applyPostpone(input: {
  severity: Severity;
  due_date: string;
  postpone_count: number;
  must_do: boolean;
  status: string;
  /** SGT calendar day — when set, due date becomes tomorrow from this day. */
  today?: string;
}): PostponeResult {
  if (input.status !== "open") {
    return { ok: false, reason: "Completed tasks cannot be postponed." };
  }
  if (input.must_do) {
    return { ok: false, reason: "Must-do tasks cannot be postponed." };
  }

  const nextDue = addDays(input.today ?? input.due_date, 1);

  if (input.postpone_count < MAX_POSTPONES_BEFORE_ESCALATION) {
    return {
      ok: true,
      escalated: false,
      message: `Moved to backlog · due ${nextDue} (${input.postpone_count + 1}/${MAX_POSTPONES_BEFORE_ESCALATION} slips used).`,
      task: {
        severity: input.severity,
        due_date: nextDue,
        postpone_count: input.postpone_count + 1,
        must_do: false,
      },
    };
  }

  // 4th day / after 3 postpones → escalate
  if (input.severity === "P0") {
    return {
      ok: true,
      escalated: true,
      message: "P0 postponed 3 times — marked must do for tomorrow. No further slips.",
      task: {
        severity: "P0",
        due_date: nextDue,
        postpone_count: input.postpone_count + 1,
        must_do: true,
      },
    };
  }

  const nextSeverity = NEXT_SEVERITY[input.severity];
  return {
    ok: true,
    escalated: true,
    message: `${input.severity} postponed 3 times — escalated to ${nextSeverity}, moved to backlog · due ${nextDue}.`,
    task: {
      severity: nextSeverity,
      due_date: nextDue,
      postpone_count: 0,
      must_do: false,
    },
  };
}

/** Apply auto-escalation when a task is due and already has 3 postpones (4th calendar day). */
export function applyDueDayEscalation(input: {
  severity: Severity;
  due_date: string;
  postpone_count: number;
  must_do: boolean;
  status: string;
  today: string;
}): PostponeResult | null {
  if (input.status !== "open" || input.must_do) return null;
  if (input.postpone_count < MAX_POSTPONES_BEFORE_ESCALATION) return null;
  if (input.due_date > input.today) return null;

  if (input.severity === "P0") {
    return {
      ok: true,
      escalated: true,
      message: "P0 reached its 4th day after 3 postpones — marked must do.",
      task: {
        severity: "P0",
        due_date: input.due_date,
        postpone_count: input.postpone_count,
        must_do: true,
      },
    };
  }

  const nextSeverity = NEXT_SEVERITY[input.severity];
  return {
    ok: true,
    escalated: true,
    message: `${input.severity} reached its 4th day — escalated to ${nextSeverity}.`,
    task: {
      severity: nextSeverity,
      due_date: input.due_date,
      postpone_count: 0,
      must_do: false,
    },
  };
}
