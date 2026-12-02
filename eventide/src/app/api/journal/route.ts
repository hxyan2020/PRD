import { logActivity } from "@/lib/activity";
import type { AttachmentMeta } from "@/lib/attachments";
import {
  listAttachmentsForJournals,
  listAttachmentsForTasks,
} from "@/lib/attachments-store";
import { requireOwner, privateJson } from "@/lib/auth";
import { ensureCategories, ownerHasCategory } from "@/lib/categories";
import { sql } from "@/lib/db";
import { asDateString, asTimestamp } from "@/lib/format";
import {
  filterActiveGratitudes,
  filterCoolingGratitudes,
  filterExpiredGratitudes,
  gratitudeLookbackStart,
  listAllGratitudes,
  gratitudeMorningDays,
  type ActiveGratitude,
} from "@/lib/gratitude";
import { recordTodayScore } from "@/lib/score-history";
import { loadOwnerSettings } from "@/lib/settings-store";
import { normalizeTask } from "@/lib/task-normalize";
import { addDays, sgtDateString } from "@/lib/time";
import type {
  Category,
  GratitudeSeverity,
  IntentionInput,
  JournalEntry,
  Severity,
  Task,
} from "@/lib/types";
import { backlogDueActivation } from "@/lib/backlog-due";
import { applyMissedDueDays } from "@/lib/escalation";

function groupAttachments(
  rows: AttachmentMeta[],
  key: "journal_entry_id" | "task_id",
): Record<string, AttachmentMeta[]> {
  const out: Record<string, AttachmentMeta[]> = {};
  for (const row of rows) {
    const id = row[key];
    if (!id) continue;
    (out[id] ??= []).push(row);
  }
  return out;
}

export const dynamic = "force-dynamic";

const GRATITUDE_SEVS = new Set<GratitudeSeverity>(["P0", "P1", "P2", "P3", "P4"]);

function normalizeEntry(row: JournalEntry): JournalEntry {
  const severity = (row.gratitude_severity as GratitudeSeverity) || "P2";
  return {
    ...row,
    entry_date: asDateString(row.entry_date),
    gratitude_severity: GRATITUDE_SEVS.has(severity) ? severity : "P2",
    created_at: asTimestamp(row.created_at) ?? String(row.created_at ?? ""),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at ?? ""),
  };
}

/** Parked tasks whose due day arrived return to Due today (or Before work if flagged). */
async function activateDueBacklog(owner: string, today: string) {
  const parked = (
    await sql<Task>(
      `select * from tasks
       where owner_key = $1 and status = 'open' and is_backlog = true
         and must_do = false and due_date <= $2`,
      [owner, today],
    )
  ).map(normalizeTask);
  for (const task of parked) {
    const next = backlogDueActivation(task, today);
    if (!next) continue;
    await sql(
      `update tasks set is_backlog = false, due_date = $1, updated_at = now()
       where id = $2 and owner_key = $3`,
      [next.due_date, task.id, owner],
    );
    await logActivity(
      owner,
      "task.backlog_due",
      task.before_work
        ? "Backlog task is due — moved to Before work."
        : "Backlog task is due — moved to Due today.",
      {
        taskId: task.id,
        title: task.title,
        fromDue: task.due_date,
        toDue: next.due_date,
        before_work: task.before_work,
      },
    );
  }
}

