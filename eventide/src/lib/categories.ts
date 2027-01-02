import { resolveCategoryIcon } from "./category-icons";
import { sql } from "./db";
import type { Category, CategoryRow, Severity, Task } from "./types";
import { asTimestamp } from "./format";

export const DEFAULT_CATEGORIES: { slug: string; label: string; icon: string }[] = [
  { slug: "freedom", label: "Freedom", icon: "compass" },
  { slug: "work_learn", label: "Work & learn", icon: "book" },
  { slug: "relationship", label: "Relationship", icon: "heart" },
  { slug: "health", label: "Health", icon: "leaf" },
  { slug: "experience", label: "Experience", icon: "spark" },
];

export function slugifyCategory(label: string): string {
  const slug = label
    .trim()
    .toLowerCase()
    .replace(/&/g, " and ")
    .replace(/[^a-z0-9]+/g, "_")
    .replace(/^_+|_+$/g, "")
    .slice(0, 48);
  return slug || `category_${Date.now().toString(36)}`;
}

export function migrateLegacyKind(kind: string): Category {
  if (kind === "work") return "work_learn";
  if (kind === "finance") return "freedom";
  return kind;
}

export function normalizeCategory(row: CategoryRow): CategoryRow {
  return {
    ...row,
    icon: resolveCategoryIcon(row.slug, row.icon),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}

export function labelMap(categories: CategoryRow[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const c of categories) map[c.slug] = c.label;
  return map;
}

export function iconMap(categories: CategoryRow[]): Record<string, string> {
  const map: Record<string, string> = {};
  for (const c of categories) map[c.slug] = resolveCategoryIcon(c.slug, c.icon);
  return map;
}

/** Seed defaults once per owner; returns all categories. */
export async function ensureCategories(owner: string): Promise<CategoryRow[]> {
  const existing = (
    await sql<CategoryRow>(
      `select * from categories where owner_key = $1 order by sort_order asc, label asc`,
      [owner],
    )
  ).map(normalizeCategory);

  if (existing.length > 0) return existing;

  let order = 0;
  for (const def of DEFAULT_CATEGORIES) {
    await sql(
      `insert into categories (id, owner_key, slug, label, icon, sort_order)
       values ($1, $2, $3, $4, $5, $6)
       on conflict (owner_key, slug) do nothing`,
      [crypto.randomUUID(), owner, def.slug, def.label, def.icon, order++],
    );
  }

  return (
    await sql<CategoryRow>(
      `select * from categories where owner_key = $1 order by sort_order asc, label asc`,
      [owner],
    )
  ).map(normalizeCategory);
}

export async function ownerHasCategory(owner: string, slug: string): Promise<boolean> {
  const rows = await sql<{ id: string }>(
    `select id from categories where owner_key = $1 and slug = $2`,
    [owner, slug],
  );
  return rows.length > 0;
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
  opts: {
    excludeId?: string;
    limit?: number;
    categoryLabel?: string;
  } = {},
): MustRecommendation[] {
  const limit = opts.limit ?? 3;
  const label = opts.categoryLabel ?? category;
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
          ? `You postponed a ${label} task — promote this backlog item to today’s must.`
          : `Also waiting in ${label} backlog.`,
    }));
}
