/**
 * Price-spread alarm evaluation + Lark card template (Yan Haixiang DM only).
 */
import type { Lang } from './types.js'
import { publicPath } from './runtimeConfig.js'

const DESK_URL = () => publicPath('/#/price-alarm')

export const DEFAULT_THRESHOLD_PCT = 5
export const PRICE_ALARM_TOP_N = 8
/**
 * Immediate desk push: list at most this many symbols **per alertReason**
 * (highest impact first). Remainder → open desk panel.
 */
export const IMMEDIATE_ALARM_PER_REASON = 5
/** @deprecated use IMMEDIATE_ALARM_PER_REASON — kept for older imports */
export const IMMEDIATE_ALARM_LIST_MAX = IMMEDIATE_ALARM_PER_REASON * 5

export type PaQuoteRow = {
  symbol: string
  bid: number
  ask: number
  priceTime: string
  priceTimeLabel: string
  serverUno?: number
  serverName?: string
}

export type PaBreach = {
  symbol: string
  bid: number
  ask: number
  internalSpreadPct: number
  assetHint: string
  priceTimeLabel: string
  serverUno?: number
  serverName?: string
  /** Effective spread used for alarm (vs source or internal) */
  spreadPct?: number
  thresholdPct?: number
  trigger?: 'internal' | 'vs_source' | 'both'
  detectedAtLabel?: string
}

export type PaEvalResult = {
  fetchedAt: number
  source: string
  maxPriceTime: string
  rowCount: number
  thresholdPct: number
  breaches: PaBreach[]
  stale: boolean
  /** Prior accepted maxPriceTime when stale */
  priorMaxPriceTime: string | null
}

export type ImmediateAlertReason =
  | 'no_price'
  | 'stale_price'
  | 'stale_market'
  | 'no_market'
  | 'spread'

const IMMEDIATE_REASON_ORDER: ImmediateAlertReason[] = [
  'no_price',
  'stale_price',
  'stale_market',
  'no_market',
  'spread',
]

/** Desk → Lark immediate push payload (one or more anomaly symbols). */
export type ImmediateBreach = {
  symbol: string
  serverUno?: number
  serverName?: string
  /** Mid-vs-market % (or internal width if no market) */
  spreadPct: number
  thresholdPct: number
  bid?: number
  ask?: number
  /** API mid = (bid+ask)/2 */
  apiMid?: number
  /** Market similar mid */
  marketMid?: number | null
  /** Peer source that supplied marketMid */
  marketSourceId?: string | null
  marketSourceName?: string | null
  /** Failover trail — every peer compared for this symbol */
  comparedSources?: Array<{
    sourceId: string
    name?: string
    mid?: number | null
    spreadPct?: number | null
    error?: string
  }>
  priceTime?: string
  priceTimeLabel?: string
  detectedAt: number
  trigger?: 'internal' | 'vs_source' | 'both'
  /** no_price / stale_price / stale_market / no_market / spread */
  alertReason?: ImmediateAlertReason
  note?: string
}

/** Larger = more impactful for Lark ranking within one reason. */
export function immediateBreachImpact(b: ImmediateBreach): number {
  const spread = Number.isFinite(b.spreadPct) ? Math.abs(b.spreadPct) : 0
  const over =
    Number.isFinite(b.thresholdPct) && b.thresholdPct > 0
      ? Math.max(0, spread - b.thresholdPct)
      : spread
  switch (b.alertReason) {
    case 'spread':
      return over * 1000 + spread
    case 'stale_price':
    case 'stale_market':
      // Prefer larger apparent mid gap when present.
      return spread * 100 + over
    case 'no_price':
    case 'no_market':
      return spread
    default:
      return spread
  }
}

/**
 * Keep full counts for the card header; list only the top N per reason.
 */
export function selectTopImmediateBreaches(
  breaches: ImmediateBreach[],
  perReason = IMMEDIATE_ALARM_PER_REASON,
): { listed: ImmediateBreach[]; omitted: number; total: number } {
  const n = Math.max(1, Math.floor(perReason))
  const buckets = new Map<ImmediateAlertReason, ImmediateBreach[]>()
  for (const b of breaches) {
    const reason = (b.alertReason || 'spread') as ImmediateAlertReason
    const list = buckets.get(reason)
    if (list) list.push(b)
    else buckets.set(reason, [b])
  }
  const listed: ImmediateBreach[] = []
  for (const reason of IMMEDIATE_REASON_ORDER) {
    const group = buckets.get(reason)
    if (!group?.length) continue
    group.sort((a, b) => {
      const d = immediateBreachImpact(b) - immediateBreachImpact(a)
      if (d !== 0) return d
      return String(a.symbol).localeCompare(String(b.symbol), undefined, {
        sensitivity: 'base',
        numeric: true,
      })
    })
    listed.push(...group.slice(0, n))
  }
  // Any unexpected reason keys — append after known order.
  for (const [reason, group] of buckets) {
    if ((IMMEDIATE_REASON_ORDER as string[]).includes(reason)) continue
    group.sort((a, b) => immediateBreachImpact(b) - immediateBreachImpact(a))
    listed.push(...group.slice(0, n))
  }
  const total = breaches.length
  return { listed, omitted: Math.max(0, total - listed.length), total }
}

