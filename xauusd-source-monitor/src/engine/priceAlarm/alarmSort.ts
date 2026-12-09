import { rowHasPrice } from './scanSummary'
import type { QuoteRow } from './types'

/** Minimal row shape needed for「仅告警」priority sort. */
export type AlarmSortRow = {
  key: string
  r: QuoteRow
  thr: number
  staleQuote: boolean
  /** 市场价格未更新 */
  marketStale: boolean
  rowRed: boolean
  sourceMissing: boolean
  L?: {
    spreadPct?: number | null
    internalPct?: number | null
  }
}

/**
 * 「仅告警／待审核」默认排序：
 * 0 超阈值 → 1 无价格 → 2 我方价格未更新 → 3 市场价格未更新 → 4 其他
 * 超阈值组内按价差绝对值从大到小。
 */
export function alarmOnlyPriority(v: AlarmSortRow): number {
  const priced = rowHasPrice(v.r)
  const midOver = v.L?.spreadPct != null && v.L.spreadPct >= v.thr
  const internalOver =
    v.L?.spreadPct == null &&
    v.sourceMissing &&
    v.L?.internalPct != null &&
    v.L.internalPct >= v.thr
  if (!v.staleQuote && !v.marketStale && (v.rowRed || midOver || internalOver)) return 0
  if (!priced) return 1
  if (v.staleQuote) return 2
  if (v.marketStale) return 3
  return 4
}

export function alarmAbsSpread(v: AlarmSortRow): number {
  const s = v.L?.spreadPct ?? v.L?.internalPct
  return s != null && Number.isFinite(s) ? Math.abs(s) : -1
}

export function compareAlarmsOnlyRows(a: AlarmSortRow, b: AlarmSortRow): number {
  const pa = alarmOnlyPriority(a)
  const pb = alarmOnlyPriority(b)
  if (pa !== pb) return pa - pb
  if (pa === 0) {
    const sa = alarmAbsSpread(a)
    const sb = alarmAbsSpread(b)
    if (sa !== sb) return sb - sa
  }
  return a.key.localeCompare(b.key, undefined, { sensitivity: 'base', numeric: true })
}
