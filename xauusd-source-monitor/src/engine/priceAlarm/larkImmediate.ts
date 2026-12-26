import { loadSettings } from '../../copilot/storage'
import { isOurPriceNotUpdated } from './parseQuoteApi'

export const PA_LARK_URL = 'https://quote-ai-troubleshooting-bot.vercel.app/api/lark/price-alarm-alert'

const DEDUPE_KEY = 'cfd-desk-price-alarm-lark-dedupe-v1'
/** Don't re-DM the same symbol+reason within this window unless spread moved. */
const COOLDOWN_MS = 10 * 60 * 1000
const SPREAD_DELTA_PCT = 1

export type ImmediateAlertReason =
  | 'no_price'
  | 'stale_price'
  | 'stale_market'
  | 'no_market'
  | 'spread'

export type ImmediateDeskBreach = {
  key: string
  symbol: string
  serverUno?: number
  serverName?: string
  /** |apiMid − marketMid| / marketMid × 100 (or internal width if no market) */
  spreadPct: number
  thresholdPct: number
  bid: number
  ask: number
  /** API mid = (bid+ask)/2 */
  apiMid?: number
  /** Similar market mid used for compare */
  marketMid?: number | null
  /** Peer source that supplied marketMid */
  marketSourceId?: string | null
  marketSourceName?: string | null
  /** Every peer walked for this symbol (failover trail for the card). */
  comparedSources?: Array<{
    sourceId: string
    name?: string
    mid?: number | null
    spreadPct?: number | null
    error?: string
  }>
  priceTime: string
  priceTimeLabel?: string
  detectedAt: number
  trigger: 'internal' | 'vs_source' | 'both'
  /** spread / stale_price (我方) / stale_market (市场) / no_price / no_market */
  alertReason?: ImmediateAlertReason
  /** Optional detail (fetch error, no_source, …) */
  note?: string
}

type DedupeMap = Record<string, { at: number; spread: number }>

function loadDedupe(): DedupeMap {
  try {
    const raw = localStorage.getItem(DEDUPE_KEY)
    if (!raw) return {}
    return JSON.parse(raw) as DedupeMap
  } catch {
    return {}
  }
}

function saveDedupe(map: DedupeMap): void {
  try {
    const entries = Object.entries(map)
      .sort((a, b) => b[1].at - a[1].at)
      .slice(0, 400)
    localStorage.setItem(DEDUPE_KEY, JSON.stringify(Object.fromEntries(entries)))
  } catch {
    /* quota */
  }
}

function dedupeId(b: ImmediateDeskBreach): string {
  const reason = b.alertReason || 'spread'
  return `${b.key}|${reason}`
}

function hasLivePeerMid(b: Pick<ImmediateDeskBreach, 'marketMid'>): boolean {
  return b.marketMid != null && Number.isFinite(b.marketMid) && b.marketMid > 0
}

function hasOurPrice(b: Pick<ImmediateDeskBreach, 'bid' | 'ask' | 'apiMid'>): boolean {
  if (b.apiMid != null && Number.isFinite(b.apiMid) && b.apiMid > 0) return true
  return Number.isFinite(b.bid) && Number.isFinite(b.ask) && b.bid > 0 && b.ask > 0
}

/**
 * Classify desk anomaly for Lark (priority):
 * 1) our Quote API missing bid/ask → no_price (我方无报价)
 * 2) our priceTime missing / lagging scan → stale_price (我方价格未更新)
 * 3) no usable market mid → no_market (市场无报价)
 * 4) mid spread ≥ threshold → spread
 * Explicit `stale_market` (市场价格未更新) is honored when the desk sets it.
 */
export function resolveAlertReason(
  b: Pick<
    ImmediateDeskBreach,
    | 'priceTime'
    | 'priceTimeLabel'
    | 'detectedAt'
    | 'alertReason'
    | 'marketMid'
    | 'spreadPct'
    | 'thresholdPct'
    | 'bid'
    | 'ask'
    | 'apiMid'
  >,
): ImmediateAlertReason | null {
  if (
    b.alertReason === 'no_price' ||
    b.alertReason === 'stale_price' ||
    b.alertReason === 'stale_market' ||
    b.alertReason === 'spread' ||
    b.alertReason === 'no_market'
  ) {
    return b.alertReason
  }
  if (!hasOurPrice(b)) return 'no_price'
  if (isOurPriceNotUpdated(b.priceTime || b.priceTimeLabel, b.detectedAt)) return 'stale_price'
  if (!hasLivePeerMid(b)) return 'no_market'
  if (Number.isFinite(b.spreadPct) && Number.isFinite(b.thresholdPct) && b.spreadPct >= b.thresholdPct) {
    return 'spread'
  }
  return null
}

