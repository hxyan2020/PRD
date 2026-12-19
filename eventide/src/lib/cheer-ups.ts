import { asTimestamp } from "./format";

export type CheerUp = {
  id: string;
  owner_key: string;
  title: string;
  why_text: string;
  new_to_try: boolean;
  created_at: string;
  updated_at: string;
};

export function normalizeCheerUp(row: CheerUp): CheerUp {
  return {
    ...row,
    title: String(row.title ?? "").trim(),
    why_text: String(row.why_text ?? "").trim(),
    new_to_try: Boolean(row.new_to_try),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}
