export type Severity = "P0" | "P1" | "P2" | "P3";
export type GratitudeSeverity = "P0" | "P1" | "P2" | "P3" | "P4";
/** Category slug — user-managed, no longer a fixed enum. */
export type Category = string;
export type TaskStatus = "open" | "done";
export type Recurrence = "none" | "daily" | "weekly" | "monthly";

export type CategoryRow = {
  id: string;
  owner_key: string;
  slug: string;
  label: string;
  /** Icon key from CATEGORY_ICON_KEYS (e.g. book, leaf). */
  icon: string;
  sort_order: number;
  created_at: string;
  updated_at: string;
};

export type JournalEntry = {
  id: string;
  owner_key: string;
  entry_date: string;
  work_text: string;
  finance_text: string;
  gratitude_text: string;
  gratitude_severity: GratitudeSeverity;
  created_at: string;
  updated_at: string;
};

export type Task = {
  id: string;
  owner_key: string;
  kind: Category;
  title: string;
  severity: Severity;
  /** YYYY-MM-DD; null only for backlog tasks the user did not schedule. */
  due_date: string | null;
  /** Optional due clock time in SGT as HH:MM, or null when unset. */
  due_time: string | null;
  postpone_count: number;
  must_do: boolean;
  is_backlog: boolean;
  /** Do this before starting work for the day. */
  before_work: boolean;
  status: TaskStatus;
  journal_entry_id: string | null;
  recurrence: Recurrence;
  repeat_date: string | null;
  series_id: string | null;
  created_at: string;
  finished_at: string | null;
  updated_at: string;
};

export type PostponeResult =
  | {
      ok: true;
      task: Pick<Task, "severity" | "due_date" | "postpone_count" | "must_do">;
      escalated: boolean;
      message: string;
    }
  | { ok: false; reason: string };

export type IntentionInput = {
  category: Category;
  title: string;
  severity?: Severity;
};
