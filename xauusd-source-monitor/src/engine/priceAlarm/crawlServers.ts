import { bareSymbol } from './assetClass'
import { deskProxyJson } from './deskProxy'
import { maxPriceTimeKey, parseQuoteApiPayload } from './parseQuoteApi'
import {
  buildServerUrl,
  normalizeQuoteApiUrl,
  rowKey,
  serverNameOf,
  serversForQuotePull,
  type QuoteServer,
} from './quoteServers'
import type { QuoteRow, ServerCrawlResult } from './types'

export type CrawlProgress = {
  done: number
  total: number
  current?: QuoteServer
}

function shortErr(e: unknown): string {
  if (e instanceof Error) {
    if (e.name === 'AbortError') return 'timeout (12s)'
    return e.message || e.name
  }
  return String(e)
}

async function fetchOne(url: string): Promise<unknown> {
  let directErr = ''
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 12_000)
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    })
    clearTimeout(t)
    if (r.ok) return await r.json()
    const bodyHint = (await r.text().catch(() => '')).slice(0, 160).replace(/\s+/g, ' ')
    directErr = `HTTP ${r.status}${bodyHint ? `: ${bodyHint}` : ''}`
  } catch (e) {
    directErr = shortErr(e)
  }

  try {
    const { ok, status, json } = await deskProxyJson(url)
    const j = json as { error?: string; body?: unknown }
    if (!ok) {
      const proxyErr =
        j.error ||
        `proxy HTTP ${status}. LAN APIs need same-network HTTP desk or Paste JSON.`
      const bodyHint =
        j.body != null
          ? ` upstream=${typeof j.body === 'string' ? j.body.slice(0, 120) : JSON.stringify(j.body).slice(0, 120)}`
          : ''
      throw new Error(
        [`url=${url}`, directErr ? `browser: ${directErr}` : null, `proxy: ${proxyErr}${bodyHint}`]
          .filter(Boolean)
          .join(' | '),
      )
    }
    return json
  } catch (e) {
    if (e instanceof Error && e.message.startsWith('url=')) throw e
    throw new Error(
      [`url=${url}`, directErr ? `browser: ${directErr}` : null, `proxy: ${shortErr(e)}`]
        .filter(Boolean)
        .join(' | '),
    )
  }
}

/** Multi-line detail for failed ServerUno pulls (shown in UI error log). */
export function formatCrawlFailureLog(results: ServerCrawlResult[]): string {
  const fails = results.filter((r) => !r.ok || r.rowCount <= 0)
  if (!fails.length) return ''
  return fails
    .map((r) => {
      const why = r.error?.trim() || 'empty response / 0 rows'
      return `#${r.serverUno} ${r.serverName}: ${why}`
    })
    .join('\n')
}

function tagRows(rows: QuoteRow[], serverUno: number, serverName: string): QuoteRow[] {
  return rows.map((r) => ({
    ...r,
    serverUno,
    serverName,
    // Keep display symbol; config uses rowKey separately
    symbol: r.symbol,
    baseSymbol: r.baseSymbol || bareSymbol(r.symbol) || r.symbol,
  }))
}

/**
 * Crawl one or all servers (ServerUno ascending).
 * - Explicit `servers` list wins (on-demand candidate pull).
 * - Else crawlAll=true → full quoteServers.json catalog (uno↔name map).
 * - Else single ServerUno from the URL (legacy one-shot).
 * Concurrency capped to avoid melting the LAN quote host.
 */
export async function crawlQuoteServers(opts: {
  baseUrl: string
  crawlAll: boolean
  /** Override server list (candidate pull / subset of catalog) */
  servers?: QuoteServer[]
  concurrency?: number
  onProgress?: (p: CrawlProgress) => void
}): Promise<{ rows: QuoteRow[]; results: ServerCrawlResult[]; maxPriceTime: string }> {
  const baseUrl = normalizeQuoteApiUrl(opts.baseUrl)
  const list = (
    opts.servers && opts.servers.length > 0
      ? opts.servers
      : opts.crawlAll
        ? serversForQuotePull([])
        : (() => {
            const m = opts.baseUrl.match(/[?&]ServerUno=(\d+)/i)
            if (!m) {
              throw new Error(
                'Quote API URL missing ServerUno=… (or enable crawl-all / use {serverUno} template)',
              )
            }
            const uno = Number(m[1])
            return [{ serverUno: uno, serverName: serverNameOf(uno) }]
          })()
  ).slice().sort((a, b) => a.serverUno - b.serverUno)

  const concurrency = Math.max(1, Math.min(opts.concurrency ?? 4, 8))
  const results: ServerCrawlResult[] = []
  const allRows: QuoteRow[] = []
  let done = 0
  const queue = [...list]

  const workers = Array.from({ length: concurrency }, async () => {
    while (queue.length) {
      const s = queue.shift()
      if (!s) break
      opts.onProgress?.({ done, total: list.length, current: s })
      const url = buildServerUrl(baseUrl, s.serverUno)
      const pulledAt = Date.now()
      try {
        const raw = await fetchOne(url)
        const parsed = parseQuoteApiPayload(raw)
        const tagged = tagRows(parsed, s.serverUno, s.serverName)
        allRows.push(...tagged)
        results.push({
          serverUno: s.serverUno,
          serverName: s.serverName,
          ok: true,
          rowCount: tagged.length,
          maxPriceTime: maxPriceTimeKey(tagged),
          pulledAt,
        })
      } catch (e) {
        results.push({
          serverUno: s.serverUno,
          serverName: s.serverName,
          ok: false,
          rowCount: 0,
          error: e instanceof Error ? e.message : String(e),
          pulledAt,
        })
      }
      done += 1
      opts.onProgress?.({ done, total: list.length, current: s })
    }
  })

  await Promise.all(workers)
  results.sort((a, b) => a.serverUno - b.serverUno)
  return {
    rows: allRows,
    results,
    maxPriceTime: maxPriceTimeKey(allRows),
  }
}

export function configKeyForRow(r: QuoteRow): string {
  if (r.serverUno != null) return rowKey(r.serverUno, r.symbol)
  return r.symbol
}
