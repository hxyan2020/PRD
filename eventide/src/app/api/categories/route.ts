import { logActivity } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import { ensureCategories, normalizeCategory, slugifyCategory } from "@/lib/categories";
import { defaultIconForSlug, isCategoryIconKey } from "@/lib/category-icons";
import { sql } from "@/lib/db";
import type { CategoryRow } from "@/lib/types";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const categories = await ensureCategories(auth.owner);
  return privateJson({ categories });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  await ensureCategories(auth.owner);

  let body: { label?: string; slug?: string; icon?: string };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const label = (body.label ?? "").trim();
  if (!label) return privateJson({ error: "Label is required." }, 400);
  const slug = (body.slug?.trim() || slugifyCategory(label)).slice(0, 48);
  if (!slug) return privateJson({ error: "Slug is required." }, 400);
  const icon =
    body.icon && isCategoryIconKey(body.icon) ? body.icon : defaultIconForSlug(slug);

  const existing = await sql<{ id: string }>(
    `select id from categories where owner_key = $1 and slug = $2`,
    [auth.owner, slug],
  );
  if (existing[0]) return privateJson({ error: "A category with that slug already exists." }, 409);

  const max = await sql<{ m: number | null }>(
    `select max(sort_order) as m from categories where owner_key = $1`,
    [auth.owner],
  );
  const sortOrder = Number(max[0]?.m ?? -1) + 1;
  const id = crypto.randomUUID();
  await sql(
    `insert into categories (id, owner_key, slug, label, icon, sort_order) values ($1, $2, $3, $4, $5, $6)`,
    [id, auth.owner, slug, label, icon, sortOrder],
  );
  const rows = await sql<CategoryRow>(`select * from categories where id = $1`, [id]);
  const category = normalizeCategory(rows[0]);
  await logActivity(auth.owner, "category.create", `Category added: ${category.label}`, {
    id,
    slug,
  });
  return privateJson({ category }, 201);
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { id?: string; label?: string; slug?: string; icon?: string; sort_order?: number };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }
  if (!body.id) return privateJson({ error: "id is required." }, 400);

  const rows = await sql<CategoryRow>(
    `select * from categories where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  const current = rows[0] ? normalizeCategory(rows[0]) : undefined;
  if (!current) return privateJson({ error: "Category not found." }, 404);

  const label = body.label !== undefined ? body.label.trim() : current.label;
  if (!label) return privateJson({ error: "Label is required." }, 400);
  const slug =
    body.slug !== undefined
      ? (body.slug.trim() || slugifyCategory(label)).slice(0, 48)
      : current.slug;
  const sortOrder = body.sort_order ?? current.sort_order;
  const icon =
    body.icon !== undefined
      ? isCategoryIconKey(body.icon)
        ? body.icon
        : current.icon
      : current.icon;

  if (slug !== current.slug) {
    const clash = await sql<{ id: string }>(
      `select id from categories where owner_key = $1 and slug = $2 and id <> $3`,
      [auth.owner, slug, current.id],
    );
    if (clash[0]) return privateJson({ error: "A category with that slug already exists." }, 409);
    await sql(`update tasks set kind = $1, updated_at = now() where owner_key = $2 and kind = $3`, [
      slug,
      auth.owner,
      current.slug,
    ]);
  }

  await sql(
    `update categories
     set label = $1, slug = $2, icon = $3, sort_order = $4, updated_at = now()
     where id = $5 and owner_key = $6`,
    [label, slug, icon, sortOrder, current.id, auth.owner],
  );
  const updated = await sql<CategoryRow>(`select * from categories where id = $1`, [current.id]);
  const category = normalizeCategory(updated[0]);
  await logActivity(auth.owner, "category.update", `Category updated: ${category.label}`, {
    id: category.id,
    slug: category.slug,
  });
  return privateJson({ category });
}

export async function DELETE(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { id?: string; reassignTo?: string };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }
  if (!body.id) return privateJson({ error: "id is required." }, 400);

  const rows = await sql<CategoryRow>(
    `select * from categories where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  const current = rows[0];
  if (!current) return privateJson({ error: "Category not found." }, 404);

  const others = await sql<CategoryRow>(
    `select * from categories where owner_key = $1 and id <> $2 order by sort_order asc`,
    [auth.owner, current.id],
  );
  if (others.length === 0) {
    return privateJson({ error: "Keep at least one category." }, 400);
  }

  const reassignSlug =
    body.reassignTo && others.some((c) => c.slug === body.reassignTo)
      ? body.reassignTo
      : others[0].slug;

  await sql(`update tasks set kind = $1, updated_at = now() where owner_key = $2 and kind = $3`, [
    reassignSlug,
    auth.owner,
    current.slug,
  ]);
  await sql(`delete from categories where id = $1 and owner_key = $2`, [current.id, auth.owner]);
  await logActivity(auth.owner, "category.delete", `Deleted category: ${current.label}`, {
    id: current.id,
    reassignedTo: reassignSlug,
  });
  return privateJson({
    deleted: current.id,
    reassignedTo: reassignSlug,
    message: `Deleted ${current.label}. Tasks moved to ${reassignSlug}.`,
  });
}