/** Incomplete open tasks whose due day already passed (SGT): +1 slip per missed day; escalate after 3. */
async function escalateDueTasks(owner: string, today: string) {
  const open = (
    await sql<Task>(
      `select * from tasks
       where owner_key = $1 and status = 'open' and due_date < $2
         and must_do = false and is_backlog = false`,
      [owner, today],
    )
  ).map(normalizeTask);
  for (const task of open) {
    const result = applyMissedDueDays({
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
    await logActivity(
      owner,
      result.escalated ? "task.auto_escalate" : "task.auto_slip",
      result.message,
      {
        taskId: task.id,
        title: task.title,
        fromDue: task.due_date,
        toDue: result.task.due_date,
        postpone_count: result.task.postpone_count,
        severity: result.task.severity,
        must_do: result.task.must_do,
        escalated: result.escalated,
      },
    );
  }
}

async function loadActiveGratitudes(owner: string, today: string): Promise<ActiveGratitude[]> {
  const settings = await loadOwnerSettings(owner);
  const days = settings.gratitudeMorningDays;
  const start = gratitudeLookbackStart(today, days);
  const rows = (
    await sql<JournalEntry>(
      `select * from journal_entries
       where owner_key = $1 and entry_date >= $2 and entry_date < $3
         and gratitude_text <> ''
       order by entry_date desc`,
      [owner, start, today],
    )
  ).map(normalizeEntry);
  return filterActiveGratitudes(rows, today, days);
}

export async function GET(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;

  const today = sgtDateString();
  const categories = await ensureCategories(auth.owner);
  await activateDueBacklog(auth.owner, today);
  await escalateDueTasks(auth.owner, today);

  const url = new URL(request.url);
  const morning = url.searchParams.get("morningGratitude") === "1";

  if (morning) {
    const entries = await loadActiveGratitudes(auth.owner, today);
    return privateJson({ today, entries });
  }

  const entries = (
    await sql<JournalEntry>(
      `select * from journal_entries where owner_key = $1 order by created_at desc, entry_date desc limit 500`,
      [auth.owner],
    )
  ).map(normalizeEntry);
  const tasks = (
    await sql<Task>(
      `select * from tasks
       where owner_key = $1 and status = 'open'
       order by must_do desc, before_work desc, is_backlog asc, severity asc, due_date asc, due_time asc nulls last`,
      [auth.owner],
    )
  ).map(normalizeTask);
  const finished = (
    await sql<Task>(
      `select * from tasks
       where owner_key = $1 and status = 'done'
       order by finished_at desc nulls last, updated_at desc
       limit 400`,
      [auth.owner],
    )
  ).map(normalizeTask);
  const settings = await loadOwnerSettings(auth.owner);
  const todayRows = entries.filter((e) => e.entry_date === today);
  const todayEntry =
    todayRows.find(
      (e) => (e.work_text ?? "").trim() !== "" || (e.finance_text ?? "").trim() !== "",
    ) ??
    todayRows[todayRows.length - 1] ??
    null;
  const activeGratitudes = filterActiveGratitudes(
    entries.filter((e) => e.entry_date < today),
    today,
    settings.gratitudeMorningDays,
  );
  const coolingGratitudes = filterCoolingGratitudes(
    entries,
    today,
    settings.gratitudeMorningDays,
  );
  const expiredGratitudes = filterExpiredGratitudes(
    entries,
    today,
    settings.gratitudeMorningDays,
  );
  const allGratitudes = listAllGratitudes(entries, today, settings.gratitudeMorningDays);
  const backlog = tasks.filter((t) => t.is_backlog && !t.must_do);
  const scored = await recordTodayScore(auth.owner, today);

  const journalIds = Array.from(
    new Set(
      [
        ...entries.map((e) => e.id),
        ...activeGratitudes.map((e) => e.id),
        ...coolingGratitudes.map((e) => e.id),
        ...expiredGratitudes.map((e) => e.id),
        ...allGratitudes.map((e) => e.id),
      ].filter(Boolean),
    ),
  );
  const taskIds = Array.from(
    new Set([...tasks, ...finished].map((t) => t.id).filter(Boolean)),
  );
  const [journalAttachments, taskAttachments] = await Promise.all([
    listAttachmentsForJournals(auth.owner, journalIds),
    listAttachmentsForTasks(auth.owner, taskIds),
  ]);

  return privateJson({
    today,
    todayEntry,
    entries,
    tasks,
    backlog,
    finished,
    activeGratitudes,
    coolingGratitudes,
    expiredGratitudes,
    allGratitudes,
    categories,
    settings,
    dailyScore: scored.dailyScore,
    scoreHistory: scored.scoreHistory,
    attachmentsByJournalId: groupAttachments(journalAttachments, "journal_entry_id"),
    attachmentsByTaskId: groupAttachments(taskAttachments, "task_id"),
  });
}

export async function POST(request: Request) {
  const auth = await requireOwner(request);
  if (!auth.ok) return auth.response;
  const owner = auth.owner;
  await ensureCategories(owner);

  let body: {
    gratitudeText?: string;
    gratitudeSeverity?: GratitudeSeverity;
    intentions?: IntentionInput[];
    /** @deprecated prefer intentions */
    workText?: string;
    financeText?: string;
    workSeverity?: Severity;
    financeSeverity?: Severity;
    entryDate?: string;
  };
  try {
    body = await request.json();
  } catch {
    return privateJson({ error: "Invalid JSON" }, 400);
  }

  const gratitude = (body.gratitudeText ?? "").trim();
  if (!gratitude) {
    return privateJson({ error: "Gratitude is required." }, 400);
  }

  const intentions: IntentionInput[] = [];
  for (const item of body.intentions ?? []) {
    const title = (item.title ?? "").trim();
    if (!title) continue;
    if (!(await ownerHasCategory(owner, item.category))) {
      return privateJson({ error: `Invalid category: ${item.category}` }, 400);
    }
    intentions.push({
      category: item.category,
      title,
      severity: item.severity ?? "P1",
    });
  }

  // Legacy fields → categories
  const legacyWork = (body.workText ?? "").trim();
  const legacyFinance = (body.financeText ?? "").trim();
  if (legacyWork && !intentions.some((i) => i.category === "work_learn" && i.title === legacyWork)) {
    intentions.push({ category: "work_learn", title: legacyWork, severity: body.workSeverity ?? "P1" });
  }
  if (legacyFinance && !intentions.some((i) => i.category === "freedom" && i.title === legacyFinance)) {
    intentions.push({ category: "freedom", title: legacyFinance, severity: body.financeSeverity ?? "P2" });
  }

  if (intentions.length === 0) {
    return privateJson({ error: "Add at least one journal in a life category." }, 400);
  }

  const today = sgtDateString();
  const entryDate = body.entryDate && /^\d{4}-\d{2}-\d{2}$/.test(body.entryDate) ? body.entryDate : today;
  const gratitudeSeverity: GratitudeSeverity =
    body.gratitudeSeverity && GRATITUDE_SEVS.has(body.gratitudeSeverity)
      ? body.gratitudeSeverity
      : "P2";
  const tomorrow = addDays(entryDate, 1);
  const id = crypto.randomUUID();

  const workSummary =
    intentions.find((i) => i.category === "work_learn")?.title ??
    intentions[0]?.title ??
    "";
  const freedomSummary = intentions.find((i) => i.category === "freedom")?.title ?? "";

  // Prefer updating a day-journal row (has work/finance); never overwrite a gratitude-only note.
  const existing = await sql<JournalEntry>(
    `select * from journal_entries
     where owner_key = $1 and entry_date = $2
       and (coalesce(work_text, '') <> '' or coalesce(finance_text, '') <> '')
     order by created_at asc
     limit 1`,
    [owner, entryDate],
  );

  let entryId = id;
  if (existing[0]) {
    entryId = existing[0].id;
    await sql(
      `update journal_entries
       set work_text = $1, finance_text = $2, gratitude_text = $3, gratitude_severity = $4, updated_at = now()
       where id = $5 and owner_key = $6`,
      [workSummary, freedomSummary, gratitude, gratitudeSeverity, entryId, owner],
    );
  } else {
    await sql(
      `insert into journal_entries (id, owner_key, entry_date, work_text, finance_text, gratitude_text, gratitude_severity)
       values ($1, $2, $3, $4, $5, $6, $7)`,
      [id, owner, entryDate, workSummary, freedomSummary, gratitude, gratitudeSeverity],
    );
  }

  const createdTasks: Task[] = [];
  const linkedOpen = (
    await sql<Task>(
      `select * from tasks where owner_key = $1 and journal_entry_id = $2 and status = 'open' and is_backlog = false`,
      [owner, entryId],
    )
  ).map(normalizeTask);

  async function upsertTask(category: Category, title: string, severity: Severity) {
    const existingTask = linkedOpen.find((t) => t.kind === category);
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
      `insert into tasks (id, owner_key, kind, title, severity, due_date, journal_entry_id, is_backlog)
       values ($1, $2, $3, $4, $5, $6, $7, false)`,
      [taskId, owner, category, title, severity, tomorrow, entryId],
    );
    const rows = await sql<Task>(`select * from tasks where id = $1`, [taskId]);
    if (rows[0]) createdTasks.push(normalizeTask(rows[0]));
  }

  for (const intention of intentions) {
    await upsertTask(intention.category, intention.title, intention.severity ?? "P1");
  }

  const entryRows = await sql<JournalEntry>(`select * from journal_entries where id = $1`, [entryId]);
  const entry = normalizeEntry(entryRows[0]);
  await logActivity(
    owner,
    existing[0] ? "journal.update" : "journal.create",
    existing[0]
      ? `Evening check-in updated for ${entryDate}`
      : `Evening check-in saved for ${entryDate}`,
    {
      entryId,
      entryDate,
      gratitudeSeverity,
      intentionCount: intentions.length,
      taskCount: createdTasks.length,
    },
  );
  const settings = await loadOwnerSettings(owner);
  return privateJson(
    {
      entry,
      tasks: createdTasks,
      settings,
      gratitudeMornings: gratitudeMorningDays(
        entry.gratitude_severity,
        settings.gratitudeMorningDays,
      ),
    },
    201,
  );
}
