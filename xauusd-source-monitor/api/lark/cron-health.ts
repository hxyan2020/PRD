/**
 * GET/POST /api/lark/cron-health
 * - Every 30 minutes (+ :05/:35 offset) → Yan Haixiang a cron/bot/LLM health card.
 * - Includes a live OpenAI probe (LARK_LLM_MODEL / gpt-4o-mini) with cron jobs.
 * - Delivery: open_id 私聊 first; dual open_id+chat_id on force / stale catch-up.
 * - If any scheduled push / LLM is missing, card is red and @mentions Yan.
 * - Also reachable via cron-tick (health-first fan-out + force catch-up).
 *
 * Stability (never silent):
 * - Slot / miss-set dedupe avoids spam within a half-hour window.
 * - If no successful DM for STALE_CATCHUP_MS (incl. never-sent), always
 *   re-raise — do not stay quiet when the schedule / tick went quiet.
 * - Sent-state Blob write failures surface as 502 so the next tick retries.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  isYanOnlyPushMode,
  larkConfigured,
  resolveAdminOpenId,
  sendCardToChat,
  sendCardToOpenId,
} from './_lib/client.js'
import { allowCronOrDesk, isVercelCron, setCronRouteHeaders } from './_lib/cronAuth.js'
import { touchCronHeartbeat } from './_lib/cronHeartbeat.js'
import { buildCronHealthReport } from './_lib/cronHealth.js'
import { readDurableJson, writeDurableJson } from './_lib/durableJson.js'
import { shanghaiHalfHourKey } from './_lib/market.js'

export const config = {
  maxDuration: 60,
}

const SENT_NAME = 'cron-health-sent.json'
/** Dedicated key so slot/miss stamps cannot mask “never delivered”. */
const DELIVERY_KEY = '__last_delivery__'
/**
 * If no successful DM for this long, push again even if slot/miss dedupe would skip.
 * Keep under one half-hour slot so a missed :00/:30 fire is caught by the next tick.
 */
const STALE_CATCHUP_MS = 28 * 60_000
/** Same DM chat as half-hour market when set. */
const DEFAULT_HEALTH_CHAT_ID = 'oc_430fae67dd06b70f65b726b1673ef40e'

function resolveChatId(req?: string): { chatId: string; source: string } {
  const fromReq = (req || '').trim()
  if (fromReq) return { chatId: fromReq, source: 'request' }
  const fromEnv = (
    process.env.LARK_CRON_HEALTH_CHAT_ID ||
    process.env.LARK_MARKET_CHAT_ID ||
    process.env.LARK_ADMIN_CHAT_ID ||
    ''
  ).trim()
  if (fromEnv) return { chatId: fromEnv, source: 'env' }
  return { chatId: DEFAULT_HEALTH_CHAT_ID, source: 'default' }
}

async function readSent(): Promise<Record<string, number>> {
  return (await readDurableJson<Record<string, number>>(SENT_NAME)) || {}
}

async function markSent(slotKey: string): Promise<boolean> {
  const map = await readSent()
  const cutoff = Date.now() - 48 * 3600_000
  for (const [k, ts] of Object.entries(map)) {
    if (k === DELIVERY_KEY) continue
    if (typeof ts === 'number' && ts < cutoff) delete map[k]
  }
  const now = Date.now()
  map[slotKey] = now
  map[DELIVERY_KEY] = now
  return writeDurableJson(SENT_NAME, map)
}