/** Embedded sample (LAN mirror of Quote/getSummary) for dry / offline demos */
export const PA_SAMPLE_PAYLOAD = {
  header: ['sym', 'bid', 'ask', 'priceTime'],
  data: [
    ['ADAJPY', 20.449, 20.866, 20261208061800],
    ['ADAUSD', 0.1226, 0.1351, 20261208061736],
    ['ALGUSD', 0.1038, 0.1163, 20261208061759],
    ['ATMUSD', 0.958, 1.115, 20261208061758],
    ['AUDCAD', 0.93556, 0.93578, 20261208061800],
    ['AUDCAD+', 0.93563, 0.93571, 20261208061800],
    ['EURUSD', 1.08321, 1.08335, 20261208061800],
    ['XAUUSD', 2645.12, 2645.48, 20261208061755],
    ['BTCUSD', 97250.5, 97310.2, 20261208061800],
    ['ZZZUNK', 1.0, 1.02, 20261208061800],
  ],
}

/** Quote API priceTime wall clock is UTC+2 → SGT is +6h from the digits. */
const QUOTE_FEED_TZ_OFFSET_MS = 2 * 60 * 60 * 1000

function formatPriceTime(raw: number | string, _scanAt = Date.now()): string {
  const ms = priceTimeToMs(raw)
  if (ms != null) return formatSgt(ms)
  return String(raw)
}

function parsePriceTimeKey(raw: number | string): string {
  return String(raw).replace(/\D/g, '') || String(raw)
}

/** When quote priceTime lags scan by this much → label 价格未更新 (not spread breach). */
export const QUOTE_STALE_VS_SCAN_MS = 15 * 60 * 1000

function priceTimeToMs(
  raw: number | string | null | undefined,
  _scanAt = Date.now(),
): number | null {
  if (raw == null) return null
  const s = String(raw).replace(/\D/g, '')
  if (s.length < 14) return null
  const y = Number(s.slice(0, 4))
  const mo = Number(s.slice(4, 6))
  const d = Number(s.slice(6, 8))
  const h = Number(s.slice(8, 10))
  const mi = Number(s.slice(10, 12))
  const sec = Number(s.slice(12, 14))
  if (![y, mo, d, h, mi, sec].every((n) => Number.isFinite(n))) return null
  // Feed-local UTC+2 wall clock → UTC epoch
  return Date.UTC(y, mo - 1, d, h, mi, sec) - QUOTE_FEED_TZ_OFFSET_MS
}

export function isQuoteStaleVsScan(
  priceTime: number | string | null | undefined,
  scanAt = Date.now(),
  maxLagMs = QUOTE_STALE_VS_SCAN_MS,
): boolean {
  const pt = priceTimeToMs(priceTime, scanAt)
  if (pt == null) return false
  return scanAt - pt >= maxLagMs
}

/** Our-side priceTime missing / unparseable / lagging scan. */
export function isOurPriceNotUpdated(
  priceTime: number | string | null | undefined,
  scanAt = Date.now(),
  maxLagMs = QUOTE_STALE_VS_SCAN_MS,
): boolean {
  if (priceTime == null || String(priceTime).trim() === '') return true
  const digits = String(priceTime).replace(/\D/g, '')
  if (digits.length < 14) return true
  return isQuoteStaleVsScan(priceTime, scanAt, maxLagMs)
}

function hasOurPrice(b: { bid?: number; ask?: number; apiMid?: number }): boolean {
  if (b.apiMid != null && Number.isFinite(b.apiMid) && b.apiMid > 0) return true
  return (
    b.bid != null &&
    b.ask != null &&
    Number.isFinite(b.bid) &&
    Number.isFinite(b.ask) &&
    b.bid > 0 &&
    b.ask > 0
  )
}

/** Lark lark_md red highlight for error phrases. */
export function redErr(text: string): string {
  return `<font color='red'>${text}</font>`
}

