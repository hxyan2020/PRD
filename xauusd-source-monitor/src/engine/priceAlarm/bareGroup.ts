import { bareGroupKey, classifyAsset, matchSymbol, pickCanonicalRow } from './assetClass'
import { configKeyForRow } from './crawlServers'
import { suggestSourceId } from './quoteSources'
import { lookupSymbolAssetType } from './symbolAssetTypes'
import type { QuoteRow, SymbolConfig } from './types'

/**
 * Keep suffix variants (AUDCAD / AUDCAD.c / AUDCAD+) on the same ServerUno
 * sharing one peer source id. Per-row book type (AAPL vs AAPL.24H) is preserved.
 */
export function syncBareGroupConfigs(
  rows: QuoteRow[],
  existing: Record<string, SymbolConfig>,
): Record<string, SymbolConfig> {
  const next = { ...existing }
  const groups = new Map<string, QuoteRow[]>()
  for (const r of rows) {
    const gk = bareGroupKey(r.serverUno, r)
    const list = groups.get(gk) || []
    list.push(r)
    groups.set(gk, list)
  }

  for (const members of groups.values()) {
    const canon = pickCanonicalRow(members)
    const canonKey = configKeyForRow(canon)
    const matchSym = matchSymbol(canon)
    const assetClass = classifyAsset(canon.symbol)
    const suggested = suggestSourceId(matchSym, assetClass)
    const canonCfg = next[canonKey]

    // Majority vote among configured peers; tie → canonical row; else suggested.
    const configuredIds = members
      .map((r) => next[configKeyForRow(r)]?.sourceId)
      .filter((id): id is string => Boolean(id))
    let sourceId: string | null = suggested
    if (configuredIds.length) {
      const counts = new Map<string, number>()
      for (const id of configuredIds) counts.set(id, (counts.get(id) || 0) + 1)
      let best = configuredIds[0]
      let bestN = 0
      for (const [id, n] of counts) {
        if (n > bestN) {
          best = id
          bestN = n
        }
      }
      const canonId = canonCfg?.sourceId
      if (canonId && (counts.get(canonId) || 0) === bestN) best = canonId
      sourceId = best
    }

    let fromCfg: SymbolConfig | undefined = canonCfg
    for (const r of members) {
      const c = next[configKeyForRow(r)]
      if (c?.assetClass && c.assetClass !== 'unmatched') {
        fromCfg = c
        break
      }
      if (!fromCfg && c) fromCfg = c
    }

    const sharedClass =
      (canonCfg?.assetClass && canonCfg.assetClass !== 'unmatched'
        ? canonCfg.assetClass
        : null) ||
      (fromCfg?.assetClass && fromCfg.assetClass !== 'unmatched' ? fromCfg.assetClass : null) ||
      assetClass

    for (const r of members) {
      const key = configKeyForRow(r)
      const cur = next[key]
      const rowCatalog = lookupSymbolAssetType(r.symbol)
      const rowClass = rowCatalog?.assetClass ?? sharedClass
      const rowType = rowCatalog?.typeName ?? cur?.assetTypeName ?? null
      if (!cur) {
        next[key] = {
          symbol: key,
          assetClass: rowClass,
          assetTypeName: rowType,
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
      next[key] = {
        ...cur,
        // Keep catalog type/class per symbol; only fill gaps from bare-group share
        assetClass: rowCatalog
          ? rowClass
          : sharedClass !== 'unmatched'
            ? sharedClass
            : cur.assetClass,
        assetTypeName: rowType ?? cur.assetTypeName ?? null,
        sourceId: sourceId ?? cur.sourceId,
        sourceOrder: canonCfg?.sourceOrder ?? cur.sourceOrder ?? null,
        serverUno: r.serverUno ?? cur.serverUno,
        serverName: r.serverName ?? cur.serverName,
      }
    }
  }
  return next
}

/** Build server+bare → canonical QuoteRow map for shared 我方 mid. */
export function canonicalRowsByBareGroup(rows: QuoteRow[]): Map<string, QuoteRow> {
  const groups = new Map<string, QuoteRow[]>()
  for (const r of rows) {
    const gk = bareGroupKey(r.serverUno, r)
    const list = groups.get(gk) || []
    list.push(r)
    groups.set(gk, list)
  }
  const out = new Map<string, QuoteRow>()
  for (const [gk, members] of groups) {
    out.set(gk, pickCanonicalRow(members))
  }
  return out
}
