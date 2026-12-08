/**
 * Lark / Feishu event webhook — POST /api/lark/event
 *
 * Subscribe in Lark Developer Console:
 *   Event Request URL: https://vex-llm-proxy.vercel.app/api/lark/event
 *   Events: im.message.receive_v1, card.action.trigger
 *   Card Request URL (消息卡片请求网址): same URL (or /api/lark/card)
 *   — without Card Request URL, tapping buttons shows
 *     “Card callback isn't configured”. Investigation cards ship
 *     step / report / archive / review buttons that call this handler.
 *
 * Minimum secrets: LARK_APP_ID + LARK_APP_SECRET (set on Vercel).
 * Optional: LARK_VERIFICATION_TOKEN (recommended), LARK_BOT_OPEN_ID (auto-fetched).
 * Keep Encrypt Key OFF in Lark console (encrypt envelope not supported).
 *
 * Web SPA remains unchanged at / — this endpoint is additive.
 */
import type { VercelRequest, VercelResponse } from '@vercel/node'
import { waitUntil } from '@vercel/functions'
import {
  handleCardAction,
  handleMessage,
  peekGuideStepOptionLock,
  peekEndAskOptionLock,
  persistStartAnalysisStash,
} from './_lib/agent.js'
import {
  fetchUserDisplayName,
  isEncryptedEnvelope,
  larkConfigured,
  looksLikeAdminName,
  probeLarkConnection,
  rememberAdminOpenId,
  resolveBotOpenId,
  verifyToken,
} from './_lib/client.js'
import { plainCard } from './_lib/plain.js'
import { claimOnce, claimOnceDurable, dedupeKey } from './_lib/dedupe.js'
import { logInbound, readInbound } from './_lib/inboundLog.js'
import {
  isUnattendedAlertCard,
  looksLikeOurOutboundCard,
  parseIncomingEvent,
  shouldRespond,
} from './_lib/parse.js'
import { dispatchReplyWithTypingEffect, startTypingSession } from './_lib/typing.js'

const APP_ID = process.env.LARK_APP_ID || ''
const BOT_APPLINK_FEISHU = APP_ID
  ? `https://applink.feishu.cn/client/bot/open?appId=${APP_ID}`
  : ''
const BOT_APPLINK_LARK = APP_ID
  ? `https://applink.larksuite.com/client/bot/open?appId=${APP_ID}`
  : ''

export const config = {
  api: { bodyParser: true },
}

function readBody(req: VercelRequest): Record<string, unknown> {
  if (req.body && typeof req.body === 'object') return req.body as Record<string, unknown>
  if (typeof req.body === 'string') {
    try {
      return JSON.parse(req.body) as Record<string, unknown>
    } catch {
      return {}
    }
  }
  return {}
}

/**
 * Send outbound reply with typing indicator + progressive reveal.
 * Do NOT fall back from reply→sendChat after a successful first post (double-post risk).
 */
async function dispatchReply(
  messageId: string,
  chatId: string,
  reply: {
    text?: string
    card?: Record<string, unknown>
    followUpCards?: Record<string, unknown>[]
  },
): Promise<{ ok: boolean; via?: string; error?: string }> {
  const result = await dispatchReplyWithTypingEffect(messageId, chatId, reply)
  if (!result.ok) {
    console.error('[lark/dispatch] failed', result.error || 'unknown')
  }
  return result
}