function lastDeliveryAt(sent: Record<string, number>): number {
  const dedicated = sent[DELIVERY_KEY]
  if (typeof dedicated === 'number' && dedicated > 0) return dedicated
  const vals = Object.entries(sent)
    .filter(([k, t]) => k !== DELIVERY_KEY && typeof t === 'number' && t > 0)
    .map(([, t]) => t as number)
  return vals.length ? Math.max(...vals) : 0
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
    chatId?: string
    openId?: string
  }
  const dry =
    String(q.dry || '') === '1' ||
    body.dry === true ||
    (req.method === 'GET' && !cron && String(q.send || '') !== '1')
  const force = body.force === true || String(q.force || '') === '1'

  const now = Date.now()
  const slotKey = shanghaiHalfHourKey(now)
  const chat = resolveChatId(body.chatId || String(q.chatId || ''))
  const admin = body.openId?.trim()
    ? { openId: body.openId.trim(), source: 'request' }
    : await resolveAdminOpenId()

  if (cron && !dry) {
    await touchCronHeartbeat('/api/lark/cron-health', {
      outcome: 'ok',
      reason: force ? 'invoke_force' : 'invoke',
    })
  }

  const report = await buildCronHealthReport({
    now,
    adminOpenId: admin.openId,
  })

  if (dry && !force) {
    return res.status(200).json({
      ok: true,
      dry: true,
      slotKey,
      allOk: report.allOk,
      misses: report.misses.map((m) => m.id),
      jobs: report.jobs,
      llm: report.llm,
      markdown: report.markdown,
      card: report.card,
      schedule:
        'Every 30m + :05/:35 → Yan private (open_id); LLM probe + cron jobs; 28m silence catch-up',
      chatId: chat.chatId,
      chatSource: chat.source,
      staleCatchupMs: STALE_CATCHUP_MS,
    })
  }

  if (!larkConfigured()) {
    return res.status(503).json({
      ok: false,
      error: 'Lark not configured',
      slotKey,
      allOk: report.allOk,
      misses: report.misses.map((m) => m.id),
    })
  }

  const sent = await readSent()
  const lastSentAt = lastDeliveryAt(sent)
  // Never-sent OR silence ≥ STALE_CATCHUP_MS → always catch up.
  const staleCatchup =
    !force && (lastSentAt === 0 || now - lastSentAt >= STALE_CATCHUP_MS)
  const catchup = force || staleCatchup
  // Healthy reports: once per half-hour slot. Miss alerts: once per miss-set per slot.
  const missKey = `miss:${slotKey}:${report.misses
    .map((m) => m.id)
    .sort()
    .join('+')}`
  if (!catchup && report.allOk && sent[slotKey]) {
    await touchCronHeartbeat('/api/lark/cron-health', {
      status: 200,
      outcome: 'skipped',
      reason: 'already_sent_healthy_slot',
    })
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'already_sent_healthy_slot',
      slotKey,
      allOk: true,
      lastSentAt,
      via: cron ? 'cron' : 'manual',
    })
  }
  if (!catchup && !report.allOk && sent[missKey]) {
    await touchCronHeartbeat('/api/lark/cron-health', {
      status: 200,
      outcome: 'skipped',
      reason: 'already_raised_this_miss_set',
    })
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'already_raised_this_miss_set',
      slotKey,
      misses: report.misses.map((m) => m.id),
      lastSentAt,
      via: cron ? 'cron' : 'manual',
    })
  }

  const stampKey = report.allOk ? slotKey : missKey
  const reasonBase = staleCatchup
    ? `stale_catchup:${report.allOk ? 'healthy' : report.misses.map((m) => m.id).join(',')}`
    : force
      ? `force:${report.allOk ? 'healthy' : report.misses.map((m) => m.id).join(',')}`
      : report.allOk
        ? 'healthy'
        : `miss:${report.misses.map((m) => m.id).join(',')}`

  async function finishOk(via: string, extra: Record<string, string> = {}) {
    const persisted = await markSent(stampKey)
    if (staleCatchup) await markSent(`catchup:${slotKey}`)
    await touchCronHeartbeat('/api/lark/cron-health', {
      status: persisted ? 200 : 502,
      outcome: report.allOk ? 'ok' : 'sent',
      reason: !persisted ? 'sent_but_blob_failed' : `${via}:${reasonBase}`,
    })
    if (!persisted) {
      return res.status(502).json({
        ok: false,
        sent: true,
        error: 'health_sent_state_blob_failed',
        raised: !report.allOk,
        staleCatchup,
        force,
        slotKey,
        allOk: report.allOk,
        misses: report.misses.map((m) => m.id),
        via,
        ...extra,
      })
    }
    return res.status(200).json({
      ok: true,
      sent: true,
      raised: !report.allOk,
      staleCatchup,
      force,
      slotKey,
      allOk: report.allOk,
      misses: report.misses.map((m) => m.id),
      via,
      ...extra,
    })
  }

  // Dual-path delivery so one channel outage cannot silence Yan:
  // 1) open_id 私聊 (preferred)  2) chat_id companion
  // Normal slot: open_id first; chat_id only if open_id fails (avoid double DM).
  // force / stale catch-up: attempt BOTH so a single bad channel cannot mute.
  const channels: string[] = []
  const errors: string[] = []
  const wantDual = force || staleCatchup

  if (admin.openId) {
    try {
      await sendCardToOpenId(admin.openId, report.card)
      channels.push('open_id')
    } catch (openErr) {
      const msg = openErr instanceof Error ? openErr.message : String(openErr)
      errors.push(`open_id:${msg}`)
      console.error('[cron-health] open_id send failed', msg)
    }
  } else {
    errors.push('open_id:missing_admin')
  }

  // Skip chat_id companion in Yan-only mode (would duplicate open_id DM).
  if (!isYanOnlyPushMode() && (!channels.length || wantDual)) {
    try {
      await sendCardToChat(chat.chatId, report.card)
      channels.push('chat_id')
    } catch (chatErr) {
      const msg = chatErr instanceof Error ? chatErr.message : String(chatErr)
      errors.push(`chat_id:${msg}`)
      console.error('[cron-health] chat_id send failed', msg)
    }
  }

  if (!channels.length) {
    await touchCronHeartbeat('/api/lark/cron-health', {
      status: 502,
      outcome: 'error',
      reason: errors.join('|') || 'send failed',
    })
    return res.status(502).json({
      ok: false,
      error: errors.join('|') || 'send failed',
      slotKey,
      allOk: report.allOk,
      triedOpenId: Boolean(admin.openId),
      wantDual,
    })
  }

  const via = channels.includes('open_id')
    ? channels.includes('chat_id')
      ? 'open_id+chat_id'
      : 'open_id'
    : 'chat_id'
  return await finishOk(via, {
    channels: channels.join(','),
    wantDual: wantDual ? '1' : '0',
    ...(admin.openId
      ? {
          recipientOpenId: admin.openId.slice(0, 8) + '…',
          recipientSource: admin.source,
        }
      : {}),
    recipientChatId: chat.chatId.slice(0, 10) + '…',
    recipientChatSource: chat.source,
    ...(errors.length ? { channelErrors: errors.join('|') } : {}),
  })
}
