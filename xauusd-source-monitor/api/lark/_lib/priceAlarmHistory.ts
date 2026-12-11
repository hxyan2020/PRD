/**
 * Durable rolling history of price-alarm events (alerts + HITL feedback).
 * Used by the daily 18:00 SGT summary. Cap ~14 days / 8k events.
 */
import { readDurableJson, writeDurableJson } from './durableJson.js'

export const PA_HISTORY_NAME = 'price-alarm-history.json'
const MAX_EVENTS = 8000
const RETAIN_MS = 14 * 24 * 3600_000

export type PaHistoryAlarmType =
  | 'no_price'
  | 'stale_price'
  | 'stale_market'
  | 'no_market'
  | 'spread'
  | 'internal'
  | 'other'

export type PaHistoryFeedback = 'correct' | 'suspect' | 'wrong'

export type PaHistoryAlarmEvent = {
  kind: 'alarm'
  at: number
  id?: string
  symbol: string
  key?: string
  alarmType: PaHistoryAlarmType
  region?: string
  lp?: string
  server?: string
  serverUno?: number
  brand?: string
  assetType?: string
  assetClass?: string
  spreadPct?: number | null
  thresholdPct?: number | null
}

export type PaHistoryFeedbackEvent = {
  kind: 'feedback'
  at: number
  id?: string
  symbol: string
  key?: string
  alarmType?: PaHistoryAlarmType | string
  feedback: PaHistoryFeedback
  region?: string
  lp?: string
  server?: string
  brand?: string
  assetType?: string
}

export type PaHistoryEvent = PaHistoryAlarmEvent | PaHistoryFeedbackEvent

export type PaHistoryStore = {
  updatedAt: number
  events: PaHistoryEvent[]
}

function prune(events: PaHistoryEvent[], now = Date.now()): PaHistoryEvent[] {
  const cutoff = now - RETAIN_MS
  return events
    .filter((e) => typeof e.at === 'number' && e.at >= cutoff)
    .sort((a, b) => a.at - b.at)
    .slice(-MAX_EVENTS)
}

export async function readPriceAlarmHistory(): Promise<PaHistoryStore> {
  const raw = await readDurableJson<PaHistoryStore>(PA_HISTORY_NAME)
  if (!raw || !Array.isArray(raw.events)) {
    return { updatedAt: 0, events: [] }
  }
  return {
    updatedAt: Number(raw.updatedAt) || 0,
    events: prune(raw.events),
  }
}

export async function appendPriceAlarmHistory(
  incoming: PaHistoryEvent[],
  now = Date.now(),
): Promise<{ ok: boolean; added: number; total: number }> {
  const clean = (incoming || [])
    .map(normalizeIncoming)
    .filter((e): e is PaHistoryEvent => Boolean(e))
  if (!clean.length) return { ok: true, added: 0, total: (await readPriceAlarmHistory()).events.length }

  const store = await readPriceAlarmHistory()
  const seen = new Set(
    store.events.map((e) => e.id || `${e.kind}|${e.at}|${e.symbol}|${'alarmType' in e ? e.alarmType : ''}|${'feedback' in e ? e.feedback : ''}`),
  )
  let added = 0
  for (const e of clean) {
    const id =
      e.id ||
      `${e.kind}|${e.at}|${e.symbol}|${'alarmType' in e ? e.alarmType : ''}|${'feedback' in e ? e.feedback : ''}`
    if (seen.has(id)) continue
    seen.add(id)
    store.events.push({ ...e, id })
    added += 1
  }
  store.events = prune(store.events, now)
  store.updatedAt = now
  const ok = await writeDurableJson(PA_HISTORY_NAME, store)
  return { ok, added, total: store.events.length }
}

