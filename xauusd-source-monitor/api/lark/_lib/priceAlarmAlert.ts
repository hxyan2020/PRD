/**
 * Price-spread alarm evaluation + Lark card template (Yan Haixiang DM only).
 */
import type { Lang } from './types.js'

const DESK_URL = 'https://quote-ai-troubleshooting-bot.vercel.app/#/price-alarm'

export const DEFAULT_THRESHOLD_PCT = 5
export const PRICE_ALARM_TOP_N = 8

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

export type ImmediateAlertReason = 'spread' | 'stale_price'

/** Desk → Lark immediate push payload (one or more over-threshold symbols). */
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
  priceTime?: string
  priceTimeLabel?: string
  detectedAt: number
  trigger?: 'internal' | 'vs_source' | 'both'
  /** spread = real mid deviation; stale_price = priceTime too far behind scan */
  alertReason?: ImmediateAlertReason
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

function formatPriceTime(raw: number | string): string {
  const s = String(raw).replace(/\D/g, '')
  if (s.length < 14) return String(raw)
  return `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6, 8)} ${s.slice(8, 10)}:${s.slice(10, 12)}:${s.slice(12, 14)}`
}

function parsePriceTimeKey(raw: number | string): string {
  return String(raw).replace(/\D/g, '') || String(raw)
}

/** When quote priceTime lags scan by this much → label 价格未更新 (not spread breach). */
export const QUOTE_STALE_VS_SCAN_MS = 15 * 60 * 1000

