import { loadSettings } from '../../copilot/storage'
import { isQuoteStaleVsScan } from './parseQuoteApi'

export const PA_LARK_URL = 'https://quote-ai-troubleshooting-bot.vercel.app/api/lark/price-alarm-alert'

const DEDUPE_KEY = 'cfd-desk-price-alarm-lark-dedupe-v1'
/** Don't re-DM the same symbol+trigger within this window unless spread moved. */
const COOLDOWN_MS = 10 * 60 * 1000
const SPREAD_DELTA_PCT = 1

export type ImmediateAlertReason = 'spread' | 'stale_price'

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
  priceTime: string
  priceTimeLabel?: string
  detectedAt: number
  trigger: 'internal' | 'vs_source' | 'both'
  /** spread = real mid deviation; stale_price = priceTime too far behind scan */
  alertReason?: ImmediateAlertReason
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
  return `${b.key}|${b.trigger}|${reason}`
}

function hasLivePeerMid(b: ImmediateDeskBreach): boolean {
  return b.marketMid != null && Number.isFinite(b.marketMid) && b.marketMid > 0
}

export function resolveAlertReason(
  b: Pick<ImmediateDeskBreach, 'priceTime' | 'priceTimeLabel' | 'detectedAt' | 'alertReason'>,
): ImmediateAlertReason {
  if (b.alertReason === 'stale_price' || b.alertReason === 'spread') return b.alertReason
  return isQuoteStaleVsScan(b.priceTime || b.priceTimeLabel, b.detectedAt)
    ? 'stale_price'
    : 'spread'
}

/** Keep breaches that have a live peer mid, are over threshold, and are new / moved. */
export function filterBreachesForLark(
  breaches: ImmediateDeskBreach[],
  now = Date.now(),
): ImmediateDeskBreach[] {
  const map = loadDedupe()
  const out: ImmediateDeskBreach[] = []
  for (const b of breaches) {
    // Never DM Yan when 友商/market mid is missing — those are desk-only reviews.
    if (!hasLivePeerMid(b)) continue
    if (b.trigger === 'internal') continue
    if (!(b.spreadPct >= b.thresholdPct)) continue
    const withReason: ImmediateDeskBreach = {
      ...b,
      alertReason: resolveAlertReason(b),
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
  lang: 'en' | 'zh-Hans' | 'zh-Hant'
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
    lang: opts.lang,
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
      priceTime: b.priceTime,
      priceTimeLabel: b.priceTimeLabel,
      detectedAt: b.detectedAt,
      trigger: b.trigger,
      alertReason: b.alertReason ?? resolveAlertReason(b),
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
