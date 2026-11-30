import { requireOwner, privateJson } from "@/lib/auth";
import { sql } from "@/lib/db";
import { asDateString } from "@/lib/format";
import {
  filterActiveGratitudes,
  gratitudeLookbackStart,
  gratitudeMorningDays,
  type ActiveGratitude,
} from "@/lib/gratitude";
import { addDays, sgtDateString } from "@/lib/time";
import type { GratitudeSeverity, JournalEntry, Severity, Task } from "@/lib/types";
import { applyDueDayEscalation } from "@/lib/escalation";

export const dynamic = "force-dynamic";

const GRATITUDE_SEVS = new Set<GratitudeSeverity>(["P0", "P1", "P2", "P3", "P4"]);

function normalizeEntry(row: JournalEntry): JournalEntry {
  const severity = (row.gratitude_severity as GratitudeSeverity) || "P2";
  return {
    ...row,
    entry_date: asDateString(row.entry_date),
    gratitude_severity: GRATITUDE_SEVS.has(severity) ? severity : "P2",
  };
}

function normalizeTask(row: Task): Task {
  return { ...row, due_date: asDateString(row.due_date) };
}

async function escalateDueTasks(owner: string, today: string) {
  const open = (
    await sql<Task>(
      `select * from tasks where owner_key = $1 and status = 'open' and due_date <= $2 and must_do = false`,
      [owner, today],
    )
  ).map(normalizeTask);
  for (const task of open) {
    const result = applyDueDayEscalation({
      severity: task.severity,
      due_date: task.due_date,
      postpone_count: task.postpone_count,
      must_do: task.must_do,
      status: task.status,
      today,
    });
    if (!result || !result.ok) continue;
    await sql(
      `update tasks set severity = $1, due_date = $2, postpone_count = $3, must_do = $4, updated_at = now() where id = $5 and owner_key = $6`,
      [
        result.task.severity,
        result.task.due_date,
        result.task.postpone_count,
        result.task.must_do,
        task.id,
        owner,
      ],
    );
  }
}

async function loadActiveGratitudes(owner: string, today: string): Promise<ActiveGratitude[]> {
  const start = gratitudeLookbackStart(today);
  const rows = (
    await sql<JournalEntry>(
      `select * from journal_entries
       where owner_key = $1 and entry_date >= $2 and entry_date < $3
         and gratitude_text <> ''
       order by entry_date desc`,
      [owner, start, today],
    )
  ).map(normalizeEntry);
  return filterActiveGratitudes(rows, today);
}

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const today = sgtDateString();
  await escalateDueTasks(auth.owner, today);

  const url = new URL(request.url);
  const morning = url.searchParams.get("morningGratitude") === "1";

  if (morning) {
    const entries = await loadActiveGratitudes(auth.owner, today);
    return privateJson({ today, entries });
  }

  const entries = (
    await sql<JournalEntry>(
      `select * from journal_entries where owner_key = $1 order by entry_date desc limit 40`,
      [auth.owner],
    )
  ).map(normalizeEntry);
  const tasks = (
    await sql<Task>(
      `select * from tasks where owner_key = $1 and status = 'open' order by must_do desc, severity asc, due_date asc`,
      [auth.owner],
    )
  ).map(normalizeTask);
  const todayEntry = entries.find((e) => e.entry_date === today) ?? null;
  const activeGratitudes = filterActiveGratitudes(
    entries.filter((e) => e.entry_date < today),
    today,
  );

  return privateJson({
    today,
    todayEntry,
    entries,
    tasks,
    activeGratitudes,
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const owner = auth.owner;

  let body: {
    workText?: string;
    financeText?: string;
    gratitudeText?: string;
    workSeverity?: Severity;
    financeSeverity?: Severity;
    gratitudeSeverity?: GratitudeSeverity;
    entryDate?: string;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const gratitude = (body.gratitudeText ?? "").trim();
  const work = (body.workText ?? "").trim();
  const finance = (body.financeText ?? "").trim();
  if (!gratitude) {
    return privateJson({ error: "Gratitude is required." }, 400);
  }
  if (!work && !finance) {
    return privateJson({ error: "Add at least one work or finance intention." }, 400);
  }

  const today = sgtDateString();
  const entryDate = body.entryDate && /^\d{4}-\d{2}-\d{2}$/.test(body.entryDate) ? body.entryDate : today;
  const workSeverity: Severity = body.workSeverity ?? "P1";
  const financeSeverity: Severity = body.financeSeverity ?? "P2";
  const gratitudeSeverity: GratitudeSeverity =
    body.gratitudeSeverity && GRATITUDE_SEVS.has(body.gratitudeSeverity)
      ? body.gratitudeSeverity
      : "P2";
  const tomorrow = addDays(entryDate, 1);
  const id = crypto.randomUUID();

  const existing = await sql<JournalEntry>(
    `select * from journal_entries where owner_key = $1 and entry_date = $2`,
    [owner, entryDate],
  );

  let entryId = id;
  if (existing[0]) {
    entryId = existing[0].id;
    await sql(
      `update journal_entries
       set work_text = $1, finance_text = $2, gratitude_text = $3, gratitude_severity = $4, updated_at = now()
       where id = $5 and owner_key = $6`,
      [work, finance, gratitude, gratitudeSeverity, entryId, owner],
    );
  } else {
    await sql(
      `insert into journal_entries (id, owner_key, entry_date, work_text, finance_text, gratitude_text, gratitude_severity)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [id, owner, entryDate, work, finance, gratitude, gratitudeSeverity],
    );
  }

  const createdTasks: Task[] = [];
  const linkedOpen = (
    await sql<Task>(
      `select * from tasks where owner_key = $1 and journal_entry_id = $2 and status = 'open'`,
      [owner, entryId],
    )
  ).map(normalizeTask);

  async function upsertTask(kind: "work" | "finance", title: string, severity: Severity) {
    const existingTask = linkedOpen.find((t) => t.kind === kind);
    if (existingTask) {
      await sql(
        `update tasks set title = $1, severity = $2, updated_at = now()
         where id = $3 and owner_key = $4 and must_do = false and postpone_count = 0`,
        [title, severity, existingTask.id, owner],
      );
      const rows = await sql<Task>(`select * from tasks where id = $1`, [existingTask.id]);
      if (rows[0]) createdTasks.push(normalizeTask(rows[0]));
      return;
    }
    const taskId = crypto.randomUUID();
    await sql(
      `insert into tasks (id, owner_key, kind, title, severity, due_date, journal_entry_id)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [taskId, owner, kind, title, severity, tomorrow, entryId],
    );
    const rows = await sql<Task>(`select * from tasks where id = $1`, [taskId]);
    if (rows[0]) createdTasks.push(normalizeTask(rows[0]));
  }

  if (work) await upsertTask("work", work, workSeverity);
  if (finance) await upsertTask("finance", finance, financeSeverity);

  const entryRows = await sql<JournalEntry>(`select * from journal_entries where id = $1`, [entryId]);
  const entry = normalizeEntry(entryRows[0]);
  return privateJson(
    {
      entry,
      tasks: createdTasks,
      gratitudeMornings: gratitudeMorningDays(entry.gratitude_severity),
    },
    201,
  );
}
