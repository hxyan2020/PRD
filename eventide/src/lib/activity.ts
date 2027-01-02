import { sql } from "./db";
import { asTimestamp } from "./format";

export type ActivityEntry = {
  id: string;
  owner_key: string;
  action: string;
  summary: string;
  detail_json: string;
  created_at: string;
};

export type Profile = {
  owner_key: string;
  display_name: string;
  email: string;
  identity_sub: string;
  first_seen_at: string;
  last_seen_at: string;
  visit_count: number;
  updated_at: string;
};

const SESSION_GAP_MS = 30 * 60 * 1000;

function safeJson(value: unknown): string {
  try {
    return JSON.stringify(value ?? {});
  } catch {
    return "{}";
  }
}

export function normalizeActivity(row: ActivityEntry): ActivityEntry {
  return {
    ...row,
    summary: String(row.summary ?? ""),
    detail_json: String(row.detail_json ?? "{}"),
    created_at: asTimestamp(row.created_at) ?? String(row.created_at),
  };
}

export function normalizeProfile(row: Profile): Profile {
  return {
    ...row,
    display_name: String(row.display_name ?? ""),
    email: String(row.email ?? ""),
    identity_sub: String(row.identity_sub ?? ""),
    first_seen_at: asTimestamp(row.first_seen_at) ?? String(row.first_seen_at),
    last_seen_at: asTimestamp(row.last_seen_at) ?? String(row.last_seen_at),
    visit_count: Number(row.visit_count) || 0,
    updated_at: asTimestamp(row.updated_at) ?? String(row.updated_at),
  };
}

/**
 * Upsert the signed-in profile so returning visits stay attached to the same owner.
 * Visit count only bumps after a 30-minute gap so dashboard refreshes do not inflate sessions.
 */
export async function touchProfile(input: {
  owner: string;
  name: string;
  email?: string;
  sub?: string;
}): Promise<{ profile: Profile; newSession: boolean }> {
  const existing = await sql<Profile>(`select * from profiles where owner_key = $1`, [input.owner]);
  if (existing[0]) {
    const lastSeenMs = Date.parse(String(existing[0].last_seen_at));
    const newSession =
      !Number.isFinite(lastSeenMs) || Date.now() - lastSeenMs >= SESSION_GAP_MS;
    await sql(
      `update profiles
       set display_name = $1,
           email = coalesce(nullif($2, ''), email),
           identity_sub = coalesce(nullif($3, ''), identity_sub),
           last_seen_at = now(),
           visit_count = visit_count + $4,
           updated_at = now()
       where owner_key = $5`,
      [input.name, input.email ?? "", input.sub ?? "", newSession ? 1 : 0, input.owner],
    );
    const rows = await sql<Profile>(`select * from profiles where owner_key = $1`, [input.owner]);
    return { profile: normalizeProfile(rows[0]), newSession };
  }

  await sql(
    `insert into profiles (owner_key, display_name, email, identity_sub)
     values ($1, $2, $3, $4)`,
    [input.owner, input.name, input.email ?? "", input.sub ?? ""],
  );
  const rows = await sql<Profile>(`select * from profiles where owner_key = $1`, [input.owner]);
  return { profile: normalizeProfile(rows[0]), newSession: true };
}

export async function logActivity(
  owner: string,
  action: string,
  summary: string,
  detail: unknown = {},
): Promise<ActivityEntry> {
  const id = crypto.randomUUID();
  await sql(
    `insert into activity_log (id, owner_key, action, summary, detail_json)
     values ($1, $2, $3, $4, $5)`,
    [id, owner, action, summary.slice(0, 400), safeJson(detail)],
  );
  const rows = await sql<ActivityEntry>(`select * from activity_log where id = $1`, [id]);
  return normalizeActivity(rows[0]);
}

export async function loadActivity(owner: string, limit = 80): Promise<ActivityEntry[]> {
  const rows = await sql<ActivityEntry>(
    `select * from activity_log
     where owner_key = $1
     order by created_at desc
     limit $2`,
    [owner, Math.max(1, Math.min(limit, 200))],
  );
  return rows.map(normalizeActivity);
}
