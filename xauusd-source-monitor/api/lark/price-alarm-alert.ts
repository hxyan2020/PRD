/**
 * GET/POST /api/lark/price-alarm-alert
 * - Hourly on the hour (and cron-tick) price-spread alarm → **Yan Haixiang private DM only** (no group).
 * - Quote source: PRICE_ALARM_QUOTE_URL (HTTPS; LAN OK when PRICE_ALARM_ALLOW_PRIVATE_URL=1), or POST `{ rows|payload }`.
 * - dry=1 preview; force=1 re-send; sample=1 uses embedded fixture.
 * - Desk also auto-pulls + peer-compares at each SGT hour after Quote API is set (友商 mid → Lark).
 *
 * Delivery (same as token-usage): admin chat_id → admin open_id. Never group chats.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  larkConfigured,
  resolveAdminChatId,
  resolveAdminOpenId,
  sendCardToChat,
  sendCardToOpenId,
} from './_lib/client.js'
import { allowCronOrDesk, isCronBearer, setCronRouteHeaders } from './_lib/cronAuth.js'
import { touchCronHeartbeat } from './_lib/cronHeartbeat.js'
import { readDurableJson, writeDurableJson } from './_lib/durableJson.js'
import {
  PA_SAMPLE_PAYLOAD,
  buildImmediateBreachCard,
  buildPriceAlarmCard,
  dedupeKey,
  evaluateRows,
  fetchQuotePayload,
  immediateDedupeKey,
  normalizeImmediateBreaches,
  parseQuotePayload,
  resolveQuoteUrl,
  resolveThresholdPct,
  shouldPush,
  type ImmediateBreach,
  type PaEvalResult,
  type PaQuoteRow,
} from './_lib/priceAlarmAlert.js'
import {
  appendPriceAlarmHistory,
  normalizeAlarmType,
  type PaHistoryEvent,
} from './_lib/priceAlarmHistory.js'
import type { Lang } from './_lib/types.js'
import { apiServerBrandOf, apiServerRegionOf } from './_lib/serverBrandRegion.js'

function historyFromImmediate(breaches: ImmediateBreach[], at = Date.now()): PaHistoryEvent[] {
  return breaches.map((b, i) => {
    const assetType =
      (b as ImmediateBreach & { assetType?: string }).assetType ||
      (b as ImmediateBreach & { assetTypeName?: string }).assetTypeName ||
      undefined
    const assetClass =
      (b as ImmediateBreach & { assetClass?: string }).assetClass || undefined
    const region =
      (b as ImmediateBreach & { region?: string }).region ||
      apiServerRegionOf(b.serverUno, b.serverName) ||
      undefined
    const brand =
      (b as ImmediateBreach & { brand?: string }).brand ||
      apiServerBrandOf(b.serverUno, b.serverName) ||
      undefined
    const lp =
      (b as ImmediateBreach & { lp?: string }).lp ||
      b.marketSourceName ||
      b.marketSourceId ||
      undefined
    return {
      kind: 'alarm' as const,
      at: b.detectedAt || at,
      id: `imm-${at}-${i}-${b.symbol}-${b.alertReason || 'spread'}`,
      symbol: b.symbol,
      alarmType: normalizeAlarmType(b.alertReason || 'spread'),
      region,
      lp,
      server:
        b.serverUno != null
          ? `${b.serverUno}${b.serverName ? ` · ${b.serverName}` : ''}`
          : b.serverName || undefined,
      serverUno: b.serverUno,
      brand,
      assetType,
      assetClass,
      spreadPct: b.spreadPct,
      thresholdPct: b.thresholdPct,
    }
  })
}

function historyFromCronBreaches(
  evalResult: PaEvalResult,
  at = Date.now(),
): PaHistoryEvent[] {
  return (evalResult.breaches || []).map((b, i) => ({
    kind: 'alarm' as const,
    at,
    id: `cron-${at}-${i}-${b.symbol}`,
    symbol: b.symbol,
    alarmType: normalizeAlarmType(evalResult.stale ? 'stale_price' : 'internal'),
    region: apiServerRegionOf(b.serverUno, b.serverName) || undefined,
    server:
      b.serverUno != null
        ? `${b.serverUno}${b.serverName ? ` · ${b.serverName}` : ''}`
        : b.serverName || undefined,
    serverUno: b.serverUno,
    brand: apiServerBrandOf(b.serverUno, b.serverName) || undefined,
    assetType: b.assetHint || undefined,
    spreadPct: b.spreadPct ?? b.internalSpreadPct,
    thresholdPct: b.thresholdPct ?? evalResult.thresholdPct,
  }))
}

export const config = {
  maxDuration: 60,
}

const STATE_NAME = 'price-alarm-alert-state.json'

type PaState = {
  lastSentKey?: string
  lastSentAt?: number
  /** Last maxPriceTime that was accepted for freshness comparison */
  lastMaxPriceTime?: string
}