/** Shared card-action path for event subscription + Card Request URL callbacks. */
async function handleCardActionRequest(
  _req: VercelRequest,
  res: VercelResponse,
  args: {
    header: Record<string, unknown>
    event: Record<string, unknown>
    eventType: string
  },
) {
  const operator = (args.event.operator || {}) as { open_id?: string }
  const action = (args.event.action || args.event) as {
    value?: Record<string, unknown> | string
    tag?: string
  }
  const context = (args.event.context || {}) as {
    open_message_id?: string
    open_chat_id?: string
  }
  // Legacy Card Request URL may put ids on the root event
  const openId =
    operator.open_id ||
    String(args.event.open_id || args.event.openId || 'unknown')
  const messageId =
    context.open_message_id ||
    String(args.event.open_message_id || args.event.openMessageId || '')
  let value: Record<string, unknown> = {}
  try {
    value =
      typeof action.value === 'string'
        ? (JSON.parse(action.value) as Record<string, unknown>)
        : (action.value as Record<string, unknown>) || {}
  } catch {
    value = {}
  }
  // Prefer context chat id; fall back to button-stashed chatId (gather → 开始分析).
  // Mutable: start_analysis stash may recover the real chatId before waitUntil.
  let chatId =
    context.open_chat_id ||
    String(
      args.event.open_chat_id ||
        args.event.openChatId ||
        args.event.chat_id ||
        value.chatId ||
        value.openChatId ||
        '',
    )
  // 生成报告 / 不生成报告 share one claim so the first tap wins before session lock persists.
  const actionForClaim = String(value.action || '')
  const endAskChoiceAction =
    actionForClaim === 'end_and_report' ||
    actionForClaim === 'end_without_report' ||
    actionForClaim === 'generate_report'
  const earlyToastLang = String(value.lang || 'zh-Hans')
  const key = dedupeKey(
    args.header,
    messageId,
    endAskChoiceAction
      ? `${messageId}:end_ask_choice:${String(value.incidentId || '')}`
      : `${messageId}:${actionForClaim}:${String(value.incidentId || '')}:${String(value.bar || '')}`,
  )
  // Claim before the response. end_investigation used to defer the claim so a retry
  // could redeliver the buttons, but the response already carries the card, so a
  // retry posted a second「结束排查」prompt.
  const crossInstanceClaim =
    /^new_alert_/.test(String(value.action || '')) ||
    String(value.action || '') === 'end_investigation' ||
    endAskChoiceAction
  const claimed = !key
    ? true
    : crossInstanceClaim
      ? await claimOnceDurable(key)
      : claimOnce(key)
  if (!claimed) {
    logInbound({
      at: new Date().toISOString(),
      kind: 'card_action',
      eventType: args.eventType,
      messageId,
      result: 'skipped:deduped',
    })
    // End-ask: prefer「结束选项已选过」over generic 已处理 when the first choice stuck.
    if (endAskChoiceAction) {
      try {
        const peek = await peekEndAskOptionLock({
          openId,
          chatId,
          value,
          chatType:
            String(value.chatType || '') === 'group' || String(value.chatType || '') === 'p2p'
              ? String(value.chatType)
              : 'p2p',
        })
        if (peek.locked) {
          return res.status(200).json({
            toast: investigationActionToast('end_ask_option_locked', earlyToastLang),
            ...(peek.reply.card ? { card: wrapCallbackCard(peek.reply.card) } : {}),
          })
        }
      } catch {
        /* fall through to generic ack */
      }
    }
    return res.status(200).json({
      toast: {
        type: 'info',
        content: '已处理',
        i18n: { zh_cn: '已处理', zh_hk: '已處理', zh_tw: '已處理', en_us: 'Already handled' },
      },
    })
  }

  // Market K-line interval switch — MUST ack Feishu within 3s (error 200341 on timeout).
  // Rebuild fetches OKX + hourly scan (often >3s); toast first, then delayed-update via
  // callback token (interactive/v1/card/update). Message PUT alone often leaves the
  // chart stuck on the old interval after a toast-only ack.
  const isKlineTf = String(value.action || '') === 'market_kline_tf'
  if (isKlineTf) {
    const bar = String(value.bar || '1H')
    // card.action.trigger → event.token; Card Request URL → body.token on event root
    const callbackToken = String(
      args.event.token || (args.event as { action_token?: string }).action_token || '',
    ).trim()
    waitUntil(
      (async () => {
        try {
          // Feishu: delayed update must run AFTER the toast HTTP response, not in parallel.
          await new Promise((r) => setTimeout(r, 150))
          const reply = await handleCardAction({
            openId,
            chatId,
            messageId,
            value,
            // Feishu p2p chats also use oc_ ids — never infer group from prefix.
            chatType:
              String(value.chatType || '') === 'group' || String(value.chatType || '') === 'p2p'
                ? String(value.chatType)
                : 'p2p',
          })
          if (!reply.card) {
            logInbound({
              at: new Date().toISOString(),
              kind: 'card_action',
              eventType: args.eventType,
              openId,
              chatId,
              messageId,
              result: 'fail:kline_tf_no_card',
            })
            return
          }
          const { updateCardByCallbackToken, updateMessageCard } = await import(
            './_lib/client.js'
          )
          let via = 'callback_token'
          if (callbackToken) {
            await updateCardByCallbackToken(callbackToken, reply.card, {
              openIds: openId.startsWith('ou_') ? [openId] : [],
            })
          } else if (messageId) {
            via = 'message_put_fallback'
            await updateMessageCard(messageId, reply.card)
          } else {
            logInbound({
              at: new Date().toISOString(),
              kind: 'card_action',
              eventType: args.eventType,
              openId,
              chatId,
              messageId,
              result: 'fail:kline_tf_no_token_or_message',
            })
            return
          }
          logInbound({
            at: new Date().toISOString(),
            kind: 'card_action',
            eventType: args.eventType,
            openId,
            chatId,
            messageId,
            result: `ok:kline_tf_async:${bar}:${via}`,
          })
        } catch (e) {
          logInbound({
            at: new Date().toISOString(),
            kind: 'card_action',
            eventType: args.eventType,
            error: e instanceof Error ? e.message : 'kline tf error',
            result: 'error:kline_tf_async',
          })
        }
      })(),
    )
    return res.status(200).json({
      toast: {
        type: 'info',
        content: `Switching to ${bar}…`,
        i18n: {
          zh_cn: `正在切换到 ${bar}…`,
          zh_hk: `正在切換到 ${bar}…`,
          zh_tw: `正在切換到 ${bar}…`,
          en_us: `Switching to ${bar}…`,
        },
      },
    })
  }

  const actionName = String(value.action || '')
  const callbackToken = String(
    args.event.token || (args.event as { action_token?: string }).action_token || '',
  ).trim()
  const toastLang = String(value.lang || 'zh-Hans')

  // 「开始分析」: Feishu error 200341 if card callback >3s. runInvestigation +
  // sending overview/step cards often exceeds that — toast-ack first (same as
  // K-line TF), after a fast durable stash of button alerts so waitUntil does
  // not race an empty session on another isolate.
  if (actionName === 'start_analysis') {
    try {
      const stashed = await persistStartAnalysisStash({
        openId,
        chatId,
        messageId,
        value,
        chatType:
          String(value.chatType || '') === 'group' || String(value.chatType || '') === 'p2p'
            ? String(value.chatType)
            : 'p2p',
      })
      if (stashed.chatId && !chatId) chatId = stashed.chatId
      logInbound({
        at: new Date().toISOString(),
        kind: 'card_action',
        eventType: args.eventType,
        openId,
        chatId,
        messageId,
        result: `start_analysis:stash:hasAlerts=${stashed.hasAlerts}:alerts=${Array.isArray(value.alerts) ? value.alerts.length : 0}`,
      })
    } catch (e) {
      logInbound({
        at: new Date().toISOString(),
        kind: 'card_action',
        eventType: args.eventType,
        error: e instanceof Error ? e.message : 'start_analysis stash error',
        result: 'error:start_analysis_stash',
      })
      return res.status(200).json({
        toast: {
          type: 'error',
          content: toastLang.startsWith('zh')
            ? '开始分析失败，请再试一次'
            : 'Start analysis failed — tap again',
          i18n: {
            zh_cn: '开始分析失败，请再试一次',
            zh_hk: '開始分析失敗，請再試一次',
            zh_tw: '開始分析失敗，請再試一次',
            en_us: 'Start analysis failed — tap again',
          },
        },
      })
    }
    // Fall through to toast + waitUntil multi-card dispatch below.
  }

  // 「结束排查」: Feishu error 200341 if callback >3s; error **200672** if the
  // sync response embeds a bare card JSON (must be `{ type:"raw", data }`).
  // The wrapped card in this response is the only delivery. waitUntil only
  // updates the session — a second send was a duplicate prompt.
  if (actionName === 'end_investigation') {
    const endLang: 'zh-Hans' | 'zh-Hant' | 'en' =
      toastLang === 'zh-Hant' || toastLang === 'en'
        ? toastLang
        : 'zh-Hans'
    const endChatType =
      String(value.chatType || '') === 'group' || String(value.chatType || '') === 'p2p'
        ? String(value.chatType)
        : 'p2p'
    // Sync card build only — no durable session / outbound API on the hot path.
    const { investigationEndAskReportCard } = await import('./_lib/cards.js')
    const askCard = investigationEndAskReportCard({
      lang: endLang,
      incidentId: String(value.incidentId || ''),
      stepId: String(value.stepId || ''),
      chatId,
      chatType: endChatType,
    })
    waitUntil(
      (async () => {
        // Session bookkeeping only. The ask-report card is already in the HTTP
        // response; posting it again made a second「结束排查」bubble.
        try {
          await handleCardAction({
            openId,
            chatId,
            messageId,
            value,
            chatType: endChatType === 'group' || endChatType === 'p2p' ? endChatType : 'p2p',
          })
          logInbound({
            at: new Date().toISOString(),
            kind: 'card_action',
            eventType: args.eventType,
            openId,
            chatId,
            messageId,
            result: 'ok:end_investigation:session_only',
          })
        } catch (e) {
          logInbound({
            at: new Date().toISOString(),
            kind: 'card_action',
            eventType: args.eventType,
            error: e instanceof Error ? e.message : 'end_investigation error',
            result: 'error:end_investigation_async',
          })
        }
      })(),
    )
    logInbound({
      at: new Date().toISOString(),
      kind: 'card_action',
      eventType: args.eventType,
      openId,
      chatId,
      messageId,
      result: 'ok:end_investigation:toast_ack',
    })
    // Toast + correctly wrapped card (bare `card: askCard` → Feishu 200672).
    return res.status(200).json({
      toast: investigationActionToast('end_investigation', toastLang),
      card: wrapCallbackCard(askCard),
    })
  }

  // Step option already used (Done/Skip/补充/升级 on same step / stale card).
  // Peek before success toast so operators don't see「已完成，进入下一步」then a reject.
  if (
    actionName === 'guide_step_done' ||
    actionName === 'step_done' ||
    actionName === 'guide_step_skip' ||
    actionName === 'guide_step_supplement' ||
    actionName === 'guide_step_escalate'
  ) {
    try {
      const peek = await peekGuideStepOptionLock({
        openId,
        chatId,
        value,
        chatType:
          String(value.chatType || '') === 'group' || String(value.chatType || '') === 'p2p'
            ? String(value.chatType)
            : 'p2p',
      })
      if (peek.locked) {
        const { updateCardByCallbackToken, sendCardToChat, sendCardToOpenId } =
          await import('./_lib/client.js')
        const card = peek.reply.card
        if (card) {
          try {
            if (callbackToken) {
              waitUntil(
                updateCardByCallbackToken(callbackToken, card, {
                  openIds: openId.startsWith('ou_') ? [openId] : [],
                }).catch(() => undefined),
              )
            } else if (chatId) {
              waitUntil(sendCardToChat(chatId, card).catch(() => undefined))
            } else if (openId.startsWith('ou_')) {
              waitUntil(sendCardToOpenId(openId, card).catch(() => undefined))
            }
          } catch {
            /* toast still carries the forbid copy */
          }
        }
        logInbound({
          at: new Date().toISOString(),
          kind: 'card_action',
          eventType: args.eventType,
          openId,
          chatId,
          messageId,
          result: `ok:guide_step_locked:${peek.reason}`,
        })
        return res.status(200).json({
          toast: investigationActionToast('guide_step_option_locked', toastLang),
          // Bare card JSON → Feishu 200672; wrap for card.action.trigger.
          ...(card ? { card: wrapCallbackCard(card) } : {}),
        })
      }
    } catch (e) {
      logInbound({
        at: new Date().toISOString(),
        kind: 'card_action',
        eventType: args.eventType,
        error: e instanceof Error ? e.message : 'guide_step_lock_peek error',
        result: 'error:guide_step_lock_peek',
      })
      // Fall through — handler still enforces the lock.
    }
  }

  // 「结束排查」ask card: 生成报告 / 不生成报告 — only one choice sticks.
  if (actionName === 'end_and_report' || actionName === 'end_without_report' || actionName === 'generate_report') {
    try {
      const peek = await peekEndAskOptionLock({
        openId,
        chatId,
        value,
        chatType:
          String(value.chatType || '') === 'group' || String(value.chatType || '') === 'p2p'
            ? String(value.chatType)
            : 'p2p',
      })
      if (peek.locked) {
        const { updateCardByCallbackToken, sendCardToChat, sendCardToOpenId } =
          await import('./_lib/client.js')
        const card = peek.reply.card
        if (card) {
          try {
            if (callbackToken) {
              waitUntil(
                updateCardByCallbackToken(callbackToken, card, {
                  openIds: openId.startsWith('ou_') ? [openId] : [],
                }).catch(() => undefined),
              )
            } else if (chatId) {
              waitUntil(sendCardToChat(chatId, card).catch(() => undefined))
            } else if (openId.startsWith('ou_')) {
              waitUntil(sendCardToOpenId(openId, card).catch(() => undefined))
            }
          } catch {
            /* toast still carries the forbid copy */
          }
        }
        logInbound({
          at: new Date().toISOString(),
          kind: 'card_action',
          eventType: args.eventType,
          openId,
          chatId,
          messageId,
          result: 'ok:end_ask_locked',
        })
        return res.status(200).json({
          toast: investigationActionToast('end_ask_option_locked', toastLang),
          ...(card ? { card: wrapCallbackCard(card) } : {}),
        })
      }
    } catch (e) {
      logInbound({
        at: new Date().toISOString(),
        kind: 'card_action',
        eventType: args.eventType,
        error: e instanceof Error ? e.message : 'end_ask_lock_peek error',
        result: 'error:end_ask_lock_peek',
      })
    }
  }

  // Nudge「知道了」must durable-ack BEFORE toast — waitUntil alone raced cron
  // when Blob writes failed silently and state lived only in /tmp.
  const isNudgeAck = actionName === 'alert_nudge_ack'
  if (isNudgeAck) {
    try {
      const reply = await handleCardAction({
        openId,
        chatId,
        messageId,
        value,
        chatType:
          String(value.chatType || '') === 'group' || String(value.chatType || '') === 'p2p'
            ? String(value.chatType)
            : 'p2p',
      })
      if (messageId || chatId) {
        waitUntil(dispatchReply(messageId, chatId, reply).then(() => undefined))
      }
      logInbound({
        at: new Date().toISOString(),
        kind: 'card_action',
        eventType: args.eventType,
        openId,
        chatId,
        messageId,
        result: 'ok:nudge_ack_sync',
      })
      return res.status(200).json({
        toast: {
          type: 'success',
          content: '已停止提醒',
          i18n: { zh_cn: '已停止提醒', zh_hk: '已停止提醒', en_us: 'Stopped' },
        },
      })
    } catch (e) {
      logInbound({
        at: new Date().toISOString(),
        kind: 'card_action',
        eventType: args.eventType,
        error: e instanceof Error ? e.message : 'nudge ack error',
        result: 'error',
      })
      return res.status(200).json({
        toast: {
          type: 'error',
          content: '停止失败，请回复：知道了',
          i18n: { zh_cn: '停止失败，请回复：知道了', zh_hk: '停止失敗，請回覆：知道了', en_us: 'Reply 知道了' },
        },
      })
    }
  }

  // Same pattern as K-line TF: toast within 3s, then delayed update via callback
  // token. replyCard on the interactive message often fails after toast-only ack
  // (operator saw「已处理」but never got the next step card).
  waitUntil(
    (async () => {
      const typing = startTypingSession(messageId)
      try {
        // Let the toast HTTP response flush before delayed card update.
        await new Promise((r) => setTimeout(r, 150))
        let reply = await handleCardAction({
          openId,
          chatId,
          messageId,
          value,
          chatType:
          String(value.chatType || '') === 'group' || String(value.chatType || '') === 'p2p'
            ? String(value.chatType)
            : 'p2p',
        })
        await typing.stop()
        const { updateCardByCallbackToken, sendCardToChat, sendCardToOpenId } =
          await import('./_lib/client.js')
        const { simpleCard } = await import('./_lib/cards.js')
        // Callback-token update needs a card; wrap bare text so every tap updates UI.
        if (reply && !reply.card && reply.text) {
          reply = {
            ...reply,
            card: simpleCard('VE Risk Copilot', reply.text, 'wathet'),
          }
        }
        let dispatched: { ok: boolean; via?: string; error?: string } = { ok: false }
        const multiCard = Boolean(reply?.card && reply.followUpCards?.length)

        const sendNew = async (card: Record<string, unknown>) => {
          if (chatId) {
            await sendCardToChat(chatId, card)
            return
          }
          if (openId.startsWith('ou_')) {
            await sendCardToOpenId(openId, card)
            return
          }
          throw new Error('no chatId or openId for card send')
        }

        // Multi-card (排查总览 → 步骤): always post as NEW messages in order.
        // Do not replace the gather/button card with the overview alone — that
        // hid the “总分析” bubble before the step card on some clients.
        if (multiCard && reply?.card) {
          try {
            if (callbackToken && actionName === 'start_analysis') {
              try {
                await updateCardByCallbackToken(
                  callbackToken,
                  simpleCard(
                    'VE Risk Copilot',
                    '✅ 已开始分析 / Analysis started — 下方：**排查总览** → **第 1 步**',
                    'green',
                  ),
                  { openIds: openId.startsWith('ou_') ? [openId] : [] },
                )
              } catch {
                /* non-fatal — still send overview + step */
              }
            }
            await sendNew(reply.card)
            for (const c of reply.followUpCards || []) await sendNew(c)
            dispatched = { ok: true, via: 'new_messages_overview_then_step' }
          } catch (e) {
            dispatched = {
              ok: false,
              error: e instanceof Error ? e.message : 'multi_card_send_failed',
            }
          }
        } else if (reply?.card && callbackToken) {
          try {
            await updateCardByCallbackToken(callbackToken, reply.card, {
              openIds: openId.startsWith('ou_') ? [openId] : [],
            })
            dispatched = { ok: true, via: 'callback_token' }
          } catch (e) {
            dispatched = {
              ok: false,
              error: e instanceof Error ? e.message : 'callback_token_failed',
            }
          }
        }
        if (!dispatched.ok && (messageId || chatId || openId.startsWith('ou_'))) {
          const fallback = await dispatchReply(messageId, chatId, reply || {})
          if (fallback.ok) {
            dispatched = fallback
          } else if (!chatId && openId.startsWith('ou_') && reply?.card) {
            try {
              await sendCardToOpenId(openId, reply.card)
              if (reply.followUpCards?.length) {
                for (const c of reply.followUpCards) await sendCardToOpenId(openId, c)
              }
              dispatched = { ok: true, via: 'open_id_fallback' }
            } catch (e) {
              dispatched = {
                ok: false,
                error:
                  fallback.error ||
                  (e instanceof Error ? e.message : 'open_id_fallback_failed'),
              }
            }
          } else {
            dispatched = fallback
          }
        }
        logInbound({
          at: new Date().toISOString(),
          kind: 'card_action',
          eventType: args.eventType,
          openId,
          chatId,
          messageId,
          result: dispatched.ok
            ? `ok:${dispatched.via}`
            : `fail:${dispatched.error || 'no_dispatch'}`,
        })
      } catch (e) {
        await typing.stop()
        logInbound({
          at: new Date().toISOString(),
          kind: 'card_action',
          eventType: args.eventType,
          error: e instanceof Error ? e.message : 'card error',
          result: 'error',
        })
      }
    })(),
  )
  // Feishu expects a toast (or card) on card callback — not only {ok:true}.
  // Per-action copy so every investigation tap shows the right feedback.
  return res.status(200).json({ toast: investigationActionToast(actionName, toastLang) })
}

