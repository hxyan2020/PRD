import { logActivity } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import { normalizeCheerUp, type CheerUp } from "@/lib/cheer-ups";
import { sql } from "@/lib/db";
import { isBlankHtml, plainTextFromHtml, sanitizeHtml } from "@/lib/rich-text";

export const dynamic = "force-dynamic";

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const rows = (
    await sql<CheerUp>(
      `select * from cheer_ups where owner_key = $1 order by created_at desc limit 500`,
      [auth.owner],
    )
  ).map(normalizeCheerUp);

  return privateJson({ cheerUps: rows });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { title?: string; whyText?: string; newToTry?: boolean };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const title = sanitizeHtml(body.title ?? "");
  if (isBlankHtml(title)) {
    return privateJson({ error: "Write something that cheers you up." }, 400);
  }
  const whyText = sanitizeHtml(body.whyText ?? "");
  const newToTry = Boolean(body.newToTry);

  const id = crypto.randomUUID();
  await sql(
    `insert into cheer_ups (id, owner_key, title, why_text, new_to_try) values ($1, $2, $3, $4, $5)`,
    [id, auth.owner, title, whyText, newToTry],
  );
  const rows = await sql<CheerUp>(`select * from cheer_ups where id = $1`, [id]);
  await logActivity(
    auth.owner,
    "cheer_up.create",
    `Cheer-up saved: ${plainTextFromHtml(title).slice(0, 80)}`,
    { id, newToTry },
  );
  return privateJson({ cheerUp: normalizeCheerUp(rows[0]), message: "Saved to Things that cheer me up." }, 201);
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { id?: string; title?: string; whyText?: string; newToTry?: boolean };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }
  if (!body.id) return privateJson({ error: "id is required." }, 400);

  const existing = await sql<CheerUp>(
    `select * from cheer_ups where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  if (!existing[0]) return privateJson({ error: "Not found." }, 404);
  const current = normalizeCheerUp(existing[0]);

  const title =
    body.title !== undefined ? sanitizeHtml(body.title) : sanitizeHtml(current.title);
  if (isBlankHtml(title)) {
    return privateJson({ error: "Write something that cheers you up." }, 400);
  }
  const whyText =
    body.whyText !== undefined ? sanitizeHtml(body.whyText) : sanitizeHtml(current.why_text);
  const newToTry = body.newToTry !== undefined ? Boolean(body.newToTry) : current.new_to_try;

  await sql(
    `update cheer_ups set title = $1, why_text = $2, new_to_try = $3, updated_at = now() where id = $4 and owner_key = $5`,
    [title, whyText, newToTry, current.id, auth.owner],
  );
  const rows = await sql<CheerUp>(`select * from cheer_ups where id = $1`, [current.id]);
  await logActivity(
    auth.owner,
    "cheer_up.update",
    `Cheer-up updated: ${plainTextFromHtml(title).slice(0, 80)}`,
    { id: current.id, newToTry },
  );
  return privateJson({ cheerUp: normalizeCheerUp(rows[0]), message: "Updated." });
}

export async function DELETE(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { id?: string };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }
  if (!body.id) return privateJson({ error: "id is required." }, 400);

  const existing = await sql<CheerUp>(
    `select id from cheer_ups where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  if (!existing[0]) return privateJson({ error: "Not found." }, 404);

  await sql(`delete from cheer_ups where id = $1 and owner_key = $2`, [body.id, auth.owner]);
  await logActivity(auth.owner, "cheer_up.delete", "Cheer-up removed.", { id: body.id });
  return privateJson({ deleted: body.id, message: "Removed." });
}