export function parseQuotePayload(raw: unknown): PaQuoteRow[] {
  if (!raw || typeof raw !== 'object') throw new Error('Payload must be a JSON object')
  const obj = raw as { header?: unknown; data?: unknown; Header?: unknown; Data?: unknown }
  const headers = Array.isArray(obj.header ?? obj.Header)
    ? (obj.header ?? obj.Header)!.map((h: unknown) => String(h ?? '').trim())
    : []
  const data = obj.data ?? obj.Data
  if (!Array.isArray(data)) throw new Error('Missing data array')

  const lower = headers.map((h) => h.toLowerCase())
  const find = (...aliases: string[]) => {
    for (const a of aliases) {
      const i = lower.indexOf(a.toLowerCase())
      if (i >= 0) return i
    }
    return -1
  }
  let iSym = find('sym', 'symbol')
  let iBid = find('bid', 'bidprice', 'bid_price')
  let iAsk = find('ask', 'askprice', 'ask_price')
  let iPt = find('pricetime', 'price_time', 'time')
  const iUno = find('serveruno', 'server_uno', 'uno')
  const iName = find('servername', 'server_name', 'server')
  if (iSym < 0) iSym = 0
  if (iBid < 0) iBid = 1
  if (iAsk < 0) iAsk = 2
  if (iPt < 0) iPt = 3

  const rows: PaQuoteRow[] = []
  for (const item of data) {
    if (!Array.isArray(item) || item.length < 4) continue
    const symbol = String(item[iSym] ?? '').trim()
    if (!symbol) continue
    const bid = Number(item[iBid])
    const ask = Number(item[iAsk])
    if (!Number.isFinite(bid) || !Number.isFinite(ask)) continue
    const priceTime = item[iPt] as number | string
    const serverUno = iUno >= 0 ? Number(item[iUno]) : undefined
    const serverName = iName >= 0 ? String(item[iName] ?? '').trim() : undefined
    rows.push({
      symbol,
      bid,
      ask,
      priceTime: parsePriceTimeKey(priceTime),
      priceTimeLabel: formatPriceTime(priceTime),
      serverUno: Number.isFinite(serverUno) ? serverUno : undefined,
      serverName: serverName || undefined,
    })
  }
  return rows
}

export function maxPriceTimeKey(rows: PaQuoteRow[]): string {
  let max = ''
  for (const r of rows) if (r.priceTime > max) max = r.priceTime
  return max
}

export function internalSpreadPct(bid: number, ask: number): number {
  const mid = (bid + ask) / 2
  if (!(mid > 0)) return 0
  return ((ask - bid) / mid) * 100
}

/** Lightweight class hint for the card (no wild matching). */
export function assetHint(symbol: string): string {
  const s = symbol.trim().toUpperCase().replace(/(\.C|\.CASH|\.SPOT|\.PRO|\.RAW|\+|\#)$/i, '')
  const fiat = new Set([
    'USD', 'EUR', 'GBP', 'JPY', 'AUD', 'NZD', 'CAD', 'CHF', 'CNH', 'CNY', 'HKD', 'SGD',
  ])
  const crypto = new Set([
    'BTC', 'ETH', 'XRP', 'SOL', 'ADA', 'DOGE', 'DOT', 'AVAX', 'LINK', 'LTC', 'ALGO', 'ALG', 'ATM', 'BNB',
  ])
  if (s.length === 6 && fiat.has(s.slice(0, 3)) && fiat.has(s.slice(3, 6))) return 'FX'
  if (s.startsWith('XAU') || s.startsWith('XAG') || s.includes('WTI') || s.includes('BRENT')) {
    return 'CMDTY'
  }
  if (/US500|US100|US30|GER40|UK100|JP225|HK50/.test(s)) return 'IDX'
  for (const q of ['USDT', 'USD', 'JPY', 'EUR', 'BTC', 'ETH']) {
    if (s.endsWith(q) && s.length > q.length) {
      const left = s.slice(0, s.length - q.length)
      if (crypto.has(left)) return 'CRYPTO'
    }
  }
  return '—'
}

export function evaluateRows(
  rows: PaQuoteRow[],
  opts: {
    thresholdPct?: number
    priorMaxPriceTime?: string | null
    source?: string
  } = {},
): PaEvalResult {
  const thresholdPct = opts.thresholdPct ?? DEFAULT_THRESHOLD_PCT
  const maxPt = maxPriceTimeKey(rows)
  const prior = (opts.priorMaxPriceTime || '').trim() || null
  const stale = Boolean(prior && maxPt && maxPt === prior)
  const breaches: PaBreach[] = []
  if (!stale) {
    for (const r of rows) {
      const pct = internalSpreadPct(r.bid, r.ask)
      if (pct >= thresholdPct) {
        breaches.push({
          symbol: r.symbol,
          bid: r.bid,
          ask: r.ask,
          internalSpreadPct: pct,
          assetHint: assetHint(r.symbol),
          priceTimeLabel: r.priceTimeLabel,
          serverUno: r.serverUno,
          serverName: r.serverName,
        })
      }
    }
    breaches.sort((a, b) => b.internalSpreadPct - a.internalSpreadPct)
  }
  return {
    fetchedAt: Date.now(),
    source: opts.source || 'unknown',
    maxPriceTime: maxPt,
    rowCount: rows.length,
    thresholdPct,
    breaches,
    stale,
    priorMaxPriceTime: prior,
  }
}

function allowPrivateQuoteUrl(): boolean {
  const v = (
    process.env.PRICE_ALARM_ALLOW_PRIVATE_URL ||
    process.env.PRICE_ALARM_ALLOW_PRIVATE ||
    ''
  )
    .trim()
    .toLowerCase()
  return v === '1' || v === 'true' || v === 'yes'
}

function isSafePublicUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false
    if (allowPrivateQuoteUrl()) return true
    const host = u.hostname.toLowerCase()
    if (
      host === 'localhost' ||
      host === '127.0.0.1' ||
      host.startsWith('10.') ||
      host.startsWith('192.168.') ||
      /^172\.(1[6-9]|2\d|3[0-1])\./.test(host)
    ) {
      return false
    }
    return true
  } catch {
    return false
  }
}

