import catalog from './quoteServers.json'
import brandRegionMap from './serverBrandRegion.json'

export type QuoteServer = {
  serverUno: number
  serverName: string
  /** Trading brand from ops Server↔Brand↔Region map (Vantage / Infinox / …). */
  brand?: string | null
  /** Server geography from the same map (New York / Hong Kong / London / …). */
  region?: string | null
}

export type QuoteServerCatalog = {
  updatedAt: string
  source: string
  baseUrlTemplate: string
  count: number
  servers: QuoteServer[]
}

export type ServerBrandRegionRow = {
  serverId: number | null
  serverName: string
  matchNames: string[]
  schemaName?: string
  sourceServer?: string
  loki?: string
  brand: string
  region: string
}

type BrandRegionFile = {
  updatedAt: string
  source: string
  rows: ServerBrandRegionRow[]
}

const BRAND_REGION = brandRegionMap as BrandRegionFile

/** Lowercased matchName → mapping row (first wins). */
const brandRegionByMatch = new Map<string, ServerBrandRegionRow>()
for (const row of BRAND_REGION.rows || []) {
  const names = row.matchNames?.length ? row.matchNames : [row.serverName]
  for (const n of names) {
    const key = n.trim().toLowerCase()
    if (!key || brandRegionByMatch.has(key)) continue
    brandRegionByMatch.set(key, row)
  }
}

export function lookupServerBrandRegion(
  serverName?: string | null,
): ServerBrandRegionRow | null {
  const key = (serverName || '').trim().toLowerCase()
  if (!key) return null
  return brandRegionByMatch.get(key) || null
}

function enrichServer(s: { serverUno: number; serverName: string }): QuoteServer {
  const hit = lookupServerBrandRegion(s.serverName)
  return {
    ...s,
    brand: hit?.brand?.trim() || null,
    region: hit?.region?.trim() || null,
  }
}

export const QUOTE_SERVER_CATALOG = catalog as QuoteServerCatalog

export const QUOTE_SERVERS: QuoteServer[] = [...QUOTE_SERVER_CATALOG.servers]
  .map(enrichServer)
  .sort((a, b) => a.serverUno - b.serverUno)

export const DEFAULT_QUOTE_BASE =
  'http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}'

export function serverByUno(uno: number): QuoteServer | undefined {
  return QUOTE_SERVERS.find((s) => s.serverUno === uno)
}

/** Catalog is source of truth — never invent names like defaulting 137→IV. */
export function serverNameOf(uno: number): string {
  return serverByUno(uno)?.serverName || `ServerUno=${uno}`
}

/** Ops brand for a ServerUno / name (empty when unmapped). */
export function serverBrandOf(
  serverUno?: number | null,
  serverName?: string | null,
): string {
  if (serverUno != null && Number.isFinite(serverUno)) {
    const hit = serverByUno(serverUno)
    if (hit?.brand) return hit.brand
    if (hit?.serverName) {
      const mapped = lookupServerBrandRegion(hit.serverName)
      if (mapped?.brand) return mapped.brand
    }
  }
  const mapped = lookupServerBrandRegion(serverName)
  return mapped?.brand?.trim() || ''
}

/** Ops geography region for a ServerUno / name (empty when unmapped). */
export function serverRegionOf(
  serverUno?: number | null,
  serverName?: string | null,
): string {
  if (serverUno != null && Number.isFinite(serverUno)) {
    const hit = serverByUno(serverUno)
    if (hit?.region) return hit.region
    if (hit?.serverName) {
      const mapped = lookupServerBrandRegion(hit.serverName)
      if (mapped?.region) return mapped.region
    }
  }
  const mapped = lookupServerBrandRegion(serverName)
  return mapped?.region?.trim() || ''
}

/** Unique brands present on the enriched catalog (sorted). */
export function catalogServerBrands(): string[] {
  const set = new Set<string>()
  for (const s of QUOTE_SERVERS) {
    if (s.brand) set.add(s.brand)
  }
  return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
}

/** Unique server regions on the enriched catalog (sorted). */
export function catalogServerRegions(): string[] {
  const set = new Set<string>()
  for (const s of QUOTE_SERVERS) {
    if (s.region) set.add(s.region)
  }
  return [...set].sort((a, b) => a.localeCompare(b, undefined, { sensitivity: 'base' }))
}

/** Parse concrete ServerUno from a Quote API URL (templates with {serverUno} → null). */
export function parseServerUnoFromUrl(url: string | null | undefined): number | null {
  const raw = (url || '').trim()
  if (!raw || /\{serverUno\}/i.test(raw)) return null
  const m = raw.match(/[?&]ServerUno=(\d+)/i)
  if (!m) return null
  const n = Number(m[1])
  return Number.isFinite(n) ? n : null
}

/** Set or replace ServerUno= on a Quote API URL (keeps {serverUno} templates as-is). */
export function withServerUnoInUrl(url: string | null | undefined, serverUno: number): string {
  const raw = (url || '').trim()
  if (!raw) return `?ServerUno=${serverUno}`
  if (/\{serverUno\}/i.test(raw)) {
    return raw.replace(/\{serverUno\}/gi, String(serverUno))
  }
  if (/[?&]ServerUno=\d+/i.test(raw)) {
    return raw.replace(/([?&]ServerUno=)\d+/i, `$1${serverUno}`)
  }
  return raw.includes('?') ? `${raw}&ServerUno=${serverUno}` : `${raw}?ServerUno=${serverUno}`
}

