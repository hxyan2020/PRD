import { DATA_SOURCES, type DataSourceDef } from "@/lib/data/data-sources";
import { sql } from "@/lib/db";

export type SourceHealthStatus = "healthy" | "degraded" | "down" | "unknown";

export type SourceHealthRow = {
  sourceId: string;
  status: SourceHealthStatus;
  httpStatus: number | null;
  latencyMs: number | null;
  checkedAt: string;
  lastSuccessAt: string | null;
  detail: string;
};

export type DataSourceWithHealth = DataSourceDef & {
  health: SourceHealthRow;
};

const VALID: SourceHealthStatus[] = ["healthy", "degraded", "down", "unknown"];

function toStatus(value: unknown): SourceHealthStatus {
  const s = String(value ?? "unknown");
  return (VALID.includes(s as SourceHealthStatus) ? s : "unknown") as SourceHealthStatus;
}

function toIso(value: unknown): string | null {
  if (value == null) return null;
  if (value instanceof Date) return value.toISOString();
  const d = new Date(String(value));
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

async function ensureTable(): Promise<void> {
  await sql(`
    create table if not exists source_health (
      source_id text primary key,
      status text not null default 'unknown',
      http_status integer,
      latency_ms integer,
      checked_at timestamptz not null default now(),
      last_success_at timestamptz,
      detail text not null default ''
    )
  `);
}

export async function upsertSourceHealth(row: {
  sourceId: string;
  status: SourceHealthStatus;
  httpStatus?: number | null;
  latencyMs?: number | null;
  detail?: string;
  success?: boolean;
}): Promise<void> {
  await ensureTable();
  const now = new Date().toISOString();
  await sql(
    `insert into source_health (
      source_id, status, http_status, latency_ms, checked_at, last_success_at, detail
    ) values ($1, $2, $3, $4, $5, $6, $7)
    on conflict (source_id) do update set
      status = excluded.status,
      http_status = excluded.http_status,
      latency_ms = excluded.latency_ms,
      checked_at = excluded.checked_at,
      last_success_at = coalesce(excluded.last_success_at, source_health.last_success_at),
      detail = excluded.detail`,
    [
      row.sourceId,
      row.status,
      row.httpStatus ?? null,
      row.latencyMs ?? null,
      now,
      row.success ? now : null,
      row.detail ?? "",
    ],
  );
}

export async function listSourceHealth(): Promise<Map<string, SourceHealthRow>> {
  await ensureTable();
  const rows = await sql<Record<string, unknown>>(`select * from source_health`);
  const map = new Map<string, SourceHealthRow>();
  for (const row of rows) {
    const sourceId = String(row.source_id);
    map.set(sourceId, {
      sourceId,
      status: toStatus(row.status),
      httpStatus: row.http_status == null ? null : Number(row.http_status),
      latencyMs: row.latency_ms == null ? null : Number(row.latency_ms),
      checkedAt: toIso(row.checked_at) ?? new Date(0).toISOString(),
      lastSuccessAt: toIso(row.last_success_at),
      detail: String(row.detail ?? ""),
    });
  }
  return map;
}

async function probeOne(
  source: DataSourceDef,
  timeoutMs = 3000,
): Promise<{
  status: SourceHealthStatus;
  httpStatus: number | null;
  latencyMs: number;
  detail: string;
  success: boolean;
}> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(source.probeUrl, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: {
        Accept: "application/json, text/html, application/atom+xml, application/rss+xml, */*",
        "User-Agent": "SimulumCatalogue/0.3 (+https://simulum.vercel.app)",
      },
      cache: "no-store",
    });
    const latencyMs = Date.now() - started;
    const httpStatus = res.status;
    if (res.ok) {
      const status: SourceHealthStatus = latencyMs > 2000 ? "degraded" : "healthy";
      return {
        status,
        httpStatus,
        latencyMs,
        detail: status === "degraded" ? "Slow response" : "OK",
        success: true,
      };
    }
    if (httpStatus === 403 || httpStatus === 429) {
      return {
        status: "degraded",
        httpStatus,
        latencyMs,
        detail: `Restricted (${httpStatus}) — source registered, live fetch limited`,
        success: false,
      };
    }
    return {
      status: "down",
      httpStatus,
      latencyMs,
      detail: `HTTP ${httpStatus}`,
      success: false,
    };
  } catch (error) {
    const latencyMs = Date.now() - started;
    const message = error instanceof Error ? error.message : "probe failed";
    return {
      status: "down",
      httpStatus: null,
      latencyMs,
      detail: message.slice(0, 180),
      success: false,
    };
  } finally {
    clearTimeout(timer);
  }
}

/** Probe every registered source and persist health + UTC timestamps. */
export async function refreshAllSourceHealth(options?: {
  concurrency?: number;
  timeoutMs?: number;
}): Promise<DataSourceWithHealth[]> {
  const concurrency = Math.max(1, Math.min(options?.concurrency ?? 10, 16));
  const timeoutMs = options?.timeoutMs ?? 3000;
  const queue = [...DATA_SOURCES];
  const workers: Promise<void>[] = [];

  for (let i = 0; i < concurrency; i += 1) {
    workers.push(
      (async () => {
        while (queue.length > 0) {
          const source = queue.shift();
          if (!source) return;
          const result = await probeOne(source, timeoutMs);
          await upsertSourceHealth({
            sourceId: source.id,
            status: result.status,
            httpStatus: result.httpStatus,
            latencyMs: result.latencyMs,
            detail: result.detail,
            success: result.success,
          });
        }
      })(),
    );
  }
  await Promise.all(workers);
  return listDataSourcesWithHealth();
}

export async function listDataSourcesWithHealth(): Promise<DataSourceWithHealth[]> {
  const health = await listSourceHealth();
  const fallbackChecked = new Date(0).toISOString();
  return DATA_SOURCES.map((source) => {
    const row = health.get(source.id);
    return {
      ...source,
      health: row ?? {
        sourceId: source.id,
        status: "unknown",
        httpStatus: null,
        latencyMs: null,
        checkedAt: fallbackChecked,
        lastSuccessAt: null,
        detail: "Not probed yet",
      },
    };
  });
}

/** Refresh health if stale (>1h) or never checked. Bounded for serverless. */
export async function ensureSourceHealthFresh(): Promise<DataSourceWithHealth[]> {
  const existing = await listDataSourcesWithHealth();
  const staleMs = 60 * 60 * 1000;
  const needsRefresh = existing.some((s) => {
    if (s.health.status === "unknown") return true;
    const age = Date.now() - new Date(s.health.checkedAt).getTime();
    return Number.isNaN(age) || age > staleMs;
  });
  if (!needsRefresh) return existing;
  try {
    return await refreshAllSourceHealth({ concurrency: 12, timeoutMs: 2500 });
  } catch {
    return existing;
  }
}
