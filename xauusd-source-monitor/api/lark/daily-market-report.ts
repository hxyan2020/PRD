/**
 * GET/POST /api/lark/daily-market-report
 * - Vercel Cron every day **including Sat/Sun** 09:00 Asia/Shanghai (01:00 UTC)
 *   → group 24h market digest. Catch-up crons at 09:05 / 09:15 CST + cron-tick.
 * - No weekday gate — weekends use the same slot and the same handler.
 * - Manual: GET ?dry=1 preview; POST { force: true } re-send (desk token when set).
 * - Idempotent: without force, already-sent dayKey is skipped (cron AND manual) so
 *   verify/retry curls cannot double-push the morning card.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import {
  atOpenIdMarkdown,
  larkConfigured,
  resolveAdminOpenId,
  sendCardToChat,
  sendCardToOpenId,
} from './_lib/client.js'
import { allowCronOrDesk, isVercelCron, setCronRouteHeaders } from './_lib/cronAuth.js'
import { touchCronHeartbeat } from './_lib/cronHeartbeat.js'
import { claimPushOnce, releasePushClaim } from './_lib/dedupe.js'
import { readDurableJson, writeDurableJson } from './_lib/durableJson.js'
import {
  buildMarketCard,
  dailyMarketIntro,
  dailyMarketTitle,
  enrichDailyMarketWithAi,
  fetchMarketSnapshot,
  formatDaily24hMarketAnswerAsync,
  resolveDailyMarketLang,
  shanghaiDayKey,
} from './_lib/market.js'
import { shanghaiHm } from './_lib/oscillationAlert.js'

/** Target Feishu group for morning 24h digest — override with LARK_DAILY_MARKET_CHAT_ID. */
export const DEFAULT_DAILY_MARKET_CHAT_ID = 'oc_eb8eba24ff99a2c3ea3c9439750d65cd'

/** Morning push window (Asia/Shanghai): from 09:00 every day incl. weekends. */
export const DAILY_MARKET_START_HM =
  (process.env.LARK_DAILY_MARKET_START || '').trim() || '09:00'

/** Primary Vercel cron (UTC) — day-of-week `*` = Mon–Sun, same 09:00 CST. */
export const DAILY_MARKET_CRON_UTC = '0 1 * * *'

/** True once the 09:00 CST slot has opened (any weekday; idempotent via dayKey). */
export function isDailyMarketSlot(ts: number = Date.now()): boolean {
  // Intentionally no Sat/Sun skip — 早报 fires weekends at the same local time.
  return shanghaiHm(ts) >= DAILY_MARKET_START_HM
}

function resolveDailyChatId(reqChatId?: string): { chatId: string; source: string } {
  const fromReq = (reqChatId || '').trim()
  if (fromReq) return { chatId: fromReq, source: 'request' }
  const fromEnv = (process.env.LARK_DAILY_MARKET_CHAT_ID || '').trim()
  if (fromEnv) return { chatId: fromEnv, source: 'env' }
  return { chatId: DEFAULT_DAILY_MARKET_CHAT_ID, source: 'default' }
}

export const config = {
  maxDuration: 60,
}

const SENT_NAME = 'market-daily-sent.json'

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

