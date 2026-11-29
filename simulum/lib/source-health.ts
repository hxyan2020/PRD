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
const SLOW_MS = 4000;
const DEFAULT_TIMEOUT_MS = 4500;
const PROBE_HEADERS = {
  Accept: "application/json, text/plain, text/html, application/atom+xml, application/rss+xml, */*",
  "User-Agent":
    "Mozilla/5.0 (compatible; SimulumCatalogue/0.4; +https://simulum.vercel.app)",
  "Accept-Language": "en-US,en;q=0.8",
} as const;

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

function robotsTxtFor(homeUrl: string): string | null {
  try {
    const url = new URL(homeUrl);
    return `${url.origin}/robots.txt`;
  } catch {
    return null;
  }
}

function probeCandidates(source: DataSourceDef): string[] {
  const urls = [source.probeUrl, ...(source.probeFallbacks ?? [])];
  const robots = robotsTxtFor(source.homeUrl);
  if (robots) urls.push(robots);
  if (!urls.includes(source.homeUrl)) urls.push(source.homeUrl);
  return [...new Set(urls.filter(Boolean))];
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

type ProbeAttempt = {
  url: string;
  status: SourceHealthStatus;
  httpStatus: number | null;
  latencyMs: number;
  detail: string;
  success: boolean;
};

async function attemptProbe(
  url: string,
  timeoutMs: number,
): Promise<ProbeAttempt> {
  const started = Date.now();
  const controller = new AbortController();
  const timer = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: PROBE_HEADERS,
      cache: "no-store",
    });
    // Release the body without buffering large HTML pages.
    try {
      await res.body?.cancel();
    } catch {
      /* ignore */
    }
    const latencyMs = Date.now() - started;
    const httpStatus = res.status;
    if (res.ok) {
      const slow = latencyMs > SLOW_MS;
      return {
        url,
        status: slow ? "degraded" : "healthy",
        httpStatus,
        latencyMs,
        detail: slow ? "Slow response" : "OK",
        success: true,
      };
    }
    if (httpStatus === 403 || httpStatus === 429) {
      return {
        url,
        status: "degraded",
        httpStatus,
        latencyMs,
        detail: `Restricted (${httpStatus}) — host reachable, live fetch limited`,
        success: false,
      };
    }
    return {
      url,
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
      url,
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

async function probeOne(
  source: DataSourceDef,
  timeoutMs = DEFAULT_TIMEOUT_MS,
): Promise<{
  status: SourceHealthStatus;
  httpStatus: number | null;
  latencyMs: number;
  detail: string;
  success: boolean;
}> {
  const candidates = probeCandidates(source);
  let bestRestricted: ProbeAttempt | null = null;
  let bestFailure: ProbeAttempt | null = null;

  for (const url of candidates) {
    const attempt = await attemptProbe(url, timeoutMs);
    if (attempt.success) {
      const viaFallback = url !== source.probeUrl;
      return {
        status: attempt.status,
        httpStatus: attempt.httpStatus,
        latencyMs: attempt.latencyMs,
        detail: viaFallback
          ? `${attempt.detail} via fallback probe`
          : attempt.detail,
        success: true,
      };
    }
    if (attempt.httpStatus === 403 || attempt.httpStatus === 429) {
      bestRestricted = bestRestricted ?? attempt;
      continue;
    }
    bestFailure = bestFailure ?? attempt;
  }

  if (bestRestricted) {
    return {
      status: "degraded",
      httpStatus: bestRestricted.httpStatus,
      latencyMs: bestRestricted.latencyMs,
      detail: bestRestricted.detail,
      success: false,
    };
  }

  const fail = bestFailure;
  return {
    status: "down",
    httpStatus: fail?.httpStatus ?? null,
    latencyMs: fail?.latencyMs ?? timeoutMs,
    detail: fail?.detail ?? "All probe URLs failed",
    success: false,
  };
}

/** Probe every registered source and persist health + UTC timestamps. */
export async function refreshAllSourceHealth(options?: {
  concurrency?: number;
  timeoutMs?: number;
}): Promise<DataSourceWithHealth[]> {
  const concurrency = Math.max(1, Math.min(options?.concurrency ?? 8, 12));
  const timeoutMs = options?.timeoutMs ?? DEFAULT_TIMEOUT_MS;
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

/** Refresh health if stale, unknown, or many sources are unhealthy. */
export async function ensureSourceHealthFresh(options?: {
  force?: boolean;
}): Promise<DataSourceWithHealth[]> {
  const existing = await listDataSourcesWithHealth();
  if (options?.force) {
    try {
      return await refreshAllSourceHealth({ concurrency: 8, timeoutMs: DEFAULT_TIMEOUT_MS });
    } catch {
      return existing;
    }
  }

  const staleMs = 60 * 60 * 1000;
  const unhealthyMs = 15 * 60 * 1000;
  const unhealthy = existing.filter(
    (s) => s.health.status === "degraded" || s.health.status === "down",
  ).length;
  const oldestAge = Math.max(
    ...existing.map((s) => Date.now() - new Date(s.health.checkedAt).getTime()),
  );

  // Re-probe on schedule, or sooner when many sources look unhealthy
  // (so probe URL / timeout fixes take effect without waiting a full hour).
  const needsRefresh = existing.some((s) => {
    if (s.health.status === "unknown") return true;
    const age = Date.now() - new Date(s.health.checkedAt).getTime();
    return Number.isNaN(age) || age > staleMs;
  }) || unhealthy >= 8 || (unhealthy >= 3 && (Number.isNaN(oldestAge) || oldestAge > unhealthyMs));

  if (!needsRefresh) return existing;
  try {
    return await refreshAllSourceHealth({ concurrency: 8, timeoutMs: DEFAULT_TIMEOUT_MS });
  } catch {
    return existing;
  }
}
