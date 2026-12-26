import type { PostponeResult, Severity } from "./types";
import { addDays, daysBetween, sgtDateString } from "./time";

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

type SlipState = {
  severity: Severity;
  postpone_count: number;
  must_do: boolean;
};

/** One slip step: +1 under the limit, else escalate P (or mark must-do at P0). */
function applyOneSlip(state: SlipState): SlipState & { escalated: boolean } {
  if (state.must_do) {
    return { ...state, escalated: false };
  }

  if (state.postpone_count < MAX_POSTPONES_BEFORE_ESCALATION) {
    return {
      severity: state.severity,
      postpone_count: state.postpone_count + 1,
      must_do: false,
      escalated: false,
    };
  }

  // All 3 slips already used → escalate one P rank (P0 → must do).
  if (state.severity === "P0") {
    return {
      severity: "P0",
      postpone_count: state.postpone_count + 1,
      must_do: true,
      escalated: true,
    };
  }

  return {
    severity: NEXT_SEVERITY[state.severity],
    postpone_count: 0,
    must_do: false,
    escalated: true,
  };
}

/**
 * Postpone by one day (due date → tomorrow from `today`, else due_date + 1).
 * Backlog tasks never slip; callers must not pass them.
 * After 3 slips are used, the next postpone escalates:
 *   P0 → must do (cannot slip further)
 *   P1 → P0, postpone count resets
 *   P2 → P1, postpone count resets
 *   P3 → P2, postpone count resets
 */
export function applyPostpone(input: {
  severity: Severity;
  due_date: string | null;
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

  const nextDue = addDays(input.today ?? input.due_date ?? sgtDateString(), 1);
  const slipped = applyOneSlip({
    severity: input.severity,
    postpone_count: input.postpone_count,
    must_do: false,
  });

  if (!slipped.escalated) {
    return {
      ok: true,
      escalated: false,
      message: `Moved to tomorrow · due ${nextDue} (${slipped.postpone_count}/${MAX_POSTPONES_BEFORE_ESCALATION} slips used).`,
      task: {
        severity: slipped.severity,
        due_date: nextDue,
        postpone_count: slipped.postpone_count,
        must_do: false,
      },
    };
  }

  if (slipped.must_do) {
    return {
      ok: true,
      escalated: true,
      message: "P0 used all 3 slips — marked must do for tomorrow. No further slips.",
      task: {
        severity: "P0",
        due_date: nextDue,
        postpone_count: slipped.postpone_count,
        must_do: true,
      },
    };
  }

  return {
    ok: true,
    escalated: true,
    message: `${input.severity} used all 3 slips — escalated to ${slipped.severity}, moved to tomorrow · due ${nextDue}.`,
    task: {
      severity: slipped.severity,
      due_date: nextDue,
      postpone_count: slipped.postpone_count,
      must_do: false,
    },
  };
}

/**
 * When a task was due on a past SGT day and is still open/incomplete, apply one
 * slip per missed day (count +1). After all 3 slips are used, the next miss
 * escalates P by one rank (P0 → must do). Catches due date up to `today` so the
 * task stays on Due today without forcing backlog.
 */
export function applyMissedDueDays(input: {
  severity: Severity;
  due_date: string | null;
  postpone_count: number;
  must_do: boolean;
  status: string;
  today: string;
}): PostponeResult | null {
  if (input.status !== "open" || input.must_do || !input.due_date) return null;
  if (input.due_date >= input.today) return null;

  const missed = daysBetween(input.due_date, input.today);
  if (missed <= 0) return null;

  let state: SlipState = {
    severity: input.severity,
    postpone_count: input.postpone_count,
    must_do: false,
  };
  let escalated = false;
  let fromSeverity = input.severity;

  for (let i = 0; i < missed; i++) {
    if (state.must_do) break;
    fromSeverity = state.severity;
    const next = applyOneSlip(state);
    state = {
      severity: next.severity,
      postpone_count: next.postpone_count,
      must_do: next.must_do,
    };
    if (next.escalated) escalated = true;
  }

  let message: string;
  if (state.must_do) {
    message = "Missed due day after 3 slips — marked must do.";
  } else if (escalated) {
    message = `Missed due day after 3 slips — escalated ${fromSeverity} → ${state.severity}.`;
  } else {
    message = `Missed due day — slip ${state.postpone_count}/${MAX_POSTPONES_BEFORE_ESCALATION}.`;
  }

  return {
    ok: true,
    escalated,
    message,
    task: {
      severity: state.severity,
      due_date: input.today,
      postpone_count: state.postpone_count,
      must_do: state.must_do,
    },
  };
}

/** @deprecated Prefer applyMissedDueDays — kept for tests/callers that only escalate at 3 slips. */
export function applyDueDayEscalation(input: {
  severity: Severity;
  due_date: string | null;
  postpone_count: number;
  must_do: boolean;
  status: string;
  today: string;
}): PostponeResult | null {
  // Legacy: escalate only when already at 3 slips and due ≤ today.
  // New path applies slips for each missed day via applyMissedDueDays.
  if (!input.due_date) return null;
  if (input.due_date < input.today) {
    return applyMissedDueDays(input);
  }
  if (input.status !== "open" || input.must_do) return null;
  if (input.postpone_count < MAX_POSTPONES_BEFORE_ESCALATION) return null;
  if (input.due_date > input.today) return null;

  const slipped = applyOneSlip({
    severity: input.severity,
    postpone_count: input.postpone_count,
    must_do: false,
  });

  if (!slipped.escalated) return null;

  if (slipped.must_do) {
    return {
      ok: true,
      escalated: true,
      message: "P0 reached its 4th day after 3 postpones — marked must do.",
      task: {
        severity: "P0",
        due_date: input.due_date,
        postpone_count: slipped.postpone_count,
        must_do: true,
      },
    };
  }

  return {
    ok: true,
    escalated: true,
    message: `${input.severity} reached its 4th day — escalated to ${slipped.severity}.`,
    task: {
      severity: slipped.severity,
      due_date: input.due_date,
      postpone_count: slipped.postpone_count,
      must_do: false,
    },
  };
}
