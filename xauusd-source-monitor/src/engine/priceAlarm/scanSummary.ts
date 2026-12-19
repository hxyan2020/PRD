import { configKeyForRow } from './crawlServers'
import {
  isMarketPriceNotUpdated,
  isOurPriceNotUpdated,
  isQuoteStaleVsScan,
  maxPriceTimeKey,
  parsePriceTimeKey,
  QUOTE_STALE_VS_SCAN_MS,
} from './parseQuoteApi'
import { serverNameOf } from './quoteServers'
import type { QuoteRow, ScanSummary, ServerCrawlResult } from './types'

/** Bid/ask missing, non-finite, or non-positive → no usable price. */
export function rowHasPrice(r: QuoteRow): boolean {
  return Number.isFinite(r.bid) && Number.isFinite(r.ask) && r.bid > 0 && r.ask > 0
}

export function isServerUnhealthy(s: ServerCrawlResult): boolean {
  return !s.ok || s.rowCount <= 0
}

/** Minimal live mid map used for peer/友商 scan chips. */
export type PeerLiveMidMap = Record<
  string,
  {
    mid: number | null
    marketPriceTimeMs?: number | null
    /** Peer session closed — excluded from 市场无报价 / 市场价格未更新 / 我方价格未更新 chips */
    marketClosed?: boolean
  } | undefined
>

/**
 * Our-side 我方价格未更新 chip (after live refresh entries exist).
 * Aligns with row yellow: lag vs scan over threshold, 休市 excluded.
 */
export function computeOurNotUpdatedCount(opts: {
  rows: QuoteRow[]
  live: PeerLiveMidMap
  scannedAt?: number
  ourStaleLagMs?: number
}): number {
  const at = opts.scannedAt ?? Date.now()
  const ourLag = opts.ourStaleLagMs ?? QUOTE_STALE_VS_SCAN_MS
  let n = 0
  for (const r of opts.rows) {
    if (!rowHasPrice(r)) continue
    const L = opts.live[configKeyForRow(r)]
    if (L === undefined) continue
    if (L.marketClosed) continue
    if (isOurPriceNotUpdated(r.priceTime || r.priceTimeLabel, at, ourLag)) n++
  }
  return n
}

/**
 * Peer/友商 side of the scan strip (after live refresh entries exist):
 * - peerNoPrice: API has bid/ask but no usable market mid (休市 excluded)
 * - peerNotUpdated: |our priceTime − market priceTime| over threshold (fallback: our lag vs scan)
 */
export function computePeerScanStats(opts: {
  rows: QuoteRow[]
  live: PeerLiveMidMap
  scannedAt?: number
  marketStaleLagMs?: number
}): { peerNoPriceCount: number; peerNotUpdatedCount: number } {
  const at = opts.scannedAt ?? Date.now()
  const mktLag = opts.marketStaleLagMs ?? QUOTE_STALE_VS_SCAN_MS
  let peerNoPriceCount = 0
  let peerNotUpdatedCount = 0
  for (const r of opts.rows) {
    if (!rowHasPrice(r)) continue
    const L = opts.live[configKeyForRow(r)]
    // Skip symbols still waiting on live workers.
    if (L === undefined) continue
    // Closed venue: missing mid / stale print is expected — not 市场无报价.
    if (L.marketClosed) continue
    const midOk = L.mid != null && Number.isFinite(L.mid) && L.mid > 0
    if (!midOk) {
      peerNoPriceCount++
      continue
    }
    if (
      isMarketPriceNotUpdated(r.priceTime || r.priceTimeLabel, L.marketPriceTimeMs, mktLag) ||
      (L.marketPriceTimeMs == null && isQuoteStaleVsScan(r.priceTime || r.priceTimeLabel, at))
    ) {
      peerNotUpdatedCount++
    }
  }
  return { peerNoPriceCount, peerNotUpdatedCount }
}

/**
 * Build post-scan summary for the ingest strip.
 * - noPrice: Quote API symbols without usable bid/ask
 * - notUpdated: Quote API priceTime empty, or unchanged/older vs previous scan
 * Peer/友商 counts are filled later via computePeerScanStats after live refresh.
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
    peerNoPriceCount: 0,
    peerNotUpdatedCount: 0,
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
    else map.set(uno, { name: serverNameOf(uno) || r.serverName || String(uno), rows: [r] })
  }
  return [...map.entries()]
    .sort((a, b) => a[0] - b[0])
    .map(([serverUno, { name, rows: rs }]) => {
      const priced = rs.filter(rowHasPrice)
      return {
        serverUno,
        serverName: serverNameOf(serverUno) || name,
        ok: priced.length > 0,
        rowCount: rs.length,
        maxPriceTime: maxPriceTimeKey(priced.length ? priced : rs) || undefined,
        pulledAt,
        error: priced.length > 0 ? undefined : 'no usable bid/ask',
      }
    })
}
