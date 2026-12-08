import { configKeyForRow } from './crawlServers'
import { maxPriceTimeKey, parsePriceTimeKey } from './parseQuoteApi'
import type { QuoteRow, ScanSummary, ServerCrawlResult } from './types'

/** Bid/ask missing, non-finite, or non-positive → no usable price. */
export function rowHasPrice(r: QuoteRow): boolean {
  return Number.isFinite(r.bid) && Number.isFinite(r.ask) && r.bid > 0 && r.ask > 0
}

export function isServerUnhealthy(s: ServerCrawlResult): boolean {
  return !s.ok || s.rowCount <= 0
}

/**
 * Build post-scan summary for the ingest strip.
 * - noPrice: symbols without usable bid/ask
 * - notUpdated: priceTime empty, or unchanged/older vs previous scan for same server+symbol;
 *   if no previous map, lag behind this batch's max priceTime
 */
export function computeScanSummary(opts: {
  rows: QuoteRow[]
  serverResults?: ServerCrawlResult[] | null
  previousRows?: QuoteRow[] | null
  scannedAt?: number
}): ScanSummary {
  const scannedAt = opts.scannedAt ?? Date.now()
  const rows = opts.rows
  const maxPt = maxPriceTimeKey(rows.filter(rowHasPrice))

  const prevPt = new Map<string, string>()
  for (const r of opts.previousRows || []) {
    prevPt.set(configKeyForRow(r), parsePriceTimeKey(r.priceTime))
  }
  const hasPrev = prevPt.size > 0

  let noPriceCount = 0
  let notUpdatedCount = 0
  for (const r of rows) {
    if (!rowHasPrice(r)) {
      noPriceCount++
      continue
    }
    const pt = parsePriceTimeKey(r.priceTime)
    if (!pt) {
      notUpdatedCount++
      continue
    }
    if (hasPrev) {
      const key = configKeyForRow(r)
      const was = prevPt.get(key)
      // Same or older priceTime vs last accepted scan → not updated
      if (was != null && pt <= was) notUpdatedCount++
    }
    // First scan: only empty priceTime counts (no prior baseline)
  }

  const servers = [...(opts.serverResults || [])]
  const unhealthy = servers.filter(isServerUnhealthy)

  return {
    scannedAt,
    symbolCount: rows.length,
    noPriceCount,
    notUpdatedCount,
    serverCount: servers.length,
    healthyServerCount: servers.length - unhealthy.length,
    unhealthyServerCount: unhealthy.length,
    unhealthyServers: unhealthy.map((s) => ({
      serverUno: s.serverUno,
      serverName: s.serverName,
      rowCount: s.rowCount,
      error: s.error,
      maxPriceTime: s.maxPriceTime,
      pulledAt: s.pulledAt,
    })),
    maxPriceTime: maxPt,
  }
}

/** Derive per-source health rows when paste/sample did not crawl. */
export function serverResultsFromRows(
  rows: QuoteRow[],
  pulledAt = Date.now(),
): ServerCrawlResult[] {
  const map = new Map<number, { name: string; rows: QuoteRow[] }>()
  for (const r of rows) {
    const uno = r.serverUno ?? 0
    const cur = map.get(uno)
    if (cur) cur.rows.push(r)
    else map.set(uno, { name: r.serverName || String(uno), rows: [r] })
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([serverUno, { name, rows: rs }]) => {
      const priced = rs.filter(rowHasPrice)
      return {
        serverUno,
        serverName: name,
        ok: priced.length > 0,
        rowCount: rs.length,
        maxPriceTime: maxPriceTimeKey(priced.length ? priced : rs) || undefined,
        pulledAt,
        error: priced.length > 0 ? undefined : 'no usable bid/ask',
      }
    })
}
