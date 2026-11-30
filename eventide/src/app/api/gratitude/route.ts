import { logActivity } from "@/lib/activity";
import { requireOwner, privateJson } from "@/lib/auth";
import { sql } from "@/lib/db";
import { asDateString, asTimestamp } from "@/lib/format";
import { filterActiveGratitudes } from "@/lib/gratitude";
import { loadOwnerSettings } from "@/lib/settings-store";
import { sgtDateString } from "@/lib/time";
import type { GratitudeSeverity, JournalEntry } from "@/lib/types";

export const dynamic = "force-dynamic";

const GRATITUDE_SEVS = new Set<GratitudeSeverity>(["P0", "P1", "P2", "P3", "P4"]);

function normalizeEntry(row: JournalEntry): JournalEntry {
  const severity = (row.gratitude_severity as GratitudeSeverity) || "P2";
  return {
    ...row,
    entry_date: asDateString(row.entry_date),
    gratitude_severity: GRATITUDE_SEVS.has(severity) ? severity : "P2",
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const today = sgtDateString();
  const entries = (
    await sql<JournalEntry>(
      `select * from journal_entries
       where owner_key = $1 and gratitude_text <> ''
       order by entry_date desc, created_at desc
       limit 100`,
      [auth.owner],
    )
  ).map(normalizeEntry);

  const settings = await loadOwnerSettings(auth.owner);
  return privateJson({
    today,
    entries,
    settings,
    active: filterActiveGratitudes(
      entries.filter((e) => e.entry_date < today),
      today,
      settings.gratitudeMorningDays,
    ),
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: {
    gratitudeText?: string;
    gratitudeSeverity?: GratitudeSeverity;
    entryDate?: string;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const text = (body.gratitudeText ?? "").trim();
  if (!text) return privateJson({ error: "Gratitude text is required." }, 400);
  const severity: GratitudeSeverity =
    body.gratitudeSeverity && GRATITUDE_SEVS.has(body.gratitudeSeverity)
      ? body.gratitudeSeverity
      : "P2";
  const entryDate =
    body.entryDate && /^\d{4}-\d{2}-\d{2}$/.test(body.entryDate)
      ? body.entryDate
      : sgtDateString();

  const existing = await sql<JournalEntry>(
    `select * from journal_entries where owner_key = $1 and entry_date = $2`,
    [auth.owner, entryDate],
  );

  if (existing[0]) {
    await sql(
      `update journal_entries
       set gratitude_text = $1, gratitude_severity = $2, updated_at = now()
       where id = $3 and owner_key = $4`,
      [text, severity, existing[0].id, auth.owner],
    );
    const rows = await sql<JournalEntry>(`select * from journal_entries where id = $1`, [
      existing[0].id,
    ]);
    await logActivity(auth.owner, "gratitude.update", `Gratitude updated for ${entryDate}`, {
      id: existing[0].id,
      severity,
    });
    return privateJson({ entry: normalizeEntry(rows[0]), message: "Gratitude updated." });
  }

  const id = crypto.randomUUID();
  await sql(
    `insert into journal_entries (id, owner_key, entry_date, work_text, finance_text, gratitude_text, gratitude_severity)
     values ($1, $2, $3, '', '', $4, $5)`,
    [id, auth.owner, entryDate, text, severity],
  );
  const rows = await sql<JournalEntry>(`select * from journal_entries where id = $1`, [id]);
  await logActivity(auth.owner, "gratitude.create", `Gratitude added for ${entryDate}`, {
    id,
    severity,
  });
  return privateJson({ entry: normalizeEntry(rows[0]), message: "Gratitude added." }, 201);
}

export async function PATCH(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  let body: {
    id?: string;
    gratitudeText?: string;
    gratitudeSeverity?: GratitudeSeverity;
    entryDate?: string;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }
  if (!body.id) return privateJson({ error: "id is required." }, 400);

  const rows = await sql<JournalEntry>(
    `select * from journal_entries where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  const current = rows[0] ? normalizeEntry(rows[0]) : undefined;
  if (!current) return privateJson({ error: "Gratitude not found." }, 404);

  const text =
    body.gratitudeText !== undefined ? body.gratitudeText.trim() : current.gratitude_text;
  if (!text) return privateJson({ error: "Gratitude text is required." }, 400);
  const severity: GratitudeSeverity =
    body.gratitudeSeverity && GRATITUDE_SEVS.has(body.gratitudeSeverity)
      ? body.gratitudeSeverity
      : current.gratitude_severity;
  const entryDate =
    body.entryDate && /^\d{4}-\d{2}-\d{2}$/.test(body.entryDate)
      ? body.entryDate
      : current.entry_date;

  if (entryDate !== current.entry_date) {
    const clash = await sql<JournalEntry>(
      `select id from journal_entries where owner_key = $1 and entry_date = $2 and id <> $3`,
      [auth.owner, entryDate, current.id],
    );
    if (clash[0]) {
      return privateJson({ error: "Another gratitude already exists on that date." }, 409);
    }
  }

  await sql(
    `update journal_entries
     set gratitude_text = $1, gratitude_severity = $2, entry_date = $3, updated_at = now()
     where id = $4 and owner_key = $5`,
    [text, severity, entryDate, current.id, auth.owner],
  );
  const updated = await sql<JournalEntry>(`select * from journal_entries where id = $1`, [
    current.id,
  ]);
  await logActivity(auth.owner, "gratitude.update", `Gratitude saved for ${entryDate}`, {
    id: current.id,
    severity,
  });
  return privateJson({ entry: normalizeEntry(updated[0]), message: "Gratitude saved." });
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

  const rows = await sql<JournalEntry>(
    `select * from journal_entries where id = $1 and owner_key = $2`,
    [body.id, auth.owner],
  );
  const current = rows[0];
  if (!current) return privateJson({ error: "Gratitude not found." }, 404);

  const hasOther =
    (current.work_text ?? "").trim() !== "" || (current.finance_text ?? "").trim() !== "";
  if (hasOther) {
    await sql(
      `update journal_entries
       set gratitude_text = '', gratitude_severity = 'P2', updated_at = now()
       where id = $1 and owner_key = $2`,
      [current.id, auth.owner],
    );
  } else {
    await sql(`delete from journal_entries where id = $1 and owner_key = $2`, [
      current.id,
      auth.owner,
    ]);
  }
  await logActivity(auth.owner, "gratitude.delete", `Gratitude deleted for ${asDateString(current.entry_date)}`, {
    id: current.id,
  });
  return privateJson({ deleted: current.id, message: "Gratitude deleted." });
}
