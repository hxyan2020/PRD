import { mkdir, readdir, readFile } from "node:fs/promises";
import path from "node:path";
import { PGlite } from "@electric-sql/pglite";
import pg from "pg";

let pool: pg.Pool | undefined;
let local: Promise<PGlite> | undefined;

function databaseUrl(): string {
  // Read at call time so newly linked Vercel/Neon env vars apply without a stale module cache.
  return process.env.DATABASE_URL?.trim() ?? "";
}

export function persistenceMode(): "postgres" | "local-file" {
  return databaseUrl() !== "" ? "postgres" : "local-file";
}

export async function sql<T = Record<string, unknown>>(
  text: string,
  params: unknown[] = [],
): Promise<T[]> {
  const url = databaseUrl();
  if (url !== "") {
    pool ??= new pg.Pool({ connectionString: url, max: 5 });
    return (await pool.query(text, params)).rows as T[];
  }
  local ??= startLocal().catch((error: unknown) => {
    local = undefined;
    throw error;
  });
  return (await (await local).query<T>(text, params)).rows;
}

async function startLocal(): Promise<PGlite> {
  // On Vercel the filesystem is read-only except /tmp; use ephemeral PGlite there.
  // Prefer DATABASE_URL (Postgres) for durable published hosting.
  const onVercel = Boolean(process.env.VERCEL);
  const dataDir = onVercel
    ? path.join("/tmp", "eventide-pglite")
    : path.resolve(
        process.env.EVENTIDE_DATA_DIR?.trim() || path.join(process.cwd(), ".data", "pglite"),
      );
  await mkdir(dataDir, { recursive: true });
  // File-backed PGlite keeps local journal/task/score/activity across restarts.
  const db = new PGlite(dataDir);
  const migrationsDir = path.join(process.cwd(), "migrations");
  const files = (await readdir(migrationsDir).catch(() => []))
    .filter((f) => f.endsWith(".sql"))
    .sort();
  await db.exec(`
    create table if not exists schema_migrations (
      name text primary key,
      applied_at timestamptz not null default now()
    );
  `);
  const done = new Set(
    (await db.query<{ name: string }>(`select name from schema_migrations`)).rows.map((r) => r.name),
  );
  for (const file of files) {
    if (done.has(file)) continue;
    await db.exec(await readFile(path.join(migrationsDir, file), "utf8"));
    await db.query(`insert into schema_migrations (name) values ($1)`, [file]);
  }
  return db;
}