/** Keep every anomaly type (spread / stale / no market), with cooldown dedupe. */
export function filterBreachesForLark(
  breaches: ImmediateDeskBreach[],
  now = Date.now(),
): ImmediateDeskBreach[] {
  const map = loadDedupe()
  const out: ImmediateDeskBreach[] = []
  for (const b of breaches) {
    const reason = resolveAlertReason(b)
    if (!reason) continue
    const withReason: ImmediateDeskBreach = {
      ...b,
      alertReason: reason,
      trigger:
        reason === 'no_market' || reason === 'no_price'
          ? 'internal'
          : b.trigger === 'internal'
            ? 'vs_source'
            : b.trigger,
    }
    const id = dedupeId(withReason)
    const prev = map[id]
    if (
      prev &&
      now - prev.at < COOLDOWN_MS &&
      Math.abs(prev.spread - withReason.spreadPct) < SPREAD_DELTA_PCT
    ) {
      continue
    }
    out.push(withReason)
  }
  return out
}

export function markBreachesPushed(breaches: ImmediateDeskBreach[], now = Date.now()): void {
  const map = loadDedupe()
  for (const b of breaches) {
    map[dedupeId(b)] = { at: now, spread: b.spreadPct }
  }
  saveDedupe(map)
}

export async function pushImmediateBreachesToYan(opts: {
  breaches: ImmediateDeskBreach[]
  /** Ignored — price-alarm Lark cards are always zh-Hans. */
  lang?: 'en' | 'zh-Hans' | 'zh-Hant'
  dry?: boolean
}): Promise<{
  ok: boolean
  skipped?: boolean
  reason?: string
  sent?: boolean
  breachCount?: number
  error?: string
  raw?: unknown
}> {
  const filtered = filterBreachesForLark(opts.breaches)
  if (!filtered.length) {
    return { ok: true, skipped: true, reason: 'deduped_or_empty', breachCount: 0 }
  }

  const settings = loadSettings()
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (settings.deskToken?.trim()) headers['X-Desk-Token'] = settings.deskToken.trim()

  const body = {
    immediate: true,
    dry: opts.dry === true,
    force: false,
    lang: 'zh-Hans' as const,
    breaches: filtered.map((b) => ({
      symbol: b.symbol,
      serverUno: b.serverUno,
      serverName: b.serverName,
      spreadPct: b.spreadPct,
      thresholdPct: b.thresholdPct,
      bid: b.bid,
      ask: b.ask,
      apiMid: b.apiMid ?? (b.bid + b.ask) / 2,
      marketMid: b.marketMid ?? null,
      marketSourceId: b.marketSourceId ?? null,
      marketSourceName: b.marketSourceName ?? null,
      comparedSources: b.comparedSources?.length ? b.comparedSources : undefined,
      priceTime: b.priceTime,
      priceTimeLabel: b.priceTimeLabel,
      detectedAt: b.detectedAt,
      trigger: b.trigger,
      alertReason: b.alertReason ?? resolveAlertReason(b),
      note: b.note,
    })),
  }

  const r = await fetch(PA_LARK_URL, {
    method: 'POST',
    headers,
    body: JSON.stringify(body),
  })
  const j = (await r.json().catch(() => ({}))) as Record<string, unknown>
  if (!r.ok) {
    return {
      ok: false,
      error: String(j.error || `HTTP ${r.status}`),
      raw: j,
      breachCount: filtered.length,
    }
  }
  if (j.sent === true || j.ok === true) {
    if (!opts.dry && j.skipped !== true) markBreachesPushed(filtered)
  }
  return {
    ok: Boolean(j.ok),
    skipped: Boolean(j.skipped),
    reason: j.reason != null ? String(j.reason) : undefined,
    sent: Boolean(j.sent),
    breachCount: Number(j.breachCount ?? filtered.length),
    raw: j,
  }
}