async function readState(): Promise<PaState> {
  return (await readDurableJson<PaState>(STATE_NAME)) || {}
}

async function writeState(s: PaState): Promise<boolean> {
  return writeDurableJson(STATE_NAME, s)
}

/** Price-alarm Lark cards are always Chinese (never English). */
function resolveLang(hint?: string): Lang {
  const h = (hint || '').trim().toLowerCase()
  if (h === 'zh-hant' || h === 'zh-tw' || h === 'zh-hk') return 'zh-Hant'
  return 'zh-Hans'
}

async function loadRows(args: {
  sample?: boolean
  url?: string
  payload?: unknown
  rows?: unknown
}): Promise<{ rows: PaQuoteRow[]; source: string }> {
  if (args.sample) {
    return { rows: parseQuotePayload(PA_SAMPLE_PAYLOAD), source: 'sample' }
  }
  if (Array.isArray(args.rows) && args.rows.length) {
    // Accept either QuoteRow-like objects or raw tuple arrays via payload wrapper
    const asPayload = { header: ['sym', 'bid', 'ask', 'priceTime'], data: args.rows }
    try {
      return { rows: parseQuotePayload(asPayload), source: 'request.rows' }
    } catch {
      /* fall through */
    }
  }
  if (args.payload != null) {
    return { rows: parseQuotePayload(args.payload), source: 'request.payload' }
  }
  const url = resolveQuoteUrl(args.url)
  if (!url) {
    throw new Error(
      'No quote source. Set PRICE_ALARM_QUOTE_URL, pass ?sample=1, or POST { payload / rows }.',
    )
  }
  const raw = await fetchQuotePayload(url)
  return { rows: parseQuotePayload(raw), source: url.slice(0, 64) }
}

