import { asTimestamp } from "./format";
import {
  ATTACHMENT_MAX_BYTES,
  ATTACHMENT_MAX_PER_PARENT,
  isAllowedMime,
  sanitizeFilename,
  type AttachmentMeta,
} from "./attachments";
import { sql } from "./db";

type AttachmentRow = AttachmentMeta & { data?: Uint8Array | Buffer | null };

function normalizeMeta(row: AttachmentRow): AttachmentMeta {
  return {
    id: row.id,
    owner_key: row.owner_key,
    journal_entry_id: row.journal_entry_id ? String(row.journal_entry_id) : null,
    task_id: row.task_id ? String(row.task_id) : null,
    filename: String(row.filename ?? "file"),
    mime_type: String(row.mime_type ?? "application/octet-stream"),
    byte_size: Number(row.byte_size) || 0,
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
  };
}

export async function listAttachmentsForJournal(
  owner: string,
  journalEntryId: string,
): Promise<AttachmentMeta[]> {
  const rows = await sql<AttachmentRow>(
    `select id, owner_key, journal_entry_id, task_id, filename, mime_type, byte_size, created_at
     from attachments
     where owner_key = $1 and journal_entry_id = $2
     order by created_at asc`,
    [owner, journalEntryId],
  );
  return rows.map(normalizeMeta);
}

export async function listAttachmentsForTask(
  owner: string,
  taskId: string,
): Promise<AttachmentMeta[]> {
  const rows = await sql<AttachmentRow>(
    `select id, owner_key, journal_entry_id, task_id, filename, mime_type, byte_size, created_at
     from attachments
     where owner_key = $1 and task_id = $2
     order by created_at asc`,
    [owner, taskId],
  );
  return rows.map(normalizeMeta);
}

export async function listAttachmentsForJournals(
  owner: string,
  journalEntryIds: string[],
): Promise<AttachmentMeta[]> {
  if (journalEntryIds.length === 0) return [];
  const rows = await sql<AttachmentRow>(
    `select id, owner_key, journal_entry_id, task_id, filename, mime_type, byte_size, created_at
     from attachments
     where owner_key = $1 and journal_entry_id = any($2::text[])
     order by created_at asc`,
    [owner, journalEntryIds],
  );
  return rows.map(normalizeMeta);
}

export async function listAttachmentsForTasks(
  owner: string,
  taskIds: string[],
): Promise<AttachmentMeta[]> {
  if (taskIds.length === 0) return [];
  const rows = await sql<AttachmentRow>(
    `select id, owner_key, journal_entry_id, task_id, filename, mime_type, byte_size, created_at
     from attachments
     where owner_key = $1 and task_id = any($2::text[])
     order by created_at asc`,
    [owner, taskIds],
  );
  return rows.map(normalizeMeta);
}

export async function getAttachmentWithData(
  owner: string,
  id: string,
): Promise<(AttachmentMeta & { data: Uint8Array }) | null> {
  const rows = await sql<AttachmentRow>(
    `select id, owner_key, journal_entry_id, task_id, filename, mime_type, byte_size, created_at, data
     from attachments where id = $1 and owner_key = $2`,
    [id, owner],
  );
  const row = rows[0];
  if (!row?.data) return null;
  const data =
    row.data instanceof Uint8Array
      ? row.data
      : new Uint8Array(row.data as ArrayBuffer);
  return { ...normalizeMeta(row), data };
}

export async function createAttachment(input: {
  owner: string;
  journalEntryId?: string | null;
  taskId?: string | null;
  filename: string;
  mimeType: string;
  bytes: Uint8Array;
}): Promise<{ ok: true; attachment: AttachmentMeta } | { ok: false; error: string; status: number }> {
  const journalEntryId = input.journalEntryId || null;
  const taskId = input.taskId || null;
  if ((journalEntryId && taskId) || (!journalEntryId && !taskId)) {
    return { ok: false, error: "Attach to either a journal entry or a task.", status: 400 };
  }
  const mimeType = String(input.mimeType || "").toLowerCase();
  if (!isAllowedMime(mimeType)) {
    return {
      ok: false,
      error: "Only images (JPEG, PNG, WebP, GIF), PDF, and plain text are allowed.",
      status: 400,
    };
  }
  if (input.bytes.byteLength === 0) {
    return { ok: false, error: "Empty file.", status: 400 };
  }
  if (input.bytes.byteLength > ATTACHMENT_MAX_BYTES) {
    return {
      ok: false,
      error: `File too large (max ${Math.floor(ATTACHMENT_MAX_BYTES / 1024)} KB).`,
      status: 400,
    };
  }

  if (journalEntryId) {
    const parent = await sql<{ id: string }>(
      `select id from journal_entries where id = $1 and owner_key = $2`,
      [journalEntryId, input.owner],
    );
    if (!parent[0]) return { ok: false, error: "Journal entry not found.", status: 404 };
  }
  if (taskId) {
    const parent = await sql<{ id: string }>(
      `select id from tasks where id = $1 and owner_key = $2`,
      [taskId, input.owner],
    );
    if (!parent[0]) return { ok: false, error: "Task not found.", status: 404 };
  }

  const countRows = await sql<{ c: number | string }>(
    journalEntryId
      ? `select count(*)::int as c from attachments where owner_key = $1 and journal_entry_id = $2`
      : `select count(*)::int as c from attachments where owner_key = $1 and task_id = $2`,
    [input.owner, journalEntryId ?? taskId],
  );
  const count = Number(countRows[0]?.c) || 0;
  if (count >= ATTACHMENT_MAX_PER_PARENT) {
    return {
      ok: false,
      error: `At most ${ATTACHMENT_MAX_PER_PARENT} attachments per item.`,
      status: 400,
    };
  }

  const id = crypto.randomUUID();
  const filename = sanitizeFilename(input.filename);
  await sql(
    `insert into attachments (id, owner_key, journal_entry_id, task_id, filename, mime_type, byte_size, data)
     values ($1, $2, $3, $4, $5, $6, $7, $8)`,
    [
      id,
      input.owner,
      journalEntryId,
      taskId,
      filename,
      mimeType,
      input.bytes.byteLength,
      Buffer.from(input.bytes),
    ],
  );
  const rows = await sql<AttachmentRow>(
    `select id, owner_key, journal_entry_id, task_id, filename, mime_type, byte_size, created_at
     from attachments where id = $1`,
    [id],
  );
  return { ok: true, attachment: normalizeMeta(rows[0]) };
}

export async function deleteAttachment(
  owner: string,
  id: string,
): Promise<{ ok: true } | { ok: false; error: string; status: number }> {
  const existing = await sql<{ id: string }>(
    `select id from attachments where id = $1 and owner_key = $2`,
    [id, owner],
  );
  if (!existing[0]) return { ok: false, error: "Attachment not found.", status: 404 };
  await sql(`delete from attachments where id = $1 and owner_key = $2`, [id, owner]);
  return { ok: true };
}