/** Resolve quote URL from env (public only). */
export function resolveQuoteUrl(override?: string): string {
  return (
    (override || '').trim() ||
    (process.env.PRICE_ALARM_QUOTE_URL || '').trim() ||
    (process.env.LARK_PRICE_ALARM_QUOTE_URL || '').trim()
  )
}

export function resolveThresholdPct(override?: number): number {
  if (typeof override === 'number' && Number.isFinite(override) && override > 0) return override
  const env = Number(process.env.PRICE_ALARM_THRESHOLD_PCT || process.env.LARK_PRICE_ALARM_THRESHOLD || '')
  if (Number.isFinite(env) && env > 0) return env
  return DEFAULT_THRESHOLD_PCT
}

export async function fetchQuotePayload(url: string): Promise<unknown> {
  if (!url) throw new Error('PRICE_ALARM_QUOTE_URL empty')
  if (!isSafePublicUrl(url)) {
    throw new Error(
      'Quote URL blocked (private/LAN). Set PRICE_ALARM_ALLOW_PRIVATE_URL=1 on EKS/LAN, use a public HTTPS mirror, or POST rows from the desk.',
    )
  }
  const r = await fetch(url, {
    headers: {
      Accept: 'application/json',
      'User-Agent': 'CFD-Desk-PriceAlarm-Lark/1.0',
    },
    signal: AbortSignal.timeout(18_000),
  })
  if (!r.ok) throw new Error(`Quote upstream HTTP ${r.status}`)
  return r.json()
}

export function dedupeKey(evalResult: PaEvalResult): string {
  if (evalResult.stale) return `stale:${evalResult.maxPriceTime}`
  const syms = evalResult.breaches
    .slice(0, 20)
    .map((b) => b.symbol)
    .join(',')
  return `spread:${evalResult.maxPriceTime}:${evalResult.thresholdPct}:${syms}`
}

function fmtPct(n: number): string {
  return `${n.toFixed(2)}%`
}

function fmtPx(n: number): string {
  if (Math.abs(n) >= 100) return n.toFixed(2)
  if (Math.abs(n) >= 1) return n.toFixed(4)
  return n.toFixed(6)
}

/**
 * Optimized interactive card — scannable for Yan DM.
 * template: red when breaches/stale, otherwise blue.
 */
