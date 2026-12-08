import { bareSymbol } from './assetClass'
import { maxPriceTimeKey, parseQuoteApiPayload } from './parseQuoteApi'
import {
  QUOTE_SERVERS,
  buildServerUrl,
  rowKey,
  serverNameOf,
  type QuoteServer,
} from './quoteServers'
import type { QuoteRow, ServerCrawlResult } from './types'

export type CrawlProgress = {
  done: number
  total: number
  current?: QuoteServer
}

async function fetchOne(url: string): Promise<unknown> {
  try {
    const ctrl = new AbortController()
    const t = setTimeout(() => ctrl.abort(), 12_000)
    const r = await fetch(url, {
      signal: ctrl.signal,
      headers: { Accept: 'application/json' },
    })
    clearTimeout(t)
    if (r.ok) return await r.json()
  } catch {
    /* fall through to proxy */
  }
  const proxy = `/api/price-alarm?action=proxy&url=${encodeURIComponent(url)}`
  const r2 = await fetch(proxy)
  const j = await r2.json().catch(() => ({}))
  if (!r2.ok) {
    throw new Error(
      (j as { error?: string }).error ||
        `Fetch failed (${r2.status}). LAN APIs need same-network HTTP desk or Paste JSON.`,
    )
  }
  return j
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
 * Crawl one or all servers. When crawlAll=true, replaces ServerUno across the catalog.
 * Concurrency capped to avoid melting the LAN quote host.
 */
export async function crawlQuoteServers(opts: {
  baseUrl: string
  crawlAll: boolean
  /** Override server list (defaults to full catalog) */
  servers?: QuoteServer[]
  concurrency?: number
  onProgress?: (p: CrawlProgress) => void
}): Promise<{ rows: QuoteRow[]; results: ServerCrawlResult[]; maxPriceTime: string }> {
  const list =
    opts.crawlAll
      ? opts.servers || QUOTE_SERVERS
      : (() => {
          const m = opts.baseUrl.match(/ServerUno=(\d+)/i)
          const uno = m ? Number(m[1]) : 45
          return [{ serverUno: uno, serverName: serverNameOf(uno) }]
        })()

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
      const url = buildServerUrl(opts.baseUrl, s.serverUno)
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