export default async function handler(req: VercelRequest, res: VercelResponse) {
  setCronRouteHeaders(res)
  if (req.method === 'OPTIONS') return res.status(204).end()

  const cron = isVercelCron(req)
  if (!allowCronOrDesk(req)) return res.status(401).json({ error: 'Unauthorized' })

  if (req.method !== 'GET' && req.method !== 'POST') {
    return res.status(405).json({ error: 'GET or POST only' })
  }

  const q = req.query || {}
  const body = (req.body || {}) as {
    force?: boolean
    dry?: boolean
    /** Desk-only: deliver to Yan Haixiang DM instead of the risk group. */
    dm?: boolean
    toYan?: boolean
    chatId?: string
    lang?: string
  }
  const dry =
    String(q.dry || '') === '1' ||
    body.dry === true ||
    (req.method === 'GET' && !cron && String(q.send || '') !== '1')
  const force = body.force === true || String(q.force || '') === '1'
  // Private desk push — never used by cron; does not consume the group dayKey claim.
  const toYanDm =
    !cron &&
    (body.dm === true ||
      body.toYan === true ||
      String(q.dm || '') === '1' ||
      String(q.toYan || '') === '1')

  if (cron && !dry) {
    await touchCronHeartbeat('/api/lark/daily-market-report', {
      outcome: 'ok',
      reason: force ? 'invoke_force' : 'invoke',
    })
  }

  const now = Date.now()
  const dayKey = shanghaiDayKey(now)
  const chat = resolveDailyChatId(body.chatId || String(q.chatId || ''))
  const langHint = body.lang || String(q.lang || '')
  const pushClaimKey = `push:daily-market:${dayKey}`

  // Fast idempotency — before snapshot work — so cron + cron-tick cannot both build+send.
  // Yan DM desk pushes skip the group dayKey gate (they must not block the scheduled group card).
  if (!dry && !force && !toYanDm) {
    const sentEarly = await readSent()
    if (sentEarly[dayKey]) {
      await touchCronHeartbeat('/api/lark/daily-market-report', {
        status: 200,
        outcome: 'skipped',
        reason: 'already_sent_today',
      })
      return res.status(200).json({
        ok: true,
        skipped: true,
        reason: 'already_sent_today',
        dayKey,
        sentAt: sentEarly[dayKey],
        via: cron ? 'cron' : 'manual',
        stage: 'pre_fetch',
      })
    }
  }

  // Cron / cron-tick fan-out: do not fire before 09:00 Asia/Shanghai.
  if (cron && !force && !dry && !isDailyMarketSlot(now)) {
    await touchCronHeartbeat('/api/lark/daily-market-report', {
      status: 200,
      outcome: 'skipped',
      reason: 'before_daily_slot',
    })
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'before_daily_slot',
      dayKey,
      hm: shanghaiHm(now),
      startHm: DAILY_MARKET_START_HM,
      via: 'cron',
    })
  }

  let markdown = ''
  let card: Record<string, unknown>
  let adminOpenId = ''
  let adminSource = 'missing'
  let marketLang: 'en' | 'zh-Hans' | 'zh-Hant' = 'zh-Hans'
  let langSource = 'default_zh_hans'
  let aiUsed = false
  let aiReason: string | undefined
  try {
    const admin = await resolveAdminOpenId({ preferChatId: chat.chatId })
    adminOpenId = admin.openId
    adminSource = admin.source
    const resolvedLang = await resolveDailyMarketLang({
      chatId: chat.chatId,
      openId: adminOpenId,
      hint: langHint || null,
    })
    marketLang = resolvedLang.lang
    langSource = resolvedLang.source
    const at = atOpenIdMarkdown(adminOpenId)
    const baseSnap = await fetchMarketSnapshot()
    // LLM rewrite of TL;DR / Opp / Risk from live sources (meters tokens).
    const enriched = await enrichDailyMarketWithAi(baseSnap, marketLang)
    aiUsed = enriched.aiUsed
    aiReason = enriched.reason
    const snap = enriched.snap
    // Fresh snapshot; language follows user/chat (简体 ≠ 繁體 ≠ en).
    // Source links are 404-checked before cite (async).
    markdown = await formatDaily24hMarketAnswerAsync(snap, marketLang)
    card = await buildMarketCard({
      title: dailyMarketTitle(marketLang),
      snap,
      lang: marketLang,
      mode: 'daily',
      intro: dailyMarketIntro(marketLang, dayKey, at, {
        aiUsed,
        aiReason,
      }),
      template: 'wathet',
    })
  } catch (e) {
    return res.status(502).json({
      ok: false,
      error: e instanceof Error ? e.message : 'market fetch failed',
      dayKey,
      lang: marketLang,
      langSource,
    })
  }

  // dry=1 never posts (even when invoked with cron headers) — safe AI/token probe.
  if (dry) {
    if (cron) {
      await touchCronHeartbeat('/api/lark/daily-market-report', {
        status: 200,
        outcome: 'skipped',
        reason: aiUsed ? 'dry_ai' : `dry_rule:${aiReason || 'no_ai'}`,
      })
    }
    return res.status(200).json({
      ok: true,
      dry: true,
      dayKey,
      hm: shanghaiHm(now),
      startHm: DAILY_MARKET_START_HM,
      isDailySlot: isDailyMarketSlot(now),
      lang: marketLang,
      langSource,
      aiUsed,
      aiReason: aiReason || null,
      markdown,
      card,
      schedule:
        'Daily 09:00 Asia/Shanghai incl. weekends (cron: 0 1 * * * UTC + 09:05/09:15 catch-up; cron-tick)',
      chatId: chat.chatId,
      chatSource: chat.source,
      adminOpenId: adminOpenId ? adminOpenId.slice(0, 8) + '…' : null,
      adminSource,
      hasRealAt: Boolean(adminOpenId?.startsWith('ou_')),
      via: cron ? 'cron_dry' : 'manual_dry',
    })
  }

  if (!larkConfigured()) {
    return res.status(503).json({
      ok: false,
      error: 'LARK_APP_ID / LARK_APP_SECRET missing',
      dayKey,
      dryPreview: markdown,
    })
  }

  const sent = await readSent()
  // Skip for both cron and manual unless force=true — prevents double-push from
  // verify curls / accidental POST after a successful send the same day.
  // Yan DM desk pushes are exempt (separate from the scheduled group send).
  if (!force && !toYanDm && sent[dayKey]) {
    await touchCronHeartbeat('/api/lark/daily-market-report', {
      status: 200,
      outcome: 'skipped',
      reason: 'already_sent_today',
    })
    return res.status(200).json({
      ok: true,
      skipped: true,
      reason: 'already_sent_today',
      dayKey,
      sentAt: sent[dayKey],
      via: cron ? 'cron' : 'manual',
      stage: 'pre_send',
    })
  }

  // Cross-instance lock: Vercel cron + cron-tick + droplet can overlap after 09:00.
  if (!force && !toYanDm) {
    const claimed = await claimPushOnce(pushClaimKey, 26 * 3600_000)
    if (!claimed) {
      await touchCronHeartbeat('/api/lark/daily-market-report', {
        status: 200,
        outcome: 'skipped',
        reason: 'claim_held',
      })
      return res.status(200).json({
        ok: true,
        skipped: true,
        reason: 'claim_held',
        dayKey,
        via: cron ? 'cron' : 'manual',
        note: 'Another instance already claimed today’s daily push',
      })
    }
  }

  try {
    if (toYanDm) {
      const openId =
        adminOpenId ||
        (
          await resolveAdminOpenId({
            preferChatId: chat.chatId,
          })
        ).openId
      if (!openId?.startsWith('ou_')) {
        return res.status(503).json({
          ok: false,
          error: 'LARK_ADMIN_OPEN_ID / LARK_YAN_OPEN_ID missing for Yan DM',
          dayKey,
        })
      }
      await sendCardToOpenId(openId, card)
      await touchCronHeartbeat('/api/lark/daily-market-report', {
        status: 200,
        outcome: 'sent',
        reason: aiUsed ? 'yan_dm_ai' : `yan_dm_rule:${aiReason || 'no_ai'}`,
      })
      return res.status(200).json({
        ok: true,
        sent: true,
        dayKey,
        aiUsed,
        aiReason: aiReason || null,
        recipientOpenId: openId.slice(0, 8) + '…',
        via: 'yan_dm',
        note: 'Desk DM only — group dayKey / claim unchanged',
      })
    }

    // Always the risk group on schedule — even when LARK_YAN_ONLY_PUSH redirects
    // interactive replies to Yan DM. Chat 「每日早报」 stays preview-only.
    await sendCardToChat(chat.chatId, card, { allowGroup: true })
    const persisted = await markSent(dayKey)
    await touchCronHeartbeat('/api/lark/daily-market-report', {
      status: persisted ? 200 : 502,
      outcome: 'sent',
      reason: persisted
        ? aiUsed
          ? 'healthy_ai'
          : `healthy_rule:${aiReason || 'no_ai'}`
        : 'sent_but_blob_failed',
    })
    if (!persisted) {
      return res.status(502).json({
        ok: false,
        sent: true,
        error: 'daily_sent_state_blob_failed',
        dayKey,
      })
    }
    return res.status(200).json({
      ok: true,
      sent: true,
      dayKey,
      aiUsed,
      aiReason: aiReason || null,
      recipientChatId: chat.chatId.slice(0, 10) + '…',
      recipientSource: chat.source,
      via: 'chat_id',
    })
  } catch (e) {
    if (!force && !toYanDm) await releasePushClaim(pushClaimKey)
    await touchCronHeartbeat('/api/lark/daily-market-report', {
      status: 502,
      outcome: 'error',
      reason: e instanceof Error ? e.message : 'send failed',
    })
    return res.status(502).json({
      ok: false,
      error: e instanceof Error ? e.message : 'send failed',
      dayKey,
      chatId: chat.chatId,
      toYanDm,
    })
  }
}
