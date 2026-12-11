/**
 * GET/POST /api/lark/price-alarm-daily-summary
 * - Daily 18:00 SGT Yan DM: past 24h price-alarm digest (dims + feedback + clusters + peak chart).
 * - Cron: `0 10 * * *` UTC + cron-tick catch-up after 18:00.
 * - Ingest: POST { events: [...] } appends alarm/feedback history (desk token / cron).
 * - dry=1 preview; force=1 re-send; sample=1 uses fixture events.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  larkConfigured,
  resolveAdminChatId,
  resolveAdminOpenId,
  sendCardToChat,
  sendCardToOpenId,
} from './_lib/client.js'
import { allowCronOrDesk, isVercelCron, setCronRouteHeaders } from './_lib/cronAuth.js'
import { touchCronHeartbeat } from './_lib/cronHeartbeat.js'
import { readDurableJson, writeDurableJson } from './_lib/durableJson.js'
import { shanghaiDayKey } from './_lib/market.js'
import { shanghaiHm } from './_lib/oscillationAlert.js'
import {
  appendPriceAlarmHistory,
  readPriceAlarmHistory,
  type PaHistoryEvent,
} from './_lib/priceAlarmHistory.js'
import {
  buildPriceAlarmDailySummary,
  buildPriceAlarmDailySummaryCard,
  formatPriceAlarmDailyMarkdown,
  samplePriceAlarmHistory,
} from './_lib/priceAlarmDailySummary.js'
import { enrichHistoryEventDims } from './_lib/serverBrandRegion.js'
import type { Lang } from './_lib/types.js'

export const config = {
  maxDuration: 60,
}

/** 18:00 SGT. Override with LARK_PA_DAILY_START. */
export const PA_DAILY_START_HM =
  (process.env.LARK_PA_DAILY_START || '').trim() || '18:00'

export function isPriceAlarmDailySlot(ts: number = Date.now()): boolean {
  return shanghaiHm(ts) >= PA_DAILY_START_HM
}

const SENT_NAME = 'price-alarm-daily-sent.json'

async function readSent(): Promise<Record<string, number>> {
  return (await readDurableJson<Record<string, number>>(SENT_NAME)) || {}
}

async function markSent(dayKey: string): Promise<boolean> {
  const map = await readSent()
  const cutoff = Date.now() - 14 * 24 * 3600_000
  for (const [k, ts] of Object.entries(map)) {
    if (typeof ts === 'number' && ts < cutoff) delete map[k]
  }
  map[dayKey] = Date.now()
  return writeDurableJson(SENT_NAME, map)
}

