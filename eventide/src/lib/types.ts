export type Severity = "P0" | "P1" | "P2" | "P3";
export type GratitudeSeverity = "P0" | "P1" | "P2" | "P3" | "P4";
export type TaskKind = "work" | "finance";
export type TaskStatus = "open" | "done";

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
  kind: TaskKind;
  title: string;
  severity: Severity;
  due_date: string;
  postpone_count: number;
  must_do: boolean;
  status: TaskStatus;
  journal_entry_id: string | null;
  created_at: string;
  updated_at: string;
};

export type PostponeResult =
  | { ok: true; task: Pick<Task, "severity" | "due_date" | "postpone_count" | "must_do">; escalated: boolean; message: string }
  | { ok: false; reason: string };