/**
 * Feishu card.action.trigger response `card` must be `{ type: "raw", data }` —
 * returning a bare header/elements object yields client error **200672** while
 * waitUntil work may still succeed (operators see error toast + correct next card).
 */
export function wrapCallbackCard(card: Record<string, unknown>): {
  type: 'raw'
  data: Record<string, unknown>
} {
  return { type: 'raw', data: plainCard(card) }
}

/**
 * Immediate toast for investigation (and related) card buttons.
 * `content` follows the user's language (button/session lang); i18n covers clients that pick locale.
 */
export function investigationActionToast(
  action: string,
  langHint = 'zh-Hans',
): {
  type: string
  content: string
  i18n: Record<string, string>
} {
  const zh = langHint.startsWith('zh')
  const hant = langHint === 'zh-Hant' || langHint === 'zh-HK' || langHint === 'zh-TW'
  const pick = (hans: string, hantText: string, en: string) =>
    zh ? (hant ? hantText : hans) : en
  switch (action) {
    case 'guide_step_done':
    case 'step_done':
      return {
        type: 'success',
        content: pick('已完成，进入下一步', '已完成，進入下一步', 'Done — next step'),
        i18n: {
          zh_cn: '已完成，进入下一步',
          zh_hk: '已完成，進入下一步',
          zh_tw: '已完成，進入下一步',
          en_us: 'Done — next step',
        },
      }
    case 'guide_step_skip':
      return {
        type: 'info',
        content: pick('已跳过／请说明原因', '已跳過／請說明原因', 'Skip received'),
        i18n: {
          zh_cn: '已跳过／请说明原因',
          zh_hk: '已跳過／請說明原因',
          zh_tw: '已跳過／請說明原因',
          en_us: 'Skip received',
        },
      }
    case 'guide_step_escalate':
      return {
        type: 'info',
        content: pick('已升级等待反馈', '已升級等待反饋', 'Escalated — awaiting feedback'),
        i18n: {
          zh_cn: '已升级等待反馈',
          zh_hk: '已升級等待反饋',
          zh_tw: '已升級等待反饋',
          en_us: 'Escalated — awaiting feedback',
        },
      }
    case 'escalatee_add_evidence':
      return {
        type: 'info',
        content: pick('请回复补充证据', '請回覆補充證據', 'Reply with evidence'),
        i18n: {
          zh_cn: '请回复补充证据',
          zh_hk: '請回覆補充證據',
          zh_tw: '請回覆補充證據',
          en_us: 'Reply with evidence',
        },
      }
    case 'escalatee_next_step':
      return {
        type: 'success',
        content: pick('已进入下一步', '已進入下一步', 'Next step'),
        i18n: {
          zh_cn: '已进入下一步',
          zh_hk: '已進入下一步',
          zh_tw: '已進入下一步',
          en_us: 'Next step',
        },
      }
    case 'escalatee_close':
      return {
        type: 'info',
        content: pick('已发起结束排查', '已發起結束排查', 'Closing case'),
        i18n: {
          zh_cn: '已发起结束排查',
          zh_hk: '已發起結束排查',
          zh_tw: '已發起結束排查',
          en_us: 'Closing case',
        },
      }
    case 'escalatee_revert':
      return {
        type: 'success',
        content: pick('已交回升级方', '已交回升級方', 'Handed back'),
        i18n: {
          zh_cn: '已交回升级方',
          zh_hk: '已交回升級方',
          zh_tw: '已交回升級方',
          en_us: 'Handed back',
        },
      }
    case 'guide_step_supplement':
      return {
        type: 'info',
        content: pick('请回复补充信息', '請回覆補充資訊', 'Add info — reply with evidence'),
        i18n: {
          zh_cn: '请回复补充信息',
          zh_hk: '請回覆補充資訊',
          zh_tw: '請回覆補充資訊',
          en_us: 'Add info — reply with evidence',
        },
      }
    case 'guide_step_supplement_done':
      return {
        type: 'success',
        content: pick('补充收集完成', '補充收集完成', 'Supplement collection done'),
        i18n: {
          zh_cn: '补充收集完成',
          zh_hk: '補充收集完成',
          zh_tw: '補充收集完成',
          en_us: 'Supplement collection done',
        },
      }
    case 'end_ask_option_locked':
      return {
        type: 'info',
        content: pick('结束选项已选过', '結束選項已選過', 'End option already used'),
        i18n: {
          zh_cn: '结束选项已选过',
          zh_hk: '結束選項已選過',
          zh_tw: '結束選項已選過',
          en_us: 'End option already used',
        },
      }
    case 'guide_step_option_locked':
      return {
        type: 'error',
        content: pick(
          '本步已选过操作，请用最新卡片',
          '本步已選過操作，請用最新卡片',
          'Step already used — use the latest card',
        ),
        i18n: {
          zh_cn: '本步已选过操作，请用最新卡片',
          zh_hk: '本步已選過操作，請用最新卡片',
          zh_tw: '本步已選過操作，請用最新卡片',
          en_us: 'Step already used — use the latest card',
        },
      }
    case 'guide_step_cancel_await':
      return {
        type: 'success',
        content: pick('已返回步骤选项', '已返回步驟選項', 'Back to step options'),
        i18n: {
          zh_cn: '已返回步骤选项',
          zh_hk: '已返回步驟選項',
          zh_tw: '已返回步驟選項',
          en_us: 'Back to step options',
        },
      }
    case 'end_investigation':
      return {
        type: 'info',
        content: pick('请选择是否生成报告', '請選擇是否生成報告', 'Choose whether to generate a report'),
        i18n: {
          zh_cn: '请选择是否生成报告',
          zh_hk: '請選擇是否生成報告',
          zh_tw: '請選擇是否生成報告',
          en_us: 'Choose whether to generate a report',
        },
      }
    case 'end_and_report':
    case 'generate_report':
      return {
        type: 'success',
        content: pick('正在生成排查报告', '正在生成排查報告', 'Generating report…'),
        i18n: {
          zh_cn: '正在生成排查报告',
          zh_hk: '正在生成排查報告',
          zh_tw: '正在生成排查報告',
          en_us: 'Generating report…',
        },
      }
    case 'end_without_report':
      return {
        type: 'success',
        content: pick('已结束（无报告）', '已結束（無報告）', 'Ended without report'),
        i18n: {
          zh_cn: '已结束（无报告）',
          zh_hk: '已結束（無報告）',
          zh_tw: '已結束（無報告）',
          en_us: 'Ended without report',
        },
      }
    case 'start_analysis':
      return {
        type: 'success',
        content: pick('开始分析', '開始分析', 'Starting analysis'),
        i18n: {
          zh_cn: '开始分析',
          zh_hk: '開始分析',
          zh_tw: '開始分析',
          en_us: 'Starting analysis',
        },
      }
    case 'new_alert_replace_confirm':
      return {
        type: 'info',
        content: pick('结束本案并采集新告警', '結束本案並採集新告警', 'Ending case — gathering new alert'),
        i18n: {
          zh_cn: '结束本案并采集新告警',
          zh_hk: '結束本案並採集新告警',
          zh_tw: '結束本案並採集新告警',
          en_us: 'Ending case — gathering new alert',
        },
      }
    case 'new_alert_as_supplement':
      return {
        type: 'info',
        content: pick('已记入本步补充', '已記入本步補充', 'Added as step supplement'),
        i18n: {
          zh_cn: '已记入本步补充',
          zh_hk: '已記入本步補充',
          zh_tw: '已記入本步補充',
          en_us: 'Added as step supplement',
        },
      }
    case 'new_alert_replace_cancel':
      return {
        type: 'info',
        content: pick('已取消，继续当前排查', '已取消，繼續當前排查', 'Cancelled — continue current case'),
        i18n: {
          zh_cn: '已取消，继续当前排查',
          zh_hk: '已取消，繼續當前排查',
          zh_tw: '已取消，繼續當前排查',
          en_us: 'Cancelled — continue current case',
        },
      }
    case 'set_risk_verdict':
      return {
        type: 'success',
        content: pick('判定已保存', '判定已保存', 'Verdict saved'),
        i18n: {
          zh_cn: '判定已保存',
          zh_hk: '判定已保存',
          zh_tw: '判定已保存',
          en_us: 'Verdict saved',
        },
      }
    case 'archive':
      return {
        type: 'success',
        content: pick('已归档', '已歸檔', 'Archived'),
        i18n: {
          zh_cn: '已归档',
          zh_hk: '已歸檔',
          zh_tw: '已歸檔',
          en_us: 'Archived',
        },
      }
    case 'open_incident':
      return {
        type: 'info',
        content: pick('打开报告', '打開報告', 'Opening report'),
        i18n: {
          zh_cn: '打开报告',
          zh_hk: '打開報告',
          zh_tw: '打開報告',
          en_us: 'Opening report',
        },
      }
    case 'review_expand':
      return {
        type: 'info',
        content: pick('更新复盘视图', '更新複盤視圖', 'Updating review'),
        i18n: {
          zh_cn: '更新复盘视图',
          zh_hk: '更新複盤視圖',
          zh_tw: '更新複盤視圖',
          en_us: 'Updating review',
        },
      }
    case 'incident_expand':
      return {
        type: 'info',
        content: pick('更新报告视图', '更新報告視圖', 'Updating report'),
        i18n: {
          zh_cn: '更新报告视图',
          zh_hk: '更新報告視圖',
          zh_tw: '更新報告視圖',
          en_us: 'Updating report',
        },
      }
    case 'review':
      return {
        type: 'info',
        content: pick('打开复盘', '打開複盤', 'Opening review'),
        i18n: {
          zh_cn: '打开复盘',
          zh_hk: '打開複盤',
          zh_tw: '打開複盤',
          en_us: 'Opening review',
        },
      }
    case 'weekly_opt_toggle':
      return {
        type: 'info',
        content: pick('已更新勾选', '已更新勾選', 'Selection updated'),
        i18n: {
          zh_cn: '已更新勾选',
          zh_hk: '已更新勾選',
          zh_tw: '已更新勾選',
          en_us: 'Selection updated',
        },
      }
    case 'weekly_opt_accept':
    case 'weekly_opt_accept_selected':
    case 'weekly_opt_accept_all':
      return {
        type: 'success',
        content: pick('已采纳并记入日志', '已採納並記入日誌', 'Accepted & logged'),
        i18n: {
          zh_cn: '已采纳并记入日志',
          zh_hk: '已採納並記入日誌',
          zh_tw: '已採納並記入日誌',
          en_us: 'Accepted & logged',
        },
      }
    case 'weekly_opt_log':
      return {
        type: 'info',
        content: pick('打开采纳日志', '打開採納日誌', 'Opening accept log'),
        i18n: {
          zh_cn: '打开采纳日志',
          zh_hk: '打開採納日誌',
          zh_tw: '打開採納日誌',
          en_us: 'Opening accept log',
        },
      }
    case 'admin_console_refresh':
      return {
        type: 'success',
        content: pick('刷新控制台', '刷新控制台', 'Refreshing console'),
        i18n: {
          zh_cn: '刷新控制台',
          zh_hk: '刷新控制台',
          zh_tw: '刷新控制台',
          en_us: 'Refreshing console',
        },
      }
    case 'admin_console_cron':
      return {
        type: 'info',
        content: pick('打开 Cron 健康', '打開 Cron 健康', 'Opening cron health'),
        i18n: {
          zh_cn: '打开 Cron 健康',
          zh_hk: '打開 Cron 健康',
          zh_tw: '打開 Cron 健康',
          en_us: 'Opening cron health',
        },
      }
    case 'admin_console_token':
      return {
        type: 'info',
        content: pick('打开 Token 用量', '打開 Token 用量', 'Opening token usage'),
        i18n: {
          zh_cn: '打开 Token 用量',
          zh_hk: '打開 Token 用量',
          zh_tw: '打開 Token 用量',
          en_us: 'Opening token usage',
        },
      }
    case 'admin_console_queue':
      return {
        type: 'info',
        content: pick('打开待审批', '打開待審批', 'Opening submissions'),
        i18n: {
          zh_cn: '打开待审批',
          zh_hk: '打開待審批',
          zh_tw: '打開待審批',
          en_us: 'Opening submissions',
        },
      }
    case 'alert_nudge_ack':
      return {
        type: 'success',
        content: pick('已停止提醒', '已停止提醒', 'Stopped'),
        i18n: {
          zh_cn: '已停止提醒',
          zh_hk: '已停止提醒',
          zh_tw: '已停止提醒',
          en_us: 'Stopped',
        },
      }
    default:
      return {
        type: 'success',
        content: pick('已处理', '已處理', 'Done'),
        i18n: { zh_cn: '已处理', zh_hk: '已處理', zh_tw: '已處理', en_us: 'Done' },
      }
  }
}