export function buildPriceAlarmCard(
  evalResult: PaEvalResult,
  _lang: Lang = 'zh-Hans',
): Record<string, unknown> {
  // Price-alarm Lark cards are always Chinese (lang hint ignored).
  void _lang
  const n = evalResult.breaches.length
  const template = evalResult.stale || n > 0 ? 'orange' : 'blue'

  const title = evalResult.stale
    ? `价差告警 · priceTime 未更新`
    : n > 0
      ? `价差告警 · ${n} 个超阈`
      : `价差巡检 · 无超阈`

  const headLine = evalResult.stale
    ? [
        '⚠️ **本次数据未采纳** — `priceTime` 相对上次推送没有变化。',
        `上次 / 本次 max：\`${evalResult.priorMaxPriceTime || '—'}\` / \`${evalResult.maxPriceTime || '—'}\``,
        '',
        '请确认 Quote API 是否仍在更新；桌面可点「拉取」强制重试。',
      ].join('\n')
    : n > 0
      ? [
          `🔴 **我方买卖宽度 ≥ ${fmtPct(evalResult.thresholdPct)}**（可编辑阈值）`,
          `扫描 **${evalResult.rowCount}** 个商品 · max priceTime \`${evalResult.maxPriceTime || '—'}\``,
          `来源：${evalResult.source}`,
        ].join('\n')
      : [
          `✅ 本轮 **${evalResult.rowCount}** 个商品均未超过 ${fmtPct(evalResult.thresholdPct)}`,
          `max priceTime \`${evalResult.maxPriceTime || '—'}\` · ${evalResult.source}`,
        ].join('\n')

  const top = evalResult.breaches.slice(0, PRICE_ALARM_TOP_N)
  const more = Math.max(0, n - top.length)
  const listMd =
    top.length === 0
      ? ''
      : [
          '**超阈明细（按价差降序）**',
          '',
          ...top.map((b, i) => {
            const srv =
              b.serverUno != null
                ? `${b.serverUno}${b.serverName ? ' ' + b.serverName : ''}`
                : '—'
            const spread = b.spreadPct ?? b.internalSpreadPct
            const thr = b.thresholdPct ?? evalResult.thresholdPct
            const ts = b.detectedAtLabel || b.priceTimeLabel
            return [
              `${i + 1}. **${b.symbol}** · ${srv}${b.assetHint && b.assetHint !== '—' ? ` · ${b.assetHint}` : ''}`,
              `   价差 **${fmtPct(spread)}** · 阈值 **${fmtPct(thr)}** · 时间 \`${ts}\``,
              `   \`${fmtPx(b.bid)}\` / \`${fmtPx(b.ask)}\`${b.priceTimeLabel ? ` · priceTime ${b.priceTimeLabel}` : ''}`,
            ].join('\n')
          }),
          more > 0 ? `\n_…另有 ${more} 个_` : '',
        ].join('\n')

  const footer = `_仅推送给 **@Yan Haixiang** 私聊 · 不进群 · [打开桌面价差告警](${DESK_URL()})_`

  const elements: Record<string, unknown>[] = [
    { tag: 'div', text: { tag: 'lark_md', content: headLine } },
  ]
  if (listMd) {
    elements.push({ tag: 'hr' })
    elements.push({ tag: 'div', text: { tag: 'lark_md', content: listMd } })
  }
  elements.push({ tag: 'hr' })
  elements.push({
    tag: 'action',
    actions: [
      {
        tag: 'button',
        text: {
          tag: 'plain_text',
          content: '打开价差告警',
        },
        type: 'primary',
        multi_url: {
          url: DESK_URL(),
          pc_url: DESK_URL(),
          android_url: DESK_URL(),
          ios_url: DESK_URL(),
        },
      },
    ],
  })
  elements.push({ tag: 'div', text: { tag: 'lark_md', content: footer } })

  return {
    config: { wide_screen_mode: true },
    header: {
      template,
      title: { tag: 'plain_text', content: title.slice(0, 50) },
    },
    elements,
  }
}

/** Whether this evaluation should trigger a push (breaches or stale). */
export function shouldPush(evalResult: PaEvalResult): boolean {
  return evalResult.stale || evalResult.breaches.length > 0
}

/** `YYYY-MM-DD HH:mm:ss SGT` — same stamp shape as desk 我方/市场 price time columns. */
function formatSgt(ms: number): string {
  try {
    const parts = new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Singapore',
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      second: '2-digit',
      hour12: false,
    }).formatToParts(new Date(ms))
    const get = (t: string) => parts.find((p) => p.type === t)?.value || ''
    return `${get('year')}-${get('month')}-${get('day')} ${get('hour')}:${get('minute')}:${get('second')} SGT`
  } catch {
    return new Date(ms).toISOString()
  }
}

function reasonRank(r: ImmediateAlertReason | undefined): number {
  if (r === 'no_price') return 0
  if (r === 'stale_price') return 1
  if (r === 'stale_market') return 2
  if (r === 'no_market') return 3
  return 4
}

