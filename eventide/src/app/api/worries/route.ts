import { logActivity } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import { sql } from "@/lib/db";
import { isBlankHtml, plainTextFromHtml, sanitizeHtml } from "@/lib/rich-text";
import {
  normalizeWorry,
  normalizeWorryNote,
  type Worry,
  type WorryNote,
  type WorryNoteKind,
} from "@/lib/worries";

export const dynamic = "force-dynamic";

async function loadWorries(owner: string): Promise<Worry[]> {
  const worries = (
    await sql<Worry>(
      `select * from worries where owner_key = $1 order by created_at desc limit 500`,
      [owner],
    )
  ).map((row) => normalizeWorry({ ...row, notes: [] }));

  if (worries.length === 0) return [];

  const ids = worries.map((w) => w.id);
  const notes = (
    await sql<WorryNote>(
      `select * from worry_notes
       where owner_key = $1 and worry_id = any($2::text[])
       order by created_at asc`,
      [owner, ids],
    )
  ).map(normalizeWorryNote);

  const byWorry: Record<string, WorryNote[]> = {};
  for (const note of notes) {
    (byWorry[note.worry_id] ??= []).push(note);
  }
  return worries.map((w) => ({ ...w, notes: byWorry[w.id] ?? [] }));
}

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  return privateJson({ worries: await loadWorries(auth.owner) });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: {
    title?: string;
    /** Optional notes when creating a worry (three-field form). */
    canDo?: string;
    outOfControl?: string;
    /** Add a note in the same request when creating a worry. */
    noteKind?: WorryNoteKind;
    noteBody?: string;
    /** Or add a note to an existing worry. */
    worryId?: string;
    kind?: WorryNoteKind;
    body?: string;
    action?: "create_worry" | "add_note";
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const action =
    body.action ??
    (body.worryId && (body.kind || body.noteKind) ? "add_note" : "create_worry");

  if (action === "add_note") {
    const worryId = body.worryId;
    if (!worryId) return privateJson({ error: "worryId is required." }, 400);
    const kind: WorryNoteKind =
      (body.kind ?? body.noteKind) === "out_of_control" ? "out_of_control" : "can_do";
    const noteBody = sanitizeHtml(body.body ?? body.noteBody ?? "");
    if (isBlankHtml(noteBody)) {
      return privateJson(
        { error: "Write what you can do, or what is out of your control." },
        400,
      );
    }

    const parent = await sql<{ id: string }>(
      `select id from worries where id = $1 and owner_key = $2`,
      [worryId, auth.owner],
    );
    if (!parent[0]) return privateJson({ error: "Worry not found." }, 404);

    const id = crypto.randomUUID();
    await sql(
      `insert into worry_notes (id, owner_key, worry_id, kind, body) values ($1, $2, $3, $4, $5)`,
      [id, auth.owner, worryId, kind, noteBody],
    );
    await sql(`update worries set updated_at = now() where id = $1 and owner_key = $2`, [
      worryId,
      auth.owner,
    ]);
    const rows = await sql<WorryNote>(`select * from worry_notes where id = $1`, [id]);
    await logActivity(
      auth.owner,
      "worry.note_create",
      kind === "can_do" ? "Added something you can do." : "Marked something out of your control.",
      { worryId, noteId: id, kind },
    );
    return privateJson(
      { note: normalizeWorryNote(rows[0]), worries: await loadWorries(auth.owner), message: "Added." },
      201,
    );
  }

  const title = sanitizeHtml(body.title ?? "");
  if (isBlankHtml(title)) return privateJson({ error: "Write down the worry." }, 400);
  const id = crypto.randomUUID();
  await sql(`insert into worries (id, owner_key, title) values ($1, $2, $3)`, [
    id,
    auth.owner,
    title,
  ]);

  const canDo = sanitizeHtml(body.canDo ?? "");
  const outOfControl = sanitizeHtml(body.outOfControl ?? "");
  if (!isBlankHtml(canDo)) {
    await sql(
      `insert into worry_notes (id, owner_key, worry_id, kind, body) values ($1, $2, $3, $4, $5)`,
      [crypto.randomUUID(), auth.owner, id, "can_do", canDo],
    );
  }
  if (!isBlankHtml(outOfControl)) {
    await sql(
      `insert into worry_notes (id, owner_key, worry_id, kind, body) values ($1, $2, $3, $4, $5)`,
      [crypto.randomUUID(), auth.owner, id, "out_of_control", outOfControl],
    );
  }

  // Legacy single-note create payload.
  const noteBody = sanitizeHtml(body.noteBody ?? body.body ?? "");
  const noteKind: WorryNoteKind =
    (body.noteKind ?? body.kind) === "out_of_control" ? "out_of_control" : "can_do";
  if (
    !isBlankHtml(noteBody) &&
    isBlankHtml(canDo) &&
    isBlankHtml(outOfControl)
  ) {
    await sql(
      `insert into worry_notes (id, owner_key, worry_id, kind, body) values ($1, $2, $3, $4, $5)`,
      [crypto.randomUUID(), auth.owner, id, noteKind, noteBody],
    );
  }

  await logActivity(
    auth.owner,
    "worry.create",
    `Worry saved: ${plainTextFromHtml(title).slice(0, 80)}`,
    { id },
  );
  return privateJson(
    { worries: await loadWorries(auth.owner), message: "Saved to Worry corner." },
    201,
  );
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const owner = auth.owner;

  let body: {
    id?: string;
    title?: string;
    canDo?: string;
    outOfControl?: string;
    noteId?: string;
    kind?: WorryNoteKind;
    body?: string;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  if (body.noteId) {
    const existing = await sql<WorryNote>(
      `select * from worry_notes where id = $1 and owner_key = $2`,
      [body.noteId, owner],
    );
    if (!existing[0]) return privateJson({ error: "Note not found." }, 404);
    const current = normalizeWorryNote(existing[0]);
    const noteBody =
      body.body !== undefined ? sanitizeHtml(body.body) : sanitizeHtml(current.body);
    if (isBlankHtml(noteBody)) return privateJson({ error: "Note text is required." }, 400);
    const kind: WorryNoteKind =
      body.kind === "out_of_control" || body.kind === "can_do" ? body.kind : current.kind;
    await sql(
      `update worry_notes set body = $1, kind = $2, updated_at = now() where id = $3 and owner_key = $4`,
      [noteBody, kind, current.id, owner],
    );
    await sql(`update worries set updated_at = now() where id = $1 and owner_key = $2`, [
      current.worry_id,
      owner,
    ]);
    await logActivity(owner, "worry.note_update", "Worry note updated.", {
      noteId: current.id,
      worryId: current.worry_id,
    });
    return privateJson({ worries: await loadWorries(owner), message: "Updated." });
  }

  if (!body.id) return privateJson({ error: "id is required." }, 400);
  const worryId = body.id;
  const existing = await sql<Worry>(
    `select * from worries where id = $1 and owner_key = $2`,
    [worryId, owner],
  );
  if (!existing[0]) return privateJson({ error: "Worry not found." }, 404);
  const title =
    body.title !== undefined
      ? sanitizeHtml(body.title)
      : sanitizeHtml(normalizeWorry(existing[0]).title);
  if (isBlankHtml(title)) return privateJson({ error: "Write down the worry." }, 400);
  await sql(
    `update worries set title = $1, updated_at = now() where id = $2 and owner_key = $3`,
    [title, worryId, owner],
  );

  async function syncKind(kind: WorryNoteKind, raw: string | undefined) {
    if (raw === undefined) return;
    const nextBody = sanitizeHtml(raw);
    await sql(`delete from worry_notes where owner_key = $1 and worry_id = $2 and kind = $3`, [
      owner,
      worryId,
      kind,
    ]);
    if (!isBlankHtml(nextBody)) {
      await sql(
        `insert into worry_notes (id, owner_key, worry_id, kind, body) values ($1, $2, $3, $4, $5)`,
        [crypto.randomUUID(), owner, worryId, kind, nextBody],
      );
    }
  }

  await syncKind("can_do", body.canDo);
  await syncKind("out_of_control", body.outOfControl);

  await logActivity(
    owner,
    "worry.update",
    `Worry updated: ${plainTextFromHtml(title).slice(0, 80)}`,
    { id: worryId },
  );
  return privateJson({ worries: await loadWorries(owner), message: "Updated." });
}

export async function DELETE(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: { id?: string; noteId?: string };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  if (body.noteId) {
    const existing = await sql<WorryNote>(
      `select * from worry_notes where id = $1 and owner_key = $2`,
      [body.noteId, auth.owner],
    );
    if (!existing[0]) return privateJson({ error: "Note not found." }, 404);
    await sql(`delete from worry_notes where id = $1 and owner_key = $2`, [
      body.noteId,
      auth.owner,
    ]);
    await sql(`update worries set updated_at = now() where id = $1 and owner_key = $2`, [
      existing[0].worry_id,
      auth.owner,
    ]);
    await logActivity(auth.owner, "worry.note_delete", "Worry note removed.", {
      noteId: body.noteId,
    });
    return privateJson({ deletedNote: body.noteId, worries: await loadWorries(auth.owner), message: "Removed." });
  }

  if (!body.id) return privateJson({ error: "id is required." }, 400);
  const existing = await sql<{ id: string }>(
    `select id from worries where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  if (!existing[0]) return privateJson({ error: "Worry not found." }, 404);
  await sql(`delete from worries where id = $1 and owner_key = $2`, [body.id, auth.owner]);
  await logActivity(auth.owner, "worry.delete", "Worry removed.", { id: body.id });
  return privateJson({ deleted: body.id, worries: await loadWorries(auth.owner), message: "Removed." });
}