export default async function handler(req: VercelRequest, res: VercelResponse) {
  if (req.method === 'GET') {
    const probe = await probeLarkConnection()
    const secretsOk = larkConfigured()
    const recent = readInbound(15)
    const eventsSeen = recent.length > 0
    const chatReady = probe.tokenOk && (probe.chatCount > 0 || eventsSeen)
    return res.status(200).json({
      ok: true,
      service: 've-lark-risk-bot',
      larkConfigured: secretsOk,
      hasOpenAI: Boolean(process.env.OPENAI_API_KEY),
      hasVerificationToken: Boolean(process.env.LARK_VERIFICATION_TOKEN),
      hasEncryptKey: Boolean(process.env.LARK_ENCRYPT_KEY),
      encryptSupported: false,
      readyForConversation: secretsOk && probe.tokenOk,
      chatReady,
      eventsDelivered: eventsSeen,
      recentInbound: recent,
      missingSecrets: [
        !process.env.LARK_APP_ID ? 'LARK_APP_ID' : '',
        !process.env.LARK_APP_SECRET ? 'LARK_APP_SECRET' : '',
      ].filter(Boolean),
      bot: {
        name: probe.botName || null,
        openId: probe.botOpenId || process.env.LARK_BOT_OPEN_ID || null,
        tokenOk: probe.tokenOk,
        chatCount: probe.chatCount,
        chatNames: probe.chatNames,
        error: probe.error || null,
        openDmFeishu: BOT_APPLINK_FEISHU || null,
        openDmLark: BOT_APPLINK_LARK || null,
      },
      webhook: 'https://vex-llm-proxy.vercel.app/api/lark/event',
      endpoints: {
        event: '/api/lark/event',
        incidents: '/api/lark/incidents',
      },
      web: 'https://vex-llm-proxy.vercel.app/',
      nextStep: !secretsOk
        ? 'Set LARK_APP_ID + LARK_APP_SECRET on Vercel.'
        : !probe.tokenOk
          ? `Lark token failed: ${probe.error || 'check App ID/Secret'}`
          : !eventsSeen
            ? 'CRITICAL: No Lark events have hit this webhook. In Developer Console → Event Subscription: choose “Send to developer server” (NOT long connection), set Request URL to https://vex-llm-proxy.vercel.app/api/lark/event, pass verification, Keep Encrypt Key OFF, subscribe im.message.receive_v1, then save & publish. Message the bot again.'
            : 'Events are arriving. @ the bot in a group or message it in DM.',
    })
  }

  if (req.method !== 'POST') return res.status(405).json({ error: 'POST only' })

  const body = readBody(req)
  logInbound({
    at: new Date().toISOString(),
    kind: 'post_raw',
    eventType: String((body.header as { event_type?: string } | undefined)?.event_type || body.type || ''),
    textPreview: body.encrypt ? '[encrypted]' : body.challenge ? '[challenge]' : undefined,
  })

  if (isEncryptedEnvelope(body)) {
    logInbound({
      at: new Date().toISOString(),
      kind: 'encrypt_rejected',
      result: 'need_encrypt_off',
    })
    return res.status(200).json({
      ok: false,
      error:
        'Encrypted Lark event received, but decrypt is not enabled. In Lark Developer Console → Event Subscription, turn Encrypt Key OFF (or leave empty), then re-save the Request URL.',
    })
  }

  // Resolve bot open_id before parse so group @ matching is precise (not "any @").
  if (larkConfigured()) {
    try {
      const id = await resolveBotOpenId()
      if (id) process.env.LARK_BOT_OPEN_ID = id
    } catch {
      /* soft-fail — parse falls back to bot display-name match */
    }
  }

  // URL verification (challenge)
  if (body.type === 'url_verification' || body.challenge) {
    const token = String(body.token || '')
    if (!verifyToken(token || undefined) && process.env.LARK_VERIFICATION_TOKEN) {
      logInbound({ at: new Date().toISOString(), kind: 'challenge_reject', result: 'bad_token' })
      return res.status(401).json({ error: 'invalid verification token' })
    }
    logInbound({ at: new Date().toISOString(), kind: 'challenge_ok', result: 'verified' })
    return res.status(200).json({ challenge: body.challenge })
  }

  // Schema 2.0 envelope
  const header = (body.header || {}) as Record<string, unknown>
  const eventType = String(header.event_type || body.type || '')
  const token = String(header.token || body.token || '')
  if (process.env.LARK_VERIFICATION_TOKEN && !verifyToken(token)) {
    logInbound({ at: new Date().toISOString(), kind: 'auth_reject', eventType, result: 'bad_token' })
    return res.status(401).json({ error: 'invalid verification token' })
  }

  // Ack 200 fast (Lark retries on slow/non-2xx → duplicate replies). Heavy work via waitUntil.
  try {
    if (eventType === 'im.message.receive_v1' || body.event) {
      const event = (body.event || body) as Record<string, unknown>

      // Card action (schema 2.0 event subscription)
      if (eventType === 'card.action.trigger') {
        return handleCardActionRequest(req, res, {
          header,
          event,
          eventType,
        })
      }

      if (eventType === 'im.message.receive_v1' || (event as { message?: unknown }).message) {
        const msg = parseIncomingEvent(event)
        if (!msg) {
          logInbound({
            at: new Date().toISOString(),
            kind: 'message',
            eventType,
            result: 'skipped:parse_or_bot',
          })
          return res.status(200).json({ ok: true, skipped: 'parse_or_bot' })
        }
        const key = dedupeKey(header, msg.messageId)
        if (key && !(await claimOnceDurable(key))) {
          logInbound({
            at: new Date().toISOString(),
            kind: 'message',
            eventType,
            messageId: msg.messageId,
            chatId: msg.chatId,
            openId: msg.openId,
            textPreview: msg.text.slice(0, 80),
            result: 'skipped:deduped',
          })
          return res.status(200).json({ ok: true, deduped: true })
        }
        // Also claim event_id so mixed-key retries collapse when message_id was missing once.
        const eventId = String(header.event_id || '').trim()
        if (eventId && key.startsWith('msg:')) void claimOnceDurable(`evt:${eventId}`)
        const { applyGroupNudgeGate } = await import('./_lib/alertNudge.js')
        const nudgeAckInGroup = await applyGroupNudgeGate(msg)
        if (!nudgeAckInGroup && !shouldRespond(msg)) {
          logInbound({
            at: new Date().toISOString(),
            kind: 'message',
            eventType,
            chatType: msg.chatType,
            chatId: msg.chatId,
            openId: msg.openId,
            textPreview: msg.text.slice(0, 80),
            result: 'skipped:no_mention',
          })
          return res.status(200).json({ ok: true, skipped: 'no_mention' })
        }
        if (!larkConfigured()) {
          logInbound({
            at: new Date().toISOString(),
            kind: 'message',
            eventType,
            result: 'fail:not_configured',
          })
          return res.status(200).json({
            ok: false,
            error: 'LARK_APP_ID / LARK_APP_SECRET not configured on host',
          })
        }
        waitUntil(
          (async () => {
            const typing = startTypingSession(msg.messageId)
            try {
              // Learn Yan’s open_id when he messages (name match) so cron can DM without env
              if (msg.openId && msg.openId !== 'unknown') {
                try {
                  const nm = await fetchUserDisplayName(msg.openId)
                  if (looksLikeAdminName(nm)) rememberAdminOpenId(msg.openId, 'inbound_name')
                } catch {
                  /* ignore */
                }
              }
              const reply = await handleMessage(msg)
              await typing.stop()
              const dispatched = reply
                ? await dispatchReply(msg.messageId, msg.chatId, reply)
                : { ok: false, error: 'null_reply' }
              logInbound({
                at: new Date().toISOString(),
                kind: 'message',
                eventType,
                chatType: msg.chatType,
                chatId: msg.chatId,
                openId: msg.openId,
                messageId: msg.messageId,
                textPreview: msg.text.slice(0, 80),
                result: dispatched.ok
                  ? `ok:${dispatched.via}`
                  : `fail:${dispatched.error || 'unknown'}`,
                error: dispatched.ok ? undefined : dispatched.error,
              })
            } catch (e) {
              await typing.stop()
              logInbound({
                at: new Date().toISOString(),
                kind: 'handler_error',
                eventType,
                messageId: msg.messageId,
                error: e instanceof Error ? e.message : 'handler error',
                result: 'error',
              })
            }
          })(),
        )
        return res.status(200).json({ ok: true, accepted: true })
      }
    }

    // Card Request URL callback (no header.event_type) — open_message_id + action.value
    if (
      body.action ||
      body.open_message_id ||
      (body.event &&
        typeof body.event === 'object' &&
        ((body.event as Record<string, unknown>).action ||
          (body.event as Record<string, unknown>).open_message_id))
    ) {
      const event = (body.event && typeof body.event === 'object'
        ? body.event
        : body) as Record<string, unknown>
      return handleCardActionRequest(req, res, {
        header,
        event,
        eventType: eventType || 'card.request_url',
      })
    }

    // Older callback style: { uuid, event: { type, ... } }
    const legacy = body.event as Record<string, unknown> | undefined
    if (legacy && legacy.type === 'message') {
      logInbound({ at: new Date().toISOString(), kind: 'legacy_message', result: 'skipped' })
      return res.status(200).json({ ok: true, skipped: 'legacy_message' })
    }

    logInbound({
      at: new Date().toISOString(),
      kind: 'ignored',
      eventType: eventType || 'unknown',
      result: 'ignored',
    })
    return res.status(200).json({ ok: true, ignored: eventType || 'unknown' })
  } catch (e) {
    console.error('[lark/event]', e)
    logInbound({
      at: new Date().toISOString(),
      kind: 'handler_error',
      error: e instanceof Error ? e.message : 'handler error',
      result: 'error',
    })
    // Still 200 to avoid infinite Lark retries for logic bugs; log for ops.
    return res.status(200).json({
      ok: false,
      error: e instanceof Error ? e.message : 'handler error',
    })
  }
}