function priceTimeToMs(raw: number | string | null | undefined, scanAt = Date.now()): number | null {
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
  const asUtc = Date.UTC(y, mo - 1, d, h, mi, sec)
  if (asUtc - scanAt > 2 * 60 * 60 * 1000) return asUtc - 8 * 60 * 60 * 1000
  return asUtc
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

function isSafePublicUrl(raw: string): boolean {
  try {
    const u = new URL(raw)
    if (u.protocol !== 'https:' && u.protocol !== 'http:') return false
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
      'Quote URL blocked (private/LAN). Set a public HTTPS mirror as PRICE_ALARM_QUOTE_URL, or POST rows from the desk.',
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
export function buildPriceAlarmCard(evalResult: PaEvalResult, lang: Lang = 'zh-Hans'): Record<string, unknown> {
  const hans = lang === 'zh-Hans'
  const hant = lang === 'zh-Hant'
  const zh = hans || hant

  const n = evalResult.breaches.length
  const template = evalResult.stale || n > 0 ? 'orange' : 'blue'

  const title = evalResult.stale
    ? zh
      ? `价差告警 · priceTime 未更新`
      : `Price alarm · stale priceTime`
    : n > 0
      ? zh
        ? `价差告警 · ${n} 个超阈`
        : `Price alarm · ${n} over threshold`
      : zh
        ? `价差巡检 · 无超阈`
        : `Price check · clear`

  const headLine = evalResult.stale
    ? zh
      ? [
          '⚠️ **本次数据未采纳** — `priceTime` 相对上次推送没有变化。',
          `上次 / 本次 max：\`${evalResult.priorMaxPriceTime || '—'}\` / \`${evalResult.maxPriceTime || '—'}\``,
          '',
          '请确认 Quote API 是否仍在更新；桌面可点「拉取」强制重试。',
        ].join('\n')
      : [
          '⚠️ **Snapshot not adopted** — `priceTime` unchanged vs last push.',
          `Prior / now max: \`${evalResult.priorMaxPriceTime || '—'}\` / \`${evalResult.maxPriceTime || '—'}\``,
          '',
          'Confirm the Quote API is still updating; use desk Pull (force) if needed.',
        ].join('\n')
    : n > 0
      ? zh
        ? [
            `🔴 **API 买卖价差 ≥ ${fmtPct(evalResult.thresholdPct)}**（可编辑阈值）`,
            `扫描 **${evalResult.rowCount}** 个商品 · max priceTime \`${evalResult.maxPriceTime || '—'}\``,
            `来源：${evalResult.source}`,
          ].join('\n')
        : [
            `🔴 **API bid/ask spread ≥ ${fmtPct(evalResult.thresholdPct)}**`,
            `Scanned **${evalResult.rowCount}** symbols · max priceTime \`${evalResult.maxPriceTime || '—'}\``,
            `Source: ${evalResult.source}`,
          ].join('\n')
      : zh
        ? [
            `✅ 本轮 **${evalResult.rowCount}** 个商品均未超过 ${fmtPct(evalResult.thresholdPct)}`,
            `max priceTime \`${evalResult.maxPriceTime || '—'}\` · ${evalResult.source}`,
          ].join('\n')
        : [
            `✅ All **${evalResult.rowCount}** symbols under ${fmtPct(evalResult.thresholdPct)}`,
            `max priceTime \`${evalResult.maxPriceTime || '—'}\` · ${evalResult.source}`,
          ].join('\n')

  const top = evalResult.breaches.slice(0, PRICE_ALARM_TOP_N)
  const more = Math.max(0, n - top.length)
  const listMd =
    top.length === 0
      ? ''
      : [
          zh ? '**超阈明细（按价差降序）**' : '**Breaches (by spread ↓)**',
          '',
          ...top.map((b, i) => {
            const srv =
              b.serverUno != null
                ? `${b.serverUno}${b.serverName ? ' ' + b.serverName : ''}`
                : '—'
            const spread = b.spreadPct ?? b.internalSpreadPct
            const thr = b.thresholdPct ?? evalResult.thresholdPct
            const ts = b.detectedAtLabel || b.priceTimeLabel
            if (zh) {
              return [
                `${i + 1}. **${b.symbol}** · ${srv}${b.assetHint && b.assetHint !== '—' ? ` · ${b.assetHint}` : ''}`,
                `   价差 **${fmtPct(spread)}** · 阈值 **${fmtPct(thr)}** · 时间 \`${ts}\``,
                `   \`${fmtPx(b.bid)}\` / \`${fmtPx(b.ask)}\`${b.priceTimeLabel ? ` · priceTime ${b.priceTimeLabel}` : ''}`,
              ].join('\n')
            }
            return [
              `${i + 1}. **${b.symbol}** · ${srv}${b.assetHint && b.assetHint !== '—' ? ` · ${b.assetHint}` : ''}`,
              `   Spread **${fmtPct(spread)}** · Threshold **${fmtPct(thr)}** · Time \`${ts}\``,
              `   \`${fmtPx(b.bid)}\` / \`${fmtPx(b.ask)}\`${b.priceTimeLabel ? ` · priceTime ${b.priceTimeLabel}` : ''}`,
            ].join('\n')
          }),
          more > 0 ? (zh ? `\n_…另有 ${more} 个_` : `\n_…and ${more} more_`) : '',
        ].join('\n')

  const footer = zh
    ? `_仅推送给 **@Yan Haixiang** 私聊 · 不进群 · [打开桌面价差告警](${DESK_URL})_`
    : `_Private DM to **@Yan Haixiang** only · no group · [Open desk Price alarm](${DESK_URL})_`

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
          content: zh ? '打开价差告警' : 'Open Price alarm',
        },
        type: 'primary',
        multi_url: {
          url: DESK_URL,
          pc_url: DESK_URL,
          android_url: DESK_URL,
          ios_url: DESK_URL,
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

function formatSgt(ms: number): string {
  try {
    return (
      new Date(ms).toLocaleString('en-SG', {
        timeZone: 'Asia/Singapore',
        hour12: false,
        year: 'numeric',
        month: '2-digit',
        day: '2-digit',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
      }) + ' SGT'
    )
  } catch {
    return new Date(ms).toISOString()
  }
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
    if (!(spreadPct >= thresholdPct)) continue
    // Require a real peer/market mid — drop empty 友商价格 rows.
    const marketMidRaw = Number(o.marketMid)
    if (!Number.isFinite(marketMidRaw) || !(marketMidRaw > 0)) continue
    const trigger =
      o.trigger === 'internal' || o.trigger === 'vs_source' || o.trigger === 'both'
        ? o.trigger
        : 'vs_source'
    if (trigger === 'internal') continue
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
    const detected = Number.isFinite(detectedAt) ? detectedAt : Date.now()
    const priceTime = o.priceTime != null ? String(o.priceTime) : undefined
    const priceTimeLabel = o.priceTimeLabel != null ? String(o.priceTimeLabel) : undefined
    const explicitReason =
      o.alertReason === 'stale_price' || o.alertReason === 'spread' ? o.alertReason : null
    const alertReason: ImmediateAlertReason =
      explicitReason ??
      (isQuoteStaleVsScan(priceTime || priceTimeLabel, detected) ? 'stale_price' : 'spread')
    out.push({
      symbol,
      serverUno: Number.isFinite(Number(o.serverUno)) ? Number(o.serverUno) : undefined,
      serverName: o.serverName != null ? String(o.serverName) : undefined,
      spreadPct,
      thresholdPct,
      bid,
      ask,
      apiMid,
      marketMid: marketMidRaw,
      marketSourceId,
      marketSourceName,
      priceTime,
      priceTimeLabel,
      detectedAt: detected,
      trigger: trigger === 'both' ? 'vs_source' : trigger,
      alertReason,
    })
  }
  out.sort((a, b) => {
    if (a.alertReason !== b.alertReason) {
      // Stale-price first — often the root cause of fake huge spreads
      if (a.alertReason === 'stale_price') return -1
      if (b.alertReason === 'stale_price') return 1
    }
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

/** Card for desk-triggered immediate over-threshold push to Yan. */
export function buildImmediateBreachCard(
  breaches: ImmediateBreach[],
  lang: Lang = 'zh-Hans',
): Record<string, unknown> {
  const hans = lang === 'zh-Hans'
  const hant = lang === 'zh-Hant'
  const zh = hans || hant
  const n = breaches.length
  const staleN = breaches.filter((b) => b.alertReason === 'stale_price').length
  const spreadN = n - staleN
  let title: string
  let head: string
  if (staleN > 0 && spreadN === 0) {
    title = zh ? `价格未更新 · 立即告警 ${n}` : `Price not updated · immediate ${n}`
    head = zh
      ? `🟠 **检测到 ${n} 个商品报价时间戳远落后于扫描时间** — 标注为价格未更新（非价差超阈）· 仅 @Yan Haixiang`
      : `🟠 **${n} symbol(s) with quote time far behind scan** — labeled price-not-updated (not spread) · @Yan Haixiang only`
  } else if (staleN > 0 && spreadN > 0) {
    title = zh
      ? `价格未更新 ${staleN} / 价差超阈 ${spreadN}`
      : `Stale ${staleN} / spread ${spreadN}`
    head = zh
      ? `🟠 **${staleN} 个价格未更新** · 🔴 **${spreadN} 个价差超阈** — 立即私聊（仅 @Yan Haixiang）`
      : `🟠 **${staleN} price-not-updated** · 🔴 **${spreadN} spread** — private DM (@Yan Haixiang only)`
  } else {
    title = zh ? `价差超阈 · 立即告警 ${n}` : `Spread breach · immediate ${n}`
    head = zh
      ? `🔴 **检测到 ${n} 个商品超过价差阈值** — 立即私聊推送（仅 @Yan Haixiang）`
      : `🔴 **${n} symbol(s) over spread threshold** — immediate private DM (@Yan Haixiang only)`
  }

  const top = breaches.slice(0, PRICE_ALARM_TOP_N)
  const more = Math.max(0, n - top.length)
  const listMd = [
    zh ? '**告警明细**' : '**Alerts**',
    '',
    ...top.map((b, i) => {
      const srv =
        b.serverUno != null ? `${b.serverUno}${b.serverName ? ' ' + b.serverName : ''}` : '—'
      const ts = formatSgt(b.detectedAt)
      const pt = b.priceTimeLabel || b.priceTime || '—'
      const srcLabel = b.marketSourceName || b.marketSourceId || '—'
      const apiMid =
        b.apiMid != null
          ? b.apiMid
          : b.bid != null && b.ask != null
            ? (b.bid + b.ask) / 2
            : null
      const mkt = b.marketMid
      const bidAsk =
        b.bid != null && b.ask != null ? ` · bid/ask \`${fmtPx(b.bid)}\` / \`${fmtPx(b.ask)}\`` : ''
      const stale = b.alertReason === 'stale_price'
      if (zh) {
        const lead = stale
          ? `价格未更新 · 表观价差 \`${fmtPct(b.spreadPct)}\``
          : `价差 \`${fmtPct(b.spreadPct)}\``
        return [
          `${i + 1}. **${b.symbol}** · ${srv} · ${lead} · API中间价 \`${apiMid != null ? fmtPx(apiMid) : '—'}\` · 市场中间价 \`${mkt != null ? fmtPx(mkt) : '—'}\`（${srcLabel}）${bidAsk}`,
          `   _报价源 ${srcLabel} · 阈值 ${fmtPct(b.thresholdPct)} · 最后一次价格更新 ${pt} · 扫描时间 ${ts}_`,
        ].join('\n')
      }
      const lead = stale
        ? `Price not updated · apparent spread \`${fmtPct(b.spreadPct)}\``
        : `Spread \`${fmtPct(b.spreadPct)}\``
      return [
        `${i + 1}. **${b.symbol}** · ${srv} · ${lead} · API mid \`${apiMid != null ? fmtPx(apiMid) : '—'}\` · Market mid \`${mkt != null ? fmtPx(mkt) : '—'}\` (${srcLabel})${bidAsk}`,
        `   _Source ${srcLabel} · Threshold ${fmtPct(b.thresholdPct)} · Last price update ${pt} · Scan time ${ts}_`,
      ].join('\n')
    }),
    more > 0 ? (zh ? `\n_…另有 ${more} 个_` : `\n_…and ${more} more_`) : '',
  ].join('\n')

  const footer = zh
    ? `_仅推送给 **@Yan Haixiang** 私聊 · 不进群 · [打开桌面价差告警](${DESK_URL})_`
    : `_Private DM to **@Yan Haixiang** only · no group · [Open desk Price alarm](${DESK_URL})_`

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
              content: zh ? '打开价差告警' : 'Open Price alarm',
            },
            type: 'primary',
            multi_url: {
              url: DESK_URL,
              pc_url: DESK_URL,
              android_url: DESK_URL,
              ios_url: DESK_URL,
            },
          },
        ],
      },
      { tag: 'div', text: { tag: 'lark_md', content: footer } },
    ],
  }
}
