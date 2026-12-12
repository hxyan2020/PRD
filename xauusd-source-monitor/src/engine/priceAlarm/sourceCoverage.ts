import { COVERAGE_CLASSES, classifyAsset, matchSymbol } from './assetClass'
import { lookupSymbolAssetType } from './symbolAssetTypes'
import { syncBareGroupConfigs } from './bareGroup'
import { configKeyForRow } from './crawlServers'
import { findSource, sourceApiStatus, sourcesForClass, suggestSourceId } from './quoteSources'
import type { AssetClass, QuoteRow, QuoteSourceMeta, SymbolConfig } from './types'

export type ClassCoverage = {
  assetClass: AssetClass
  symbolCount: number
  matchedCount: number
  liveCount: number
  /** Peer sources in this class catalog that expose a quote API */
  catalogConnectableCount: number
  /** Default peer source we auto-assign for this class */
  defaultSource: QuoteSourceMeta | null
  /** Sources actually assigned on symbols, sorted by count desc */
  usedSources: Array<{
    id: string
    name: string
    nameZh: string
    count: number
    live: boolean
  }>
  /** Full catalog (≥10) for the class — for the visible matrix */
  catalog: QuoteSourceMeta[]
}

export type SourceCoverageReport = {
  classes: ClassCoverage[]
  unmatchedCount: number
  totalSymbols: number
  /** Unique peer sources across class catalogs */
  totalSources: number
  /** Unique peer sources with a resolvable quote API (可连接) */
  connectableSources: number
}

function isLive(meta: QuoteSourceMeta | null | undefined): boolean {
  return Boolean(meta?.liveFetch && meta.liveFetch !== 'none')
}

function isConnectable(meta: QuoteSourceMeta | null | undefined): boolean {
  return sourceApiStatus(meta).available
}

/**
 * Summarise which peer quote sources are in play, by asset class.
 * Always includes forex / crypto / equity / commodity / index even if count=0.
 */
export function buildSourceCoverage(
  rows: QuoteRow[],
  configs: Record<string, SymbolConfig>,
): SourceCoverageReport {
  const byClass = new Map<AssetClass, QuoteRow[]>()
  for (const c of COVERAGE_CLASSES) byClass.set(c, [])
  byClass.set('unmatched', [])

  for (const r of rows) {
    const key = configKeyForRow(r)
    const cfg = configs[key]
    const ac = cfg?.assetClass ?? classifyAsset(matchSymbol(r))
    const bucket = byClass.get(ac) ?? byClass.get('unmatched')!
    bucket.push(r)
  }

  const classes: ClassCoverage[] = COVERAGE_CLASSES.map((assetClass) => {
    const list = byClass.get(assetClass) || []
    const catalog = sourcesForClass(assetClass)
    const defaultId = suggestSourceId(
      assetClass === 'forex'
        ? 'EURUSD'
        : assetClass === 'crypto'
          ? 'BTCUSD'
          : assetClass === 'equity'
            ? 'AAPL'
            : assetClass === 'commodity'
              ? 'XAUUSD'
              : 'US500',
      assetClass,
    )
    const defaultSource = findSource(defaultId)

    const used = new Map<string, number>()
    let matchedCount = 0
    let liveCount = 0
    for (const r of list) {
      const key = configKeyForRow(r)
      const cfg = configs[key]
      const sid = cfg?.sourceId ?? null
      if (sid) {
        matchedCount++
        used.set(sid, (used.get(sid) || 0) + 1)
        if (isLive(findSource(sid))) liveCount++
      }
    }

    const usedSources = [...used.entries()]
      .map(([id, count]) => {
        const meta = findSource(id)
        return {
          id,
          name: meta?.name || id,
          nameZh: meta?.nameZh || id,
          count,
          live: isLive(meta),
        }
      })
      .sort((a, b) => b.count - a.count)

    const catalogConnectableCount = catalog.filter((s) => isConnectable(s)).length

    return {
      assetClass,
      symbolCount: list.length,
      matchedCount,
      liveCount,
      catalogConnectableCount,
      defaultSource,
      usedSources,
      catalog,
    }
  })

  const byId = new Map<string, QuoteSourceMeta>()
  for (const c of classes) {
    for (const s of c.catalog) {
      if (!byId.has(s.id)) byId.set(s.id, s)
    }
  }
  const allSources = [...byId.values()]

  return {
    classes,
    unmatchedCount: (byClass.get('unmatched') || []).length,
    totalSymbols: rows.length,
    totalSources: allSources.length,
    connectableSources: allSources.filter((s) => isConnectable(s)).length,
  }
}

/** Force-rematch configs that are unmatched / missing a source (or all when forceAll). */
export function rematchConfigs(
  rows: QuoteRow[],
  existing: Record<string, SymbolConfig>,
  opts?: { forceAll?: boolean },
): Record<string, SymbolConfig> {
  const next = { ...existing }
  for (const r of rows) {
    const key = configKeyForRow(r)
    const cur = next[key]
    const matchSym = matchSymbol(r)
    const catalog = lookupSymbolAssetType(r.symbol) || lookupSymbolAssetType(matchSym)
    const assetClass = catalog?.assetClass ?? classifyAsset(r.symbol)
    const sourceId = suggestSourceId(matchSym, assetClass)
    const typeName = catalog?.typeName ?? null
    if (!cur) {
      next[key] = {
        symbol: key,
        assetClass,
        assetTypeName: typeName,
        sourceId,
        thresholdPct: null,
        notes: '',
        alarmDismissed: false,
        needsReview: false,
        serverUno: r.serverUno,
        serverName: r.serverName,
      }
      continue
    }
    const should =
      opts?.forceAll ||
      cur.assetClass === 'unmatched' ||
      !cur.sourceId ||
      Boolean(catalog && cur.assetTypeName !== typeName) ||
      (assetClass !== 'unmatched' && cur.assetClass !== assetClass)
    if (should) {
      next[key] = {
        ...cur,
        assetClass,
        assetTypeName: typeName ?? cur.assetTypeName ?? null,
        sourceId:
          opts?.forceAll || !cur.sourceId || cur.assetClass === 'unmatched'
            ? sourceId
            : cur.sourceId,
        serverUno: r.serverUno ?? cur.serverUno,
        serverName: r.serverName ?? cur.serverName,
      }
    }
  }
  return syncBareGroupConfigs(rows, next)
}