/** Display label always from catalog when uno is known. */
export function formatServerLabel(
  serverUno: number | null | undefined,
  fallbackName?: string | null,
): string {
  if (serverUno == null || !Number.isFinite(serverUno)) return fallbackName || '—'
  const name = serverNameOf(serverUno)
  return `${serverUno} · ${name}`
}

/**
 * Resolve candidate server names / unos to catalog rows.
 * Exact name match (case-insensitive) first, then unique substring; digits → ServerUno.
 */
export function resolveServersByCandidates(candidates: string[]): QuoteServer[] {
  const out: QuoteServer[] = []
  const seen = new Set<number>()
  for (const raw of candidates) {
    const q = raw.trim()
    if (!q) continue
    if (/^\d+$/.test(q)) {
      const hit = serverByUno(Number(q))
      if (hit && !seen.has(hit.serverUno)) {
        seen.add(hit.serverUno)
        out.push(hit)
      }
      continue
    }
    const lower = q.toLowerCase()
    const exact = QUOTE_SERVERS.filter((s) => s.serverName.toLowerCase() === lower)
    const pool =
      exact.length > 0
        ? exact
        : QUOTE_SERVERS.filter((s) => s.serverName.toLowerCase().includes(lower))
    for (const hit of pool) {
      if (!seen.has(hit.serverUno)) {
        seen.add(hit.serverUno)
        out.push(hit)
      }
    }
  }
  return out.sort((a, b) => a.serverUno - b.serverUno)
}

/** Sorted unique catalog names for the candidate picker. */
export function catalogServerNames(): string[] {
  return QUOTE_SERVERS.map((s) => s.serverName).sort((a, b) =>
    a.localeCompare(b, undefined, { sensitivity: 'base' }),
  )
}

/**
 * Normalize a pasted Quote API URL into a multi-server template.
 * Concrete `ServerUno=137` becomes `ServerUno={serverUno}` so Pull can cycle the
 * full catalog map instead of sticking on one desk.
 */
export function normalizeQuoteApiUrl(baseOrTemplate: string): string {
  const raw = (baseOrTemplate || DEFAULT_QUOTE_BASE).trim()
  if (!raw) return DEFAULT_QUOTE_BASE
  if (raw.includes('{serverUno}')) return raw
  if (/([?&])ServerUno=\d+/i.test(raw)) {
    return raw.replace(/([?&])ServerUno=\d+/i, '$1ServerUno={serverUno}')
  }
  if (/([?&])ServerUno=/i.test(raw)) {
    return raw.replace(/([?&])ServerUno=[^&#]*/i, '$1ServerUno={serverUno}')
  }
  const join = raw.includes('?') ? '&' : '?'
  return `${raw}${join}ServerUno={serverUno}`
}

/** Build getSummary URL for one ServerUno. Accepts template or concrete URL with ServerUno=. */
export function buildServerUrl(baseOrTemplate: string, serverUno: number): string {
  const raw = normalizeQuoteApiUrl(baseOrTemplate || DEFAULT_QUOTE_BASE)
  return raw.replaceAll('{serverUno}', String(serverUno))
}

/**
 * Resolve which catalog servers a Pull should hit.
 * - Non-empty candidates → those servers only (on-demand subset).
 * - Else → every ServerUno in quoteServers.json, ascending by uno.
 */
export function serversForQuotePull(candidateNames?: string[] | null): QuoteServer[] {
  const names = (candidateNames || []).map((s) => s.trim()).filter(Boolean)
  if (names.length > 0) return resolveServersByCandidates(names)
  return QUOTE_SERVERS
}

/** Config / row identity across servers (same symbol can exist on many servers). */
export function rowKey(serverUno: number, symbol: string): string {
  return `${serverUno}::${symbol}`
}

export function parseRowKey(key: string): { serverUno: number; symbol: string } | null {
  const i = key.indexOf('::')
  if (i <= 0) return null
  const uno = Number(key.slice(0, i))
  const symbol = key.slice(i + 2)
  if (!Number.isFinite(uno) || !symbol) return null
  return { serverUno: uno, symbol }
}

/** Markdown body for knowledge base (full catalog). */
export function quoteServersKbBody(): string {
  const lines = [
    'Quote API Server 列表（server_uno → server_name → brand → region）。价差告警按 ServerUno 依次替换 URL 参数爬取。',
    '',
    `来源：${QUOTE_SERVER_CATALOG.source}`,
    `Brand/Region 映射：${BRAND_REGION.source}（${BRAND_REGION.updatedAt}）`,
    `更新：${QUOTE_SERVER_CATALOG.updatedAt}`,
    `合计：${QUOTE_SERVER_CATALOG.count} 台`,
    `URL 模板：\`${QUOTE_SERVER_CATALOG.baseUrlTemplate}\``,
    '',
    '| ServerUno | server_name | brand | region |',
    '| ---: | --- | --- | --- |',
    ...QUOTE_SERVERS.map(
      (s) => `| ${s.serverUno} | ${s.serverName} | ${s.brand || '—'} | ${s.region || '—'} |`,
    ),
    '',
    'Ignore surrounding quote/double-quote characters when pasting from exports.',
  ]
  return lines.join('\n')
}

export const QUOTE_SERVERS_KB_ID = 'kb-quote-servers'
export const QUOTE_SERVERS_KB_TITLE = 'Quote Server 列表 / ServerUno catalog'
