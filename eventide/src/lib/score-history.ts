import { sql } from "./db";
import { asDateString, asTimestamp } from "./format";
import { computeDailyScore, type DailyScore, type ScoreBand } from "./score";
import { sgtDateString } from "./time";
import type { Task } from "./types";
import { migrateLegacyKind } from "./categories";

export type ScoreJournalEntry = {
  id: string;
  owner_key: string;
  score_date: string;
  score: number;
  band: ScoreBand;
  earned: number;
  possible: number;
  completed_count: number;
  open_count: number;
  created_at: string;
  updated_at: string;
};

function normalizeTask(row: Task): Task {
  return {
    ...row,
    kind: migrateLegacyKind(String(row.kind)),
    due_date: asDateString(row.due_date),
    is_backlog: Boolean(row.is_backlog),
    must_do: Boolean(row.must_do),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    finished_at: asTimestamp(row.finished_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}

export function normalizeScoreRow(row: ScoreJournalEntry): ScoreJournalEntry {
  return {
    ...row,
    score_date: asDateString(row.score_date),
    score: Number(row.score),
    band: row.band,
    earned: Number(row.earned),
    possible: Number(row.possible),
    completed_count: Number(row.completed_count),
    open_count: Number(row.open_count),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}

export async function loadScoreHistory(owner: string): Promise<ScoreJournalEntry[]> {
  const rows = await sql<ScoreJournalEntry>(
    `select * from daily_score_journal
     where owner_key = $1
     order by score_date desc`,
    [owner],
  );
  return rows.map(normalizeScoreRow);
}

export async function upsertDailyScore(
  owner: string,
  scoreDate: string,
  daily: DailyScore,
): Promise<ScoreJournalEntry> {
  const existing = await sql<ScoreJournalEntry>(
    `select * from daily_score_journal where owner_key = $1 and score_date = $2`,
    [owner, scoreDate],
  );

  if (existing[0]) {
    await sql(
      `update daily_score_journal
       set score = $1, band = $2, earned = $3, possible = $4,
           completed_count = $5, open_count = $6, updated_at = now()
       where owner_key = $7 and score_date = $8`,
      [
        daily.score,
        daily.band,
        daily.earned,
        daily.possible,
        daily.completedCount,
        daily.openCount,
        owner,
        scoreDate,
      ],
    );
  } else {
    const id = crypto.randomUUID();
    await sql(
      `insert into daily_score_journal
         (id, owner_key, score_date, score, band, earned, possible, completed_count, open_count)
       values ($1, $2, $3, $4, $5, $6, $7, $8, $9)`,
      [
        id,
        owner,
        scoreDate,
        daily.score,
        daily.band,
        daily.earned,
        daily.possible,
        daily.completedCount,
        daily.openCount,
      ],
    );
  }

  const rows = await sql<ScoreJournalEntry>(
    `select * from daily_score_journal where owner_key = $1 and score_date = $2`,
    [owner, scoreDate],
  );
  return normalizeScoreRow(rows[0]);
}

/** Recompute today's score from tasks, persist it, and return live score + full history. */
export async function recordTodayScore(owner: string, today = sgtDateString()): Promise<{
  dailyScore: DailyScore;
  todayEntry: ScoreJournalEntry;
  scoreHistory: ScoreJournalEntry[];
}> {
  const open = (
    await sql<Task>(`select * from tasks where owner_key = $1 and status = 'open'`, [owner])
  ).map(normalizeTask);
  const finished = (
    await sql<Task>(
      `select * from tasks
       where owner_key = $1 and status = 'done'
       order by finished_at desc nulls last
       limit 500`,
      [owner],
    )
  ).map(normalizeTask);

  const dailyScore = computeDailyScore([...open, ...finished], today, (iso) =>
    sgtDateString(new Date(iso)),
  );
  const todayEntry = await upsertDailyScore(owner, today, dailyScore);
  const scoreHistory = await loadScoreHistory(owner);
  return { dailyScore, todayEntry, scoreHistory };
}