export function normalizeImmediateBreaches(raw: unknown): ImmediateBreach[] {
  if (!Array.isArray(raw)) return []
  const out: ImmediateBreach[] = []
  for (const item of raw) {
    if (!item || typeof item !== 'object') continue
    const o = item as Record<string, unknown>
    const symbol = String(o.symbol || '').trim()
    const spreadPct = Number(o.spreadPct)
    const thresholdPct = Number(o.thresholdPct)
    if (!symbol || !Number.isFinite(spreadPct) || !Number.isFinite(thresholdPct)) continue
    const marketMidNum = Number(o.marketMid)
    const hasMarket = Number.isFinite(marketMidNum) && marketMidNum > 0
    const marketMid = hasMarket ? marketMidNum : null
    const trigger =
      o.trigger === 'internal' || o.trigger === 'vs_source' || o.trigger === 'both'
        ? o.trigger
        : hasMarket
          ? 'vs_source'
          : 'internal'
    const detectedAt = Number(o.detectedAt)
    const bid = Number.isFinite(Number(o.bid)) ? Number(o.bid) : undefined
    const ask = Number.isFinite(Number(o.ask)) ? Number(o.ask) : undefined
    const apiMidRaw = Number(o.apiMid)
    const apiMid = Number.isFinite(apiMidRaw)
      ? apiMidRaw
      : bid != null && ask != null
        ? (bid + ask) / 2
        : undefined
    const marketSourceId =
      o.marketSourceId != null && String(o.marketSourceId).trim()
        ? String(o.marketSourceId).trim()
        : null
    const marketSourceName =
      o.marketSourceName != null && String(o.marketSourceName).trim()
        ? String(o.marketSourceName).trim()
        : null
    const comparedSources = Array.isArray(o.comparedSources)
      ? o.comparedSources
          .map((raw) => {
            if (!raw || typeof raw !== 'object') return null
            const c = raw as Record<string, unknown>
            const sourceId = String(c.sourceId || '').trim()
            if (!sourceId) return null
            const midN = Number(c.mid)
            const spN = Number(c.spreadPct)
            return {
              sourceId,
              name: c.name != null && String(c.name).trim() ? String(c.name).trim() : undefined,
              mid: Number.isFinite(midN) && midN > 0 ? midN : null,
              spreadPct: Number.isFinite(spN) ? spN : null,
              error: c.error != null && String(c.error).trim() ? String(c.error).trim() : undefined,
            }
          })
          .filter((x): x is NonNullable<typeof x> => Boolean(x))
      : undefined
    const detected = Number.isFinite(detectedAt) ? detectedAt : Date.now()
    const priceTime = o.priceTime != null ? String(o.priceTime) : undefined
    const priceTimeLabel = o.priceTimeLabel != null ? String(o.priceTimeLabel) : undefined
    const note = o.note != null && String(o.note).trim() ? String(o.note).trim() : undefined
    const explicit =
      o.alertReason === 'no_price' ||
      o.alertReason === 'stale_price' ||
      o.alertReason === 'stale_market' ||
      o.alertReason === 'spread' ||
      o.alertReason === 'no_market'
        ? (o.alertReason as ImmediateAlertReason)
        : null
    let alertReason: ImmediateAlertReason | null = explicit
    // Desk note can disambiguate market vs our stale when alertReason was omitted.
    if (!alertReason && note === 'market_priceTime_lag') alertReason = 'stale_market'
    if (!alertReason) {
      if (!hasOurPrice({ bid, ask, apiMid })) alertReason = 'no_price'
      else if (isOurPriceNotUpdated(priceTime || priceTimeLabel, detected)) alertReason = 'stale_price'
      else if (!hasMarket) alertReason = 'no_market'
      else if (spreadPct >= thresholdPct) alertReason = 'spread'
      else alertReason = null
    }
    if (!alertReason) continue
    // Spread reason still requires over-threshold; other reasons always keep.
    if (alertReason === 'spread' && !(spreadPct >= thresholdPct)) continue
    out.push({
      symbol,
      serverUno: Number.isFinite(Number(o.serverUno)) ? Number(o.serverUno) : undefined,
      serverName: o.serverName != null ? String(o.serverName) : undefined,
      spreadPct,
      thresholdPct,
      bid,
      ask,
      apiMid,
      marketMid,
      marketSourceId,
      marketSourceName,
      ...(comparedSources?.length ? { comparedSources } : {}),
      priceTime,
      priceTimeLabel,
      detectedAt: detected,
      trigger:
        alertReason === 'no_market' || alertReason === 'no_price'
          ? 'internal'
          : trigger === 'both'
            ? 'vs_source'
            : trigger,
      alertReason,
      note,
    })
  }
  out.sort((a, b) => {
    const ra = reasonRank(a.alertReason)
    const rb = reasonRank(b.alertReason)
    if (ra !== rb) return ra - rb
    return b.spreadPct - a.spreadPct
  })
  return out
}