function resolveLang(hint?: string): Lang {
  const h = (hint || '').trim().toLowerCase()
  if (h === 'en' || h.startsWith('en-')) return 'en'
  if (h === 'zh-hant' || h === 'zh-tw' || h === 'zh-hk') return 'zh-Hant'
  return 'zh-Hans'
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

  const cron = isVercelCron(req)
  const q = req.query || {}
  const body = (req.body || {}) as {
    force?: boolean
    dry?: boolean
    sample?: boolean
    ingest?: boolean
    events?: unknown
    openId?: string
    chatId?: string
    lang?: string
  }

  // —— Ingest history events from desk (alarms / feedback) ——
  const ingest =
    body.ingest === true ||
    String(q.ingest || '') === '1' ||
    (Array.isArray(body.events) && body.events.length > 0 && body.dry == null && !cron)
  if (ingest && Array.isArray(body.events)) {
    const result = await appendPriceAlarmHistory(body.events as PaHistoryEvent[])
    return res.status(result.ok ? 200 : 502).json({
      ok: result.ok,
      ingest: true,
      added: result.added,
      total: result.total,
      error: result.ok ? undefined : 'history_blob_failed',
    })
  }

  const dry =
    String(q.dry || '') === '1' ||
    body.dry === true ||
    (req.method === 'GET' && !cron && String(q.send || '') !== '1')
  const force = body.force === true || String(q.force || '') === '1'
  const sample = body.sample === true || String(q.sample || '') === '1'
  const lang = resolveLang(body.lang || String(q.lang || ''))

  if (cron && !dry) {
    await touchCronHeartbeat('/api/lark/price-alarm-daily-summary', {
      outcome: 'ok',
      reason: force ? 'invoke_force' : 'invoke',
    })
  }

  const now = Date.now()
  const dayKey = shanghaiDayKey(now)
  const store = sample
    ? { updatedAt: now, events: samplePriceAlarmHistory(now) }
    : await readPriceAlarmHistory()
  const events = (store.events || []).map((e) => enrichHistoryEventDims(e))
  const summary = buildPriceAlarmDailySummary(events, now)
  const markdown = formatPriceAlarmDailyMarkdown(summary, lang)
  const card = buildPriceAlarmDailySummaryCard(summary, lang)

  const chat = body.chatId?.trim()
    ? { chatId: body.chatId.trim(), source: 'request' }
    : await resolveAdminChatId()
  const open = body.openId?.trim()
    ? { openId: body.openId.trim(), source: 'request' }
    : await resolveAdminOpenId()

  if (dry) {
    return res.status(200).json({
      ok: true,
      dry: true,
      dayKey,
      hm: shanghaiHm(now),
      startHm: PA_DAILY_START_HM,
      isPriceAlarmDailySlot: isPriceAlarmDailySlot(now),
      lang,
      sample,
      historyCount: store.events.length,
      summary,
      markdown,
      card,
      schedule: 'Daily 18:00 SGT (cron: 0 10 * * * UTC; cron-tick catch-up)',
      recipient: 'Yan Haixiang (private only)',
      hasRecipient: Boolean(chat.chatId || open.openId),
    })
  }

  if (cron && !force && !isPriceAlarmDailySlot(now)) {
    await touchCronHeartbeat('/api/lark/price-alarm-daily-summary', {
      status: 200,
      outcome: 'skipped',
      reason: 'before_slot',
    })
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'before_slot',
      hm: shanghaiHm(now),
      startHm: PA_DAILY_START_HM,
    })
  }

  const sentMap = await readSent()
  if (!force && sentMap[dayKey]) {
    await touchCronHeartbeat('/api/lark/price-alarm-daily-summary', {
      status: 200,
      outcome: 'skipped',
      reason: 'already_sent_day',
    })
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'already_sent_day',
      dayKey,
      sentAt: sentMap[dayKey],
    })
  }

  if (!larkConfigured()) {
    return res.status(503).json({
      ok: false,
      error: 'LARK_APP_ID / LARK_APP_SECRET missing',
      dryPreview: { summary, markdown, card },
    })
  }

  if (!chat.chatId && !open.openId) {
    return res.status(400).json({
      ok: false,
      error:
        'No Yan recipient yet. DM the bot once, or set LARK_ADMIN_CHAT_ID / LARK_ADMIN_OPEN_ID on Vercel.',
      summary: { totalAlarms: summary.totalAlarms, dayKey },
    })
  }

  try {
    const sent = await sendYanOnly(card, chat, open)
    const persisted = await markSent(dayKey)
    await touchCronHeartbeat('/api/lark/price-alarm-daily-summary', {
      status: persisted ? 200 : 502,
      outcome: 'sent',
      reason: persisted ? sent.via : `${sent.via}_blob_failed`,
    })
    return res.status(persisted ? 200 : 502).json({
      ok: persisted,
      sent: true,
      via: sent.via,
      recipientSource: sent.source,
      dayKey,
      totalAlarms: summary.totalAlarms,
      feedbackTotal: summary.feedback.total,
      clusterTop: summary.clusters.slice(0, 5),
      channel: 'yan_private_only',
      error: persisted ? undefined : 'daily_sent_blob_failed',
    })
  } catch (e) {
    const msg = e instanceof Error ? e.message : String(e)
    await touchCronHeartbeat('/api/lark/price-alarm-daily-summary', {
      status: 502,
      outcome: 'error',
      reason: msg.slice(0, 120),
    })
    return res.status(502).json({ ok: false, error: msg })
  }
}