async function sendYanOnly(
  card: Record<string, unknown>,
  chat: { chatId: string; source: string },
  open: { openId: string; source: string },
): Promise<{ via: string; source: string }> {
  if (chat.chatId) {
    await sendCardToChat(chat.chatId, card)
    return { via: 'chat_id', source: chat.source }
  }
  if (open.openId) {
    await sendCardToOpenId(open.openId, card)
    return { via: 'open_id', source: open.source }
  }
  throw new Error(
    'No Yan recipient. DM the bot once as Yan, or set LARK_ADMIN_CHAT_ID / LARK_ADMIN_OPEN_ID.',
  )
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCronRouteHeaders(res)
  if (req.method === 'OPTIONS') return res.status(204).end()
  if (!allowCronOrDesk(req)) return res.status(401).json({ error: 'Unauthorized' })
  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'GET or POST only' })
  }

  const cron = isCronBearer(req)
  const q = req.query || {}
  const body = (req.body || {}) as {
    force?: boolean
    dry?: boolean
    sample?: boolean
    url?: string
    payload?: unknown
    rows?: unknown
    thresholdPct?: number
    lang?: string
    chatId?: string
    openId?: string
    /** When true, push even if no breach (clear check). Default false. */
    pushClear?: boolean
    /** Desk immediate over-threshold push (skip quote fetch). */
    immediate?: boolean
    breaches?: unknown
  }

  const dry =
    String(q.dry || '') === '1' ||
    body.dry === true ||
    (req.method === 'GET' && !cron && String(q.send || '') !== '1')
  const force = body.force === true || String(q.force || '') === '1'
  const sample =
    body.sample === true || String(q.sample || '') === '1' || (!resolveQuoteUrl(body.url) && dry)
  const pushClear = body.pushClear === true || String(q.pushClear || '') === '1'
  const immediate =
    body.immediate === true ||
    String(q.immediate || '') === '1' ||
    (Array.isArray(body.breaches) && body.breaches.length > 0 && body.payload == null && !body.sample)
  const lang = resolveLang(body.lang || String(q.lang || ''))
  const thresholdPct = resolveThresholdPct(
    body.thresholdPct != null ? Number(body.thresholdPct) : Number(q.threshold || NaN),
  )

  if (cron && !dry) {
    await touchCronHeartbeat('/api/lark/price-alarm-alert', {
      outcome: 'ok',
      reason: force ? 'invoke_force' : 'invoke',
    })
  }

  const chat = body.chatId?.trim()
    ? { chatId: body.chatId.trim(), source: 'request' }
    : await resolveAdminChatId()
  const open = body.openId?.trim()
    ? { openId: body.openId.trim(), source: 'request' }
    : await resolveAdminOpenId()

  // —— Immediate desk breaches: symbol / spread / threshold / timestamp ——
  if (immediate) {
    const breaches = normalizeImmediateBreaches(body.breaches)
    if (!breaches.length) {
      return res.status(400).json({
        ok: false,
        error:
          'immediate requires breaches[] with symbol + anomaly (spread ≥ threshold, stale_price, or no_market)',
      })
    }
    const key = immediateDedupeKey(breaches)
    const card = buildImmediateBreachCard(breaches, lang)
    const state = await readState()

    if (dry) {
      return res.status(200).json({
        ok: true,
        dry: true,
        mode: 'immediate',
        lang,
        recipient: 'Yan Haixiang (private only)',
        hasRecipient: Boolean(chat.chatId || open.openId),
        dedupeKey: key,
        alreadySent: state.lastSentKey === key,
        breachCount: breaches.length,
        top: breaches.slice(0, 5),
        card,
      })
    }

    if (!larkConfigured()) {
      return res.status(503).json({
        ok: false,
        error: 'LARK_APP_ID / LARK_APP_SECRET missing',
        dryPreview: card,
      })
    }
    if (!force && state.lastSentKey === key) {
      return res.status(200).json({
        ok: true,
        skipped: true,
        reason: 'already_sent_key',
        mode: 'immediate',
        dedupeKey: key,
        sentAt: state.lastSentAt,
      })
    }
    if (!chat.chatId && !open.openId) {
      return res.status(400).json({
        ok: false,
        error:
          'No Yan recipient yet. DM the bot once, or set LARK_ADMIN_CHAT_ID / LARK_ADMIN_OPEN_ID on Vercel.',
        breachCount: breaches.length,
      })
    }
    try {
      const sent = await sendYanOnly(card, chat, open)
      const persisted = await writeState({
        ...state,
        lastSentKey: key,
        lastSentAt: Date.now(),
      })
      void appendPriceAlarmHistory(historyFromImmediate(breaches))
      return res.status(persisted ? 200 : 502).json({
        ok: persisted,
        sent: true,
        mode: 'immediate',
        via: sent.via,
        recipientSource: sent.source,
        dedupeKey: key,
        breachCount: breaches.length,
        channel: 'yan_private_only',
        error: persisted ? undefined : 'price_alarm_state_blob_failed',
      })
    } catch (e) {
      const msg = e instanceof Error ? e.message : String(e)
      return res.status(502).json({ ok: false, mode: 'immediate', error: msg })
    }
  }

  let rows: PaQuoteRow[]
  let source: string
  try {
    const loaded = await loadRows({
      sample,
      url: body.url || String(q.url || ''),
      payload: body.payload,
      rows: body.rows,
    })
    rows = loaded.rows
    source = loaded.source
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    await touchCronHeartbeat('/api/lark/price-alarm-alert', {
      status: 502,
      outcome: 'error',
      reason: msg.slice(0, 120),
    })
    return res.status(502).json({ ok: false, error: msg })
  }

  if (!rows.length) {
    return res.status(400).json({ ok: false, error: 'No quote rows parsed' })
  }

  const state = await readState()
  const evalResult: PaEvalResult = evaluateRows(rows, {
    thresholdPct,
    priorMaxPriceTime: state.lastMaxPriceTime || null,
    source,
  })
  // Enrich breaches with explicit spread / threshold for card copy
  const detectedAtLabel = new Date().toLocaleString('en-SG', {
    timeZone: 'Asia/Singapore',
    hour12: false,
  }) + ' SGT'
  evalResult.breaches = evalResult.breaches.map((b) => ({
    ...b,
    spreadPct: b.internalSpreadPct,
    thresholdPct: evalResult.thresholdPct,
    trigger: 'internal' as const,
    detectedAtLabel,
  }))
  const key = dedupeKey(evalResult)
  const card = buildPriceAlarmCard(evalResult, lang)

  if (dry) {
    return res.status(200).json({
      ok: true,
      dry: true,
      lang,
      recipient: 'Yan Haixiang (private only)',
      recipientChatId: chat.chatId ? chat.chatId.slice(0, 10) + '…' : null,
      recipientChatSource: chat.source,
      recipientOpenId: open.openId ? open.openId.slice(0, 8) + '…' : null,
      recipientOpenSource: open.source,
      hasRecipient: Boolean(chat.chatId || open.openId),
      shouldPush: shouldPush(evalResult) || pushClear,
      dedupeKey: key,
      alreadySent: state.lastSentKey === key,
      lastMaxPriceTime: state.lastMaxPriceTime || null,
      eval: {
        stale: evalResult.stale,
        rowCount: evalResult.rowCount,
        thresholdPct: evalResult.thresholdPct,
        maxPriceTime: evalResult.maxPriceTime,
        breachCount: evalResult.breaches.length,
        top: evalResult.breaches.slice(0, 5),
        source: evalResult.source,
      },
      card,
      schedule: 'Hourly cron + cron-tick; Yan DM only · desk immediate on breach',
    })
  }

  if (!larkConfigured()) {
    return res.status(503).json({
      ok: false,
      error: 'LARK_APP_ID / LARK_APP_SECRET missing',
      dryPreview: card,
    })
  }

  if (!shouldPush(evalResult) && !pushClear && !force) {
    // Still advance freshness so next identical pull is treated as stale
    if (evalResult.maxPriceTime && evalResult.maxPriceTime !== state.lastMaxPriceTime) {
      await writeState({
        ...state,
        lastMaxPriceTime: evalResult.maxPriceTime,
      })
    }
    await touchCronHeartbeat('/api/lark/price-alarm-alert', {
      status: 200,
      outcome: 'skipped',
      reason: 'no_breach',
    })
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'no_breach',
      maxPriceTime: evalResult.maxPriceTime,
      rowCount: evalResult.rowCount,
    })
  }

  if (!force && state.lastSentKey === key) {
    await touchCronHeartbeat('/api/lark/price-alarm-alert', {
      status: 200,
      outcome: 'skipped',
      reason: 'already_sent_key',
    })
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'already_sent_key',
      dedupeKey: key,
      sentAt: state.lastSentAt,
    })
  }

  if (!chat.chatId && !open.openId) {
    return res.status(400).json({
      ok: false,
      error:
        'No Yan recipient yet. DM the bot once, or set LARK_ADMIN_CHAT_ID / LARK_ADMIN_OPEN_ID on Vercel.',
      eval: { breachCount: evalResult.breaches.length, stale: evalResult.stale },
    })
  }

  try {
    const sent = await sendYanOnly(card, chat, open)
    const persisted = await writeState({
      lastSentKey: key,
      lastSentAt: Date.now(),
      // On stale we do NOT advance lastMaxPriceTime (still waiting for fresh data).
      // On spread push / clear, adopt current maxPriceTime.
      lastMaxPriceTime: evalResult.stale
        ? state.lastMaxPriceTime
        : evalResult.maxPriceTime || state.lastMaxPriceTime,
    })
    if (evalResult.breaches.length) {
      void appendPriceAlarmHistory(historyFromCronBreaches(evalResult))
    }
    await touchCronHeartbeat('/api/lark/price-alarm-alert', {
      status: persisted ? 200 : 502,
      outcome: 'sent',
      reason: persisted ? sent.via : `${sent.via}_blob_failed`,
    })
    if (!persisted) {
      return res.status(502).json({
        ok: false,
        sent: true,
        error: 'price_alarm_state_blob_failed',
        via: sent.via,
      })
    }
    return res.status(200).json({
      ok: true,
      sent: true,
      via: sent.via,
      recipientSource: sent.source,
      dedupeKey: key,
      stale: evalResult.stale,
      breachCount: evalResult.breaches.length,
      maxPriceTime: evalResult.maxPriceTime,
      channel: 'yan_private_only',
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    await touchCronHeartbeat('/api/lark/price-alarm-alert', {
      status: 502,
      outcome: 'error',
      reason: msg.slice(0, 120),
    })
    return res.status(502).json({ ok: false, error: msg })
  }
}