export function immediateDedupeKey(breaches: ImmediateBreach[]): string {
  return (
    'imm:' +
    breaches
      .slice(0, 30)
      .map(
        (b) =>
          `${b.serverUno ?? ''}::${b.symbol}:${b.trigger || 'x'}:${b.spreadPct.toFixed(2)}:${b.thresholdPct.toFixed(2)}`,
      )
      .join('|')
  )
}

/** Format failover trail for Lark: every peer compared for one symbol. */
export function formatComparedSourcesLine(
  compared:
    | Array<{
        sourceId: string
        name?: string
        mid?: number | null
        spreadPct?: number | null
        error?: string
      }>
    | null
    | undefined,
  fallbackLabel?: string | null,
): string {
  if (!compared?.length) {
    return fallbackLabel?.trim() ? `报价源 ${fallbackLabel.trim()}` : '报价源 —'
  }
  const parts = compared.map((c) => {
    const label = (c.name || c.sourceId || '—').trim() || '—'
    if (c.mid != null && Number.isFinite(c.mid) && c.mid > 0) {
      if (c.spreadPct != null && Number.isFinite(c.spreadPct)) {
        return `${label} ${fmtPct(c.spreadPct)}`
      }
      return `${label} mid ${fmtPx(c.mid)}`
    }
    const err = (c.error || '').trim()
    if (err) {
      const short = err.length > 24 ? `${err.slice(0, 24)}…` : err
      return `${label} 无价（${short}）`
    }
    return `${label} 无价`
  })
  return `比对源 ${parts.join(' → ')}`
}

/** Map desk/engine note codes to Chinese for Lark cards. */
export function localizePaNote(note: string | null | undefined, zh: boolean): string {
  const raw = (note || '').trim()
  if (!raw) return ''
  if (!zh) return raw
  const map: Record<string, string> = {
    no_source: '没有匹配报价源',
    no_market: '市场无报价',
    no_price: '我方无报价',
    stale_priceTime_vs_scan: '我方价格时间相对扫描滞后',
    market_priceTime_lag: '市场价格时间相对我方滞后',
    mid_vs_market: '中间价相对市场超阈',
    scan_internal_width: '我方买卖宽度超阈',
    market_closed: '报价源休市',
    'no-binance-mapping': '无 Binance 映射',
    'no-okx-mapping': '无 OKX 映射',
    'not-fx-pair': '非外汇货币对',
    'catalog-only': '仅目录、无实时接口',
  }
  if (map[raw]) return map[raw]
  // Fetch / HTTP style English errors stay as-is but prefix for clarity
  if (/^[a-z0-9_.: -]+$/i.test(raw) && /[a-z]/i.test(raw) && !/[\u4e00-\u9fff]/.test(raw)) {
    return `详情：${raw}`
  }
  return raw
}