function normalizeIncoming(raw: unknown): PaHistoryEvent | null {
  if (!raw || typeof raw !== 'object') return null
  const o = raw as Record<string, unknown>
  const kind = String(o.kind || '')
  const at = Number(o.at)
  const symbol = String(o.symbol || '').trim()
  if (!Number.isFinite(at) || !symbol) return null

  if (kind === 'feedback') {
    const feedback = String(o.feedback || '') as PaHistoryFeedback
    if (feedback !== 'correct' && feedback !== 'suspect' && feedback !== 'wrong') return null
    return {
      kind: 'feedback',
      at,
      id: o.id != null ? String(o.id) : undefined,
      symbol,
      key: o.key != null ? String(o.key) : undefined,
      alarmType: o.alarmType != null ? String(o.alarmType) : undefined,
      feedback,
      region: strOpt(o.region),
      lp: strOpt(o.lp),
      server: strOpt(o.server),
      brand: strOpt(o.brand),
      assetType: strOpt(o.assetType),
    }
  }

  if (kind !== 'alarm') return null
  return {
    kind: 'alarm',
    at,
    id: o.id != null ? String(o.id) : undefined,
    symbol,
    key: o.key != null ? String(o.key) : undefined,
    alarmType: normalizeAlarmType(o.alarmType),
    region: strOpt(o.region),
    lp: strOpt(o.lp),
    server: strOpt(o.server),
    serverUno: numOpt(o.serverUno),
    brand: strOpt(o.brand),
    assetType: strOpt(o.assetType),
    assetClass: strOpt(o.assetClass),
    spreadPct: numOpt(o.spreadPct),
    thresholdPct: numOpt(o.thresholdPct),
  }
}

function strOpt(v: unknown): string | undefined {
  const s = v != null ? String(v).trim() : ''
  return s || undefined
}

function numOpt(v: unknown): number | undefined {
  const n = Number(v)
  return Number.isFinite(n) ? n : undefined
}

export function normalizeAlarmType(v: unknown): PaHistoryAlarmType {
  const s = String(v || '').trim().toLowerCase()
  if (s === 'no_price' || s === 'stale_price' || s === 'stale_market' || s === 'no_market' || s === 'spread' || s === 'internal') {
    return s
  }
  if (s.includes('no_price') || (s.includes('无报价') && s.includes('我方'))) return 'no_price'
  if (s.includes('stale_market') || (s.includes('市场') && s.includes('未更新'))) return 'stale_market'
  if (s.includes('stale') || s.includes('未更新')) return 'stale_price'
  if (s.includes('no_market') || s.includes('市场无')) return 'no_market'
  if (s.includes('spread') || s.includes('价差')) return 'spread'
  if (s.includes('internal')) return 'internal'
  return 'other'
}

/** Derive region label from book type / class (mirror desk logsExport). */
export function regionFromAssetType(typeName?: string | null, assetClass?: string | null): string {
  const t = (typeName || '').trim()
  const lower = t.toLowerCase()
  const ac = (assetClass || '').trim().toLowerCase()
  if (/^us\b|245 us|247 product/i.test(t) || lower.includes('us stock')) return 'US'
  if (/hk\s*stock/i.test(t)) return 'HK'
  if (/eu\s*stock/i.test(t)) return 'EU'
  if (/uk\s*stock/i.test(t)) return 'UK'
  if (/au\s*stock/i.test(t)) return 'AU'
  if (/jp\s*stock/i.test(t)) return 'JP'
  if (/kr\s*stock/i.test(t)) return 'KR'
  if (/uae\s*stock/i.test(t)) return 'UAE'
  if (ac === 'forex' || lower === 'forex') return 'FX'
  if (ac === 'crypto' || lower.includes('crypto')) return 'Crypto'
  if (ac === 'commodity' || /gold|silver|metal|oil|commodity/i.test(t)) return 'Commodity'
  if (ac === 'index' || lower === 'index') return 'Index'
  if (ac === 'equity' || /stock/i.test(t)) return 'Equity'
  return t ? 'Other' : ''
}
