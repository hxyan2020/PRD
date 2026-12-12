import { asTimestamp } from "./format";

export type WorryNoteKind = "can_do" | "out_of_control";

export type WorryNote = {
  id: string;
  owner_key: string;
  worry_id: string;
  kind: WorryNoteKind;
  body: string;
  created_at: string;
  updated_at: string;
};

export type Worry = {
  id: string;
  owner_key: string;
  title: string;
  created_at: string;
  updated_at: string;
  notes?: WorryNote[];
};

export function normalizeWorryNote(row: WorryNote): WorryNote {
  const kind = row.kind === "out_of_control" ? "out_of_control" : "can_do";
  return {
    ...row,
    kind,
    body: String(row.body ?? "").trim(),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}

export function normalizeWorry(row: Worry): Worry {
  return {
    ...row,
    title: String(row.title ?? "").trim(),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
    notes: (row.notes ?? []).map(normalizeWorryNote),
  };
}
