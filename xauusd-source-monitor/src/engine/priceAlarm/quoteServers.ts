import catalog from './quoteServers.json'

export type QuoteServer = {
  serverUno: number
  serverName: string
}

export type QuoteServerCatalog = {
  updatedAt: string
  source: string
  baseUrlTemplate: string
  count: number
  servers: QuoteServer[]
}

export const QUOTE_SERVER_CATALOG = catalog as QuoteServerCatalog

export const QUOTE_SERVERS: QuoteServer[] = [...QUOTE_SERVER_CATALOG.servers].sort(
  (a, b) => a.serverUno - b.serverUno,
)

export const DEFAULT_QUOTE_BASE =
  'http://192.168.1.48:57021/Quote/getSummary?ServerUno={serverUno}'

export function serverByUno(uno: number): QuoteServer | undefined {
  return QUOTE_SERVERS.find((s) => s.serverUno === uno)
}

/** Catalog is source of truth — never invent names like defaulting 137→IV. */
export function serverNameOf(uno: number): string {
  return serverByUno(uno)?.serverName || `ServerUno=${uno}`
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

/** Build getSummary URL for one ServerUno. Accepts template or concrete URL with ServerUno=. */
export function buildServerUrl(baseOrTemplate: string, serverUno: number): string {
  const raw = (baseOrTemplate || DEFAULT_QUOTE_BASE).trim()
  if (!raw) return DEFAULT_QUOTE_BASE.replace('{serverUno}', String(serverUno))
  if (raw.includes('{serverUno}')) return raw.replaceAll('{serverUno}', String(serverUno))
  if (/([?&])ServerUno=\d+/i.test(raw)) {
    return raw.replace(/([?&])ServerUno=\d+/i, `$1ServerUno=${serverUno}`)
  }
  const join = raw.includes('?') ? '&' : '?'
  return `${raw}${join}ServerUno=${serverUno}`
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
    'Quote API Server 列表（server_uno → server_name）。价差告警按 ServerUno 依次替换 URL 参数爬取。',
    '',
    `来源：${QUOTE_SERVER_CATALOG.source}`,
    `更新：${QUOTE_SERVER_CATALOG.updatedAt}`,
    `合计：${QUOTE_SERVER_CATALOG.count} 台`,
    `URL 模板：\`${QUOTE_SERVER_CATALOG.baseUrlTemplate}\``,
    '',
    '| ServerUno | server_name |',
    '| ---: | --- |',
    ...QUOTE_SERVERS.map((s) => `| ${s.serverUno} | ${s.serverName} |`),
    '',
    'Ignore surrounding quote/double-quote characters when pasting from exports.',
  ]
  return lines.join('\n')
}

export const QUOTE_SERVERS_KB_ID = 'kb-quote-servers'
export const QUOTE_SERVERS_KB_TITLE = 'Quote Server 列表 / ServerUno catalog'