/** Card for desk-triggered immediate anomaly push to Yan. */
export function buildImmediateBreachCard(
  breaches: ImmediateBreach[],
  _lang: Lang = 'zh-Hans',
): Record<string, unknown> {
  // Price-alarm Lark pushes are always Chinese (lang hint ignored).
  void _lang
  const n = breaches.length
  const noPriceN = breaches.filter((b) => b.alertReason === 'no_price').length
  const noMarketN = breaches.filter((b) => b.alertReason === 'no_market').length
  const staleOurN = breaches.filter((b) => b.alertReason === 'stale_price').length
  const staleMktN = breaches.filter((b) => b.alertReason === 'stale_market').length
  const spreadN = breaches.filter((b) => b.alertReason === 'spread').length
  const partsZh: string[] = []
  if (noPriceN) partsZh.push(`我方无报价 ${noPriceN}`)
  if (staleOurN) partsZh.push(`我方价格未更新 ${staleOurN}`)
  if (staleMktN) partsZh.push(`市场价格未更新 ${staleMktN}`)
  if (noMarketN) partsZh.push(`市场无报价 ${noMarketN}`)
  if (spreadN) partsZh.push(`价差超阈 ${spreadN}`)
  // Avoid "价格未更新 24 · 24" — parts already carry counts; append total only when mixed.
  const title = partsZh.length
    ? partsZh.length === 1
      ? partsZh[0]!
      : `${partsZh.join(' / ')} · ${n}`
    : `异常告警 ${n}`
  const { listed: top, omitted: more } = selectTopImmediateBreaches(
    breaches,
    IMMEDIATE_ALARM_PER_REASON,
  )
  const head =
    more > 0
      ? `🔔 **共 ${n} 个异常商品** — 每类仅列影响最大的 **${IMMEDIATE_ALARM_PER_REASON}** 个，其余请回面板查看 · 仅 @Yan Haixiang`
      : `🔔 **共 ${n} 个异常商品**（我方无报价 / 市场无报价 / 我方价格未更新 / 市场价格未更新 / 价差超阈）· 仅 @Yan Haixiang`

  const itemBlocks = top.map((b, i) => {
    const srv =
      b.serverUno != null ? `${b.serverUno}${b.serverName ? ' ' + b.serverName : ''}` : '—'
    const ts = formatSgt(b.detectedAt)
    // Same SGT locale stamp as 扫描时间 (never leave raw YYYYMMDDHHMMSS).
    const ptRaw = b.priceTime || b.priceTimeLabel || ''
    const pt = ptRaw ? formatPriceTime(ptRaw, b.detectedAt) : '—'
    const srcLabel = b.marketSourceName || b.marketSourceId || '—'
    const reason = b.alertReason || 'spread'
    const comparedLine = formatComparedSourcesLine(
      b.comparedSources,
      reason === 'no_market' || reason === 'no_price' ? null : srcLabel,
    )
    const ourMidOk =
      b.apiMid != null
        ? Number.isFinite(b.apiMid) && b.apiMid > 0
        : b.bid != null &&
          b.ask != null &&
          Number.isFinite(b.bid) &&
          Number.isFinite(b.ask) &&
          b.bid > 0 &&
          b.ask > 0
    const apiMid = ourMidOk
      ? b.apiMid != null
        ? b.apiMid
        : (b.bid! + b.ask!) / 2
      : null
    const mkt = b.marketMid
    const bidAsk =
      b.bid != null && b.ask != null ? ` · bid/ask \`${fmtPx(b.bid)}\` / \`${fmtPx(b.ask)}\`` : ''
    const noteZh = localizePaNote(b.note, true)
    let lead: string
    const apparent =
      Number.isFinite(b.spreadPct) && b.spreadPct > 0
        ? ` · 表观价差 \`${fmtPct(b.spreadPct)}\``
        : ''
    if (reason === 'no_price') {
      lead = `${redErr('我方无报价')}${noteZh ? `（${noteZh}）` : ''}`
    } else if (reason === 'no_market') {
      lead = `${redErr('市场无报价')}${noteZh ? `（${noteZh}）` : ''}`
    } else if (reason === 'stale_price') {
      lead = `${redErr('我方价格未更新')}${apparent}`
    } else if (reason === 'stale_market') {
      lead = `${redErr('市场价格未更新')}${apparent}`
    } else {
      lead = `${redErr(`价差 ${fmtPct(b.spreadPct)}`)}`
    }
    const mktPart =
      reason === 'no_market' || reason === 'no_price'
        ? `市场中间价 \`—\``
        : `市场中间价 \`${mkt != null ? fmtPx(mkt) : '—'}\`（${srcLabel}）`
    const ourMidPart = `我方中间价 \`${apiMid != null ? fmtPx(apiMid) : '—'}\``
    return [
      `${i + 1}. **${b.symbol}** · ${srv} · ${lead} · ${ourMidPart} · ${mktPart}${bidAsk}`,
      `   _${comparedLine} · 阈值 ${fmtPct(b.thresholdPct)} · 最后一次价格更新 ${pt} · 扫描时间 ${ts}_`,
    ].join('\n')
  })
  // Blank line between each alert item for readability in Lark.
  const listMd = [
    more > 0
      ? `**告警明细（每类 Top ${IMMEDIATE_ALARM_PER_REASON}）**`
      : '**告警明细**',
    '',
    itemBlocks.join('\n\n'),
    more > 0
      ? `\n_…另有 ${more} 个未列出 — 请打开价差告警面板查看全部_`
      : '',
  ]
    .filter((s) => s !== '')
    .join('\n')

  const footer = `_仅推送给 **@Yan Haixiang** 私聊 · 不进群 · [打开价差告警面板](${DESK_URL()})_`

  return {
    config: { wide_screen_mode: true },
    header: {
      template: 'orange',
      title: { tag: 'plain_text', content: title.slice(0, 50) },
    },
    elements: [
      { tag: 'div', text: { tag: 'lark_md', content: head } },
      { tag: 'hr' },
      { tag: 'div', text: { tag: 'lark_md', content: listMd } },
      { tag: 'hr' },
      {
        tag: 'action',
        actions: [
          {
            tag: 'button',
            text: {
              tag: 'plain_text',
              content: '打开价差告警面板',
            },
            type: 'primary',
            multi_url: {
              url: DESK_URL(),
              pc_url: DESK_URL(),
              android_url: DESK_URL(),
              ios_url: DESK_URL(),
            },
          },
        ],
      },
      { tag: 'div', text: { tag: 'lark_md', content: footer } },
    ],
  }
}
