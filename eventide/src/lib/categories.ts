import type { Category, Severity, Task } from "./types";

export const CATEGORIES: Category[] = [
  "freedom",
  "work_learn",
  "relationship",
  "health",
  "experience",
];

export const CATEGORY_LABELS: Record<Category, string> = {
  freedom: "Freedom",
  work_learn: "Work & learn",
  relationship: "Relationship",
  health: "Health",
  experience: "Experience",
};

export function isCategory(value: string): value is Category {
  return (CATEGORIES as string[]).includes(value);
}

export function migrateLegacyKind(kind: string): Category {
  if (kind === "work") return "work_learn";
  if (kind === "finance") return "freedom";
  if (isCategory(kind)) return kind;
  return "work_learn";
}

const SEV_RANK: Record<Severity, number> = { P0: 0, P1: 1, P2: 2, P3: 3 };

export type MustRecommendation = {
  task: Task;
  reason: string;
};

/**
 * After postponing in a category, recommend promoting other backlog items
 * in that category to today's must — highest severity / oldest first.
 */
export function recommendBacklogMustDos(
  tasks: Task[],
  category: Category,
  opts: { excludeId?: string; limit?: number } = {},
): MustRecommendation[] {
  const limit = opts.limit ?? 3;
  return tasks
    .filter(
      (t) =>
        t.status === "open" &&
        t.is_backlog &&
        !t.must_do &&
        t.kind === category &&
        t.id !== opts.excludeId,
    )
    .sort((a, b) => {
      const sev = SEV_RANK[a.severity] - SEV_RANK[b.severity];
      if (sev !== 0) return sev;
      return String(a.created_at).localeCompare(String(b.created_at));
    })
    .slice(0, limit)
    .map((task, index) => ({
      task,
      reason:
        index === 0
          ? `You postponed a ${CATEGORY_LABELS[category]} task — promote this backlog item to today’s must.`
          : `Also waiting in ${CATEGORY_LABELS[category]} backlog.`,
    }));
}
