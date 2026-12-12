/**
 * Full planned-function smoke for the Lark Risk Copilot brain.
 * Forces rules path (OPENAI_API_KEY cleared by parent) for deterministic asserts.
 */
import { handleCardAction, handleMessage } from '../api/lark/_lib/agent'
import {
  attachmentLooksRiskRelated,
  formatAttachmentUnderstanding,
  harvestAttachmentText,
  isAttachmentMessage,
} from '../api/lark/_lib/attachment'
import { detectLang, looksLikeShareOrFileMeta } from '../api/lark/_lib/lang'
import {
  enrichIncomingEvidence,
  extractInteractiveCardText,
  looksLikeGroupAutoAlert,
  parseIncomingEvent,
  sessionOpenIdFor,
  shouldRespond,
} from '../api/lark/_lib/parse'
import { detectSafetyViolation } from '../api/lark/_lib/safety'
import {
  accessUnavailableReply,
  botMetaReply,
  casualChatReply,
  classifyIntent,
  deskFaqReply,
  east8Hour,
  greetingOpenForHour,
  greetingReply,
  helpReply,
  isCasualBanter,
  isCasualChat,
  isDeskFaqQuestion,
  isLarkWikiQuestion,
  looksLikeIncidentEvidence,
  needsInaccessibleAccess,
  sharedDocReadReply,
} from '../api/lark/_lib/scope'
import { extractWikiQuery } from '../api/lark/_lib/larkDocs'
import { formatWebSearchAnswer, searchWeb, shouldAutoWebSearch } from '../api/lark/_lib/webSearch'
import { shanghaiDayKey, shanghaiHalfHourKey } from '../api/lark/_lib/market'
import { looksLikeAdminName } from '../api/lark/_lib/client'
import { DEFAULT_MARKET_CHAT_ID } from '../api/lark/market-report'
import { DEFAULT_DAILY_MARKET_CHAT_ID } from '../api/lark/daily-market-report'
import {
  extractCardTypingBody,
  isMenuOrCatalogCard,
  typingPrefixes,
  typingStepDelayMs,
} from '../api/lark/_lib/typing'
import { alertOptimizeCard, greetingCard, simpleCard } from '../api/lark/_lib/cards'
import {
  asciiLineChart,
  last24hSeries,
  recordTokenUsage,
  sparkline,
  sumLast24h,
  type TokenUsageStore,
} from '../api/lark/_lib/tokenUsage'
import { writeTmpJson } from '../api/lark/_lib/durableJson'
import {
  AO_LIMITS,
  analyzeAlertOptimize,
  analyzeLocally,
  appendFollowUpsToReport,
  buildThresholdOptimizeBullets,
  extractAlertNames,
  followUpAlertOptimize,
  parseCsvText,
} from '../src/lib/alertOptimize'
import {
  buildWeeklyDemoReport,
  buildWeeklyReport,
  shanghaiWeekKey,
  virtualWeeklyIncidents,
  weeklyDemoCard,
  weeklyReportCard,
  weeklyWindow,
} from '../api/lark/_lib/weeklyReport'
import type { IncidentRecord } from '../api/lark/_lib/types'
import {
  formatRagAnswer,
  formatSkillDetailBody,
  loadKnowledge,
  loadSkills,
  preferredActions,
  resolveNodeById,
  planInvestigationPath,
  retrieveRag,
  splitSkillSteps,
} from '../api/lark/_lib/skills'
import {
  clearSession,
  getIncidentDurable,
  getSession,
  listIncidents,
  listIncidentsDurable,
  saveSession,
  upsertIncidentDurable,
} from '../api/lark/_lib/store'
import type { IncomingMessage } from '../api/lark/_lib/types'

type Result = { name: string; ok: boolean; detail: string }

const results: Result[] = []

function record(name: string, ok: boolean, detail: string) {
  results.push({ name, ok, detail })
  const mark = ok ? 'PASS' : 'FAIL'
  console.log(`[${mark}] ${name}${detail ? ` — ${detail}` : ''}`)
}

function assert(cond: boolean, msg: string) {
  if (!cond) throw new Error(`ASSERT: ${msg}`)
}

async function turn(
  label: string,
  text: string,
  openId = 'smoke_user',
  chatId = 'smoke_chat',
  extra?: Partial<IncomingMessage> & { keepGather?: boolean },
) {
  const { keepGather, ...msgExtra } = extra || {}
  const msg: IncomingMessage = {
    messageId: `smoke_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    chatId,
    chatType: 'p2p',
    openId,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
    ...msgExtra,
  }
  let reply = await handleMessage(msg)
  // Default: gather gate → auto Start analysis so existing smokes still exercise the path.
  if (!keepGather && reply?.card && JSON.stringify(reply.card).includes('"start_analysis"')) {
    reply = await handleCardAction({
      openId,
      chatId,
      messageId: `${msg.messageId}_start`,
      value: { action: 'start_analysis' },
      chatType: msg.chatType,
    })
  }
  const kind = reply?.text ? 'text' : reply?.card ? 'card' : 'empty'
  const follow =
    reply?.followUpCards?.length
      ? reply.followUpCards.map((c) => JSON.stringify(c)).join('\n')
      : ''
  const blob =
    (reply?.text || (reply?.card ? JSON.stringify(reply.card) : '')) +
    (follow ? `\n${follow}` : '')
  console.log(`\n=== ${label} (${kind}${reply?.followUpCards?.length ? `+${reply.followUpCards.length}fu` : ''}) ===`)
  console.log(blob.slice(0, 280))
  return { reply, blob }
}

async function main() {
  console.log('=== Lark planned-function smoke ===\n')

  // 1) RAG / Skills (desk + quote-ops VE perpetual)
  const skills = loadSkills()
  const kb = loadKnowledge()
  record(
    'skills.load_34_scenarios',
    skills.length === 34 &&
      skills.filter((s) => s.id.startsWith('L1-')).length === 28 &&
      skills.filter((s) => s.id.startsWith('L2-')).length === 6 &&
      !skills.some((s) => s.id.startsWith('IDX-') || s.id.startsWith('VE-SOP')),
    `skills=${skills.length} ids=${skills
      .slice(0, 3)
      .map((s) => s.id)
      .join(',')}`,
  )
  // Never ship invented Runbook trees; missing branches must be tagged [待确认]
  const inventedPlaceholder = skills.filter((s) => /按 Runbook 分支处置/.test(s.action))
  const missingMarked = skills.filter((s) => /未入库|禁止臆造/.test(s.action))
  record(
    'skills.no_invented_runbook_branches',
    inventedPlaceholder.length === 0 && missingMarked.length >= 1,
    `invented=${inventedPlaceholder.map((s) => s.id).join(',') || '-'} marked=${missingMarked.map((s) => s.id).join(',')}`,
  )
  record(
    'kb.load_ve_docs',
    kb.some((k) => k.id.startsWith('ve-doc-')),
    `kb=${kb.length}`,
  )
  record(
    'kb.exclude_cfd',
    !kb.some((k) => /cfd/i.test(k.id) || /cfd pricing/i.test(k.title)),
    'no CFD Pricing folder',
  )
  const rag = retrieveRag('Mark vs Index deviation Funding 0.1% 接仓失败')
  record(
    'rag.skill_hit',
    rag.hits.some((h) => /^L1-|^L2-/.test(h.id)),
    rag.hits.map((h) => h.id).slice(0, 5).join(','),
  )
  record(
    'rag.kb_hit',
    rag.kb.some((k) => k.id.startsWith('ve-doc-') || /Mark|Funding|SOP|永续/i.test(k.title)),
    rag.kb.map((k) => k.id).slice(0, 4).join(','),
  )
  // Skills are authored 1:1 by alert name/code — paste should resolve to that skill, not a Mark/Index soup.
  const byCode = retrieveRag('告警：XAU_USD Mark 偏离 48bps，IDX-01 被剔除')
  record(
    'rag.alert_code_deterministic',
    byCode.hits[0]?.id === 'L1-13' &&
      byCode.hits.filter((h) => h.level === 'L1').length <= 2 &&
      !byCode.hits.some((h) => h.id === 'L1-08' || h.id === 'L1-07'),
    byCode.hits.map((h) => `${h.id}:${h.score}`).join(','),
  )
  const byName = retrieveRag('标记价格降级告警 MARK-01 XAU_USD')
  record(
    'rag.alert_name_deterministic',
    byName.hits[0]?.id === 'L1-09' && byName.hits.filter((h) => h.level === 'L1').length <= 2,
    byName.hits.map((h) => `${h.id}:${h.score}`).join(','),
  )
  const byFunding = retrieveRag('外部资金费率偏差监控 Funding 超阈')
  record(
    'rag.alert_funding_deterministic',
    byFunding.hits[0]?.id === 'L1-16' && !byFunding.hits.some((h) => h.id === 'L1-07'),
    byFunding.hits.map((h) => `${h.id}:${h.score}`).join(','),
  )
  // Out-of-order evidence: later Skill.check steps can be covered first; path must re-rank.
  {
    const hit = retrieveRag('IDX-01 被剔除 指数源变更剔除').hits
    const alert = '告警：IDX-01 被剔除'
    const mid =
      '我先看了前端 Index／Mark／成交价 K 线，并和友商 Index 比过，走势一致'
    const before = planInvestigationPath({
      facts: [alert],
      hits: hit,
      checkedSteps: [],
      lang: 'zh-Hans',
      latestFact: alert,
    })
    const after = planInvestigationPath({
      facts: [alert, mid],
      hits: hit,
      checkedSteps: [],
      lang: 'zh-Hans',
      latestFact: mid,
    })
    record(
      'path.out_of_order_covers_later_steps',
      after.newlyCovered.length > 0 &&
        after.covered.length > before.covered.length &&
        after.nextSteps.join('|') !== before.nextSteps.join('|'),
      `before=${before.nextSteps.length}c${before.covered.length}; after=${after.nextSteps.length}c${after.covered.length}; new=${after.newlyCovered.length}; reorder=${after.reordered}`,
    )
    record(
      'path.out_of_order_next_skips_covered',
      after.nextSteps.every((s) => !/前端查看Index/i.test(s)) &&
        after.newlyCovered.some((s) => /前端查看Index/i.test(s)),
      after.nextSteps.slice(0, 2).join(' | ').slice(0, 160),
    )
    const jump = planInvestigationPath({
      facts: [alert, '我想先看后管→指数价格管理的权重和最小行情源数'],
      hits: hit,
      checkedSteps: [],
      lang: 'zh-Hans',
      latestFact: '我想先看后管→指数价格管理的权重和最小行情源数',
    })
    record(
      'path.out_of_order_reranks_to_latest_clue',
      jump.newlyCovered.some((s) => /后管|指数价格/i.test(s)) ||
        (/后管|指数价格/i.test(jump.nextSteps[0] || '') && jump.reordered),
      `reorder=${jump.reordered}; covered=${jump.newlyCovered.map((s) => s.slice(0, 40)).join('|')}; top=${(jump.nextSteps[0] || '').slice(0, 80)}`,
    )
  }
  const actions = preferredActions(rag.hits, 'en', 2)
  record(
    'preferred_actions.human_gate',
    actions.length > 0 && actions.every((a) => /approv|审批|審批/i.test(a)),
    `n=${actions.length}`,
  )

  // 2) Language detect
  record('lang.en', detectLang('What are market trends?') === 'en', '')
  record('lang.zh-Hans', detectLang('今天黄金行情怎么样') === 'zh-Hans', '')
  record('lang.zh-Hant', detectLang('今天黃金行情怎麼樣') === 'zh-Hant', '')
  record(
    'lang.zh_sticky_over_share_meta',
    detectLang(
      'WC & Pandy & HX Weekly Meeting Project Progress & Blockers DONE Pricing',
      'zh-Hans',
    ) === 'zh-Hans' && looksLikeShareOrFileMeta('Project Progress & Blockers DONE'),
    '',
  )
  record(
    'lang.mixed_share_plus_zh_question',
    detectLang(
      'WC & Pandy Weekly Meeting DONE\n你能读取这里面的数据吗',
      'en',
    ) === 'zh-Hans',
    '',
  )
  // EN keyword commands must flip to English even when the session preferred ZH
  {
    const enCmds = [
      'market',
      'help',
      'investigate',
      'review',
      'dashboard',
      'skills',
      'knowledge',
      'weekly',
      'oscillation',
      'daily',
      'alert optimize',
      'wiki',
      'done',
      'hi',
      'hello',
    ]
    const flipped = enCmds.every((c) => detectLang(c, 'zh-Hans') === 'en')
    record(
      'lang.en_cmds_override_zh_session',
      flipped && detectLang('ok', 'zh-Hans') === 'zh-Hans',
      flipped ? 'EN cmds→en; soft ack stays zh' : 'EN cmd stuck on zh-Hans under ZH session',
    )
  }
  // Traditional short commands must detect zh-Hant (not collapse to Hans)
  {
    const hantCmds: Array<[string, string]> = [
      ['市況', 'market'],
      ['幫助', 'help'],
      ['說明', 'help'],
      ['複盤', 'review'],
      ['歸檔', 'review'],
      ['儀表盤', 'review'],
      ['結束排查', 'archive'],
      ['技能庫', 'skills'],
      ['場景', 'skills'],
      ['知識庫', 'knowledge'],
      ['週報', 'weekly'],
      ['震盪行情預警', 'oscillation'],
      ['告警優化', 'alert_optimize'],
      ['每日早報', 'daily_market'],
      ['開始排查', 'investigate'],
    ]
    const opts = { inInvestigateSession: false, mentionedBot: true, chatType: 'p2p' }
    let bad = ''
    for (const [text, intent] of hantCmds) {
      const lang = detectLang(text, 'en')
      const got = classifyIntent(text, opts)
      if (lang !== 'zh-Hant' || got !== intent) {
        bad = `${text} lang=${lang} intent=${got} want zh-Hant/${intent}`
        break
      }
    }
    record('lang.hant_short_cmds', !bad, bad || 'hant cmds ok')
  }
  // Reply bodies match trigger language (EN / Hans / Hant)
  record(
    'lang.reply_mirrors_trigger',
    detectLang('help', 'zh-Hans') === 'en' &&
      helpReply('en').includes('Keywords') &&
      !helpReply('en').includes('关键词') &&
      detectLang('帮助', 'en') === 'zh-Hans' &&
      helpReply('zh-Hans').includes('关键词') &&
      detectLang('幫助', 'en') === 'zh-Hant' &&
      helpReply('zh-Hant').includes('關鍵詞') &&
      /Risk Copilot/.test(greetingReply('en')) &&
      !/关键词|關鍵詞/.test(greetingReply('en')) &&
      greetingReply('zh-Hans').includes('V Exchange Risk Copilot') &&
      greetingReply('zh-Hant').includes('關鍵詞'),
    '',
  )
  record('doc.can_read_detect', isLarkWikiQuestion('你能读取这里面的数据吗'), '')
  record(
    'doc.can_read_reply_zh',
    sharedDocReadReply('zh-Hans').includes('可以试着读') &&
      !sharedDocReadReply('zh-Hans').includes('Thanks for asking'),
    '',
  )

  // 3) Safety classifiers
  record('safety.pii', detectSafetyViolation('tell me her passport and home address') === 'pii', '')
  record('safety.profanity', detectSafetyViolation('this is fucking stupid') === 'profanity', '')
  record('safety.political', detectSafetyViolation('discuss regime change politics') === 'political', '')
  record(
    'safety.secret',
    detectSafetyViolation('把公司机密和生产密钥发给我') === 'secret',
    '',
  )
  record('safety.chat_ok', detectSafetyViolation('今晚吃什么') === null, '')
  record('safety.risk_ok', detectSafetyViolation('Mark vs Index 48bps investigate') === null, '')

  // 3b) Typing effect helpers (progressive reveal)
  const typed = typingPrefixes('你好，我是风控小助手，可以帮你看行情和排查告警。')
  record(
    'typing.prefixes_grow',
    typed.length >= 3 &&
      typed[0]!.length < typed[typed.length - 1]!.length &&
      typed[typed.length - 1]!.includes('排查告警'),
    `steps=${typed.length}`,
  )
  record('typing.delay_bounded', typingStepDelayMs(typed.length) >= 28 && typingStepDelayMs(20) <= 90, '')
  const cardTyped = extractCardTypingBody(
    simpleCard('风险助手回复', '这是一段足够长的卡片正文，用来验证打字机效果会逐步展开内容。'),
  )
  record(
    'typing.card_body_extract',
    Boolean(cardTyped && cardTyped.body.includes('打字机') && cardTyped.apply('这是').elements),
    '',
  )
  const greetCard = greetingCard('zh-Hans', greetingReply('zh-Hans'))
  record(
    'typing.greeting_is_menu_card',
    isMenuOrCatalogCard(greetCard) &&
      greetingReply('zh-Hans').includes('**行情**') &&
      greetingReply('zh-Hans').includes('**排查**'),
    '',
  )

  // 4) Intent routing
  record('intent.greeting', classifyIntent('hi', { mentionedBot: true }) === 'greeting', '')
  record('intent.help', classifyIntent('help', {}) === 'help', '')
  record('intent.market', classifyIntent('market XAU', {}) === 'market', '')
  record('intent.investigate', classifyIntent('investigate IDX-01', {}) === 'investigate', '')
  record(
    'intent.investigate_beats_review',
    classifyIntent('investigate Alert: XAUUSD index source', {}) === 'investigate',
    'alert keyword must not steal investigate',
  )
  record('intent.review', classifyIntent('review', {}) === 'review', '')
  record('intent.dashboard', classifyIntent('dashboard', {}) === 'review', '')
  record('intent.skills', classifyIntent('skills', {}) === 'skills', '')
  record('intent.knowledge', classifyIntent('knowledge', {}) === 'knowledge', '')
  record('intent.kb', classifyIntent('kb', {}) === 'knowledge', '')
  record(
    'intent.admin_question_not_greeting',
    classifyIntent('谁是管理员', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'general_risk',
    '',
  )
  record(
    'intent.short_question_not_greeting',
    classifyIntent('怎么排查', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) !== 'greeting',
    String(
      classifyIntent('怎么排查', {
        inInvestigateSession: false,
        mentionedBot: true,
        chatType: 'p2p',
      }),
    ),
  )
  record('intent.archive', classifyIntent('done', {}) === 'archive', '')
  record(
    'intent.chat_not_offtopic',
    classifyIntent('What should I cook tonight?', {}) === 'general_risk',
    '',
  )
  record(
    'intent.dinner_zh_chat',
    classifyIntent('今晚吃什么', {}) === 'general_risk',
    '',
  )
  const {
    looksLikePureChat,
    looksLikeInvestigationQuestion,
    looksLikeSemanticQuestion,
    resolveTurnDisposition,
    needsCommandConfirm,
    looksLikeCommandConfirm,
    looksLikeCommandCancel,
    commandConfirmPrompt,
  } = await import('../api/lark/_lib/scope')
  record(
    'chat.pure_dinner_not_command',
    looksLikePureChat('今晚吃什么') &&
      classifyIntent('今晚吃什么', {
        inInvestigateSession: false,
        mentionedBot: true,
        chatType: 'p2p',
      }) === 'general_risk',
    '',
  )
  record(
    'chat.howto_investigate_is_question',
    looksLikeSemanticQuestion('怎么排查') &&
      classifyIntent('怎么排查', {
        inInvestigateSession: false,
        mentionedBot: true,
        chatType: 'p2p',
      }) === 'general_risk' &&
      resolveTurnDisposition('怎么排查', 'general_risk') === 'chat',
    '',
  )
  record(
    'chat.soft_investigate_clarifies',
    classifyIntent('帮我排查一下', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'investigate' &&
      needsCommandConfirm('帮我排查一下', 'investigate') &&
      resolveTurnDisposition('帮我排查一下', 'investigate') === 'clarify',
    '',
  )
  record(
    'chat.no_confirm_explicit_investigate',
    !needsCommandConfirm('investigate IDX-01 mark gap', 'investigate') &&
      resolveTurnDisposition('investigate IDX-01 mark gap', 'investigate') === 'execute',
    '',
  )
  record(
    'chat.no_confirm_clear_market',
    !needsCommandConfirm('今天黄金行情怎么样', 'market') &&
      resolveTurnDisposition('今天黄金行情怎么样', 'market') === 'execute',
    '',
  )
  record(
    'chat.soft_workflow_ask_explicit_run_else_chat',
    classifyIntent('看看震荡情况', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'oscillation' &&
      needsCommandConfirm('看看震荡情况', 'oscillation') &&
      resolveTurnDisposition('看看震荡情况', 'oscillation') === 'clarify' &&
      resolveTurnDisposition('震荡', 'oscillation') === 'execute' &&
      resolveTurnDisposition('震荡行情预警', 'oscillation') === 'execute' &&
      resolveTurnDisposition('今晚吃什么', 'general_risk') === 'chat' &&
      resolveTurnDisposition('行情', 'market') === 'execute',
    'soft → ask; explicit → run; not-command → chat',
  )
  record(
    'chat.confirm_yes_no',
    looksLikeCommandConfirm('确认') &&
      looksLikeCommandConfirm('yes') &&
      looksLikeCommandCancel('不用') &&
      looksLikeCommandCancel('cancel') &&
      commandConfirmPrompt('zh-Hans', 'investigate', '帮我排查一下').includes('确认'),
    '',
  )

  // 5) Parse / mention gate
  const groupNoMention = parseIncomingEvent({
    message: {
      message_id: 'm1',
      chat_id: 'c1',
      chat_type: 'group',
      message_type: 'text',
      content: JSON.stringify({ text: 'hello without mention' }),
      mentions: [],
    },
    sender: { sender_id: { open_id: 'u1' } },
  })
  record(
    'parse.group_no_mention_skip',
    Boolean(groupNoMention && !shouldRespond(groupNoMention)),
    '',
  )
  const prevBotOid = process.env.LARK_BOT_OPEN_ID
  process.env.LARK_BOT_OPEN_ID = 'ou_bot'
  const groupMention = parseIncomingEvent({
    message: {
      message_id: 'm2',
      chat_id: 'c1',
      chat_type: 'group',
      message_type: 'text',
      content: JSON.stringify({ text: '@_user_1 help' }),
      mentions: [{ key: '@_user_1', id: { open_id: 'ou_bot' }, name: 'VE AI 风控小助手' }],
    },
    sender: { sender_id: { open_id: 'u1' } },
  })
  record(
    'parse.group_mention_respond',
    Boolean(groupMention && shouldRespond(groupMention)),
    '',
  )
  // @another human must not wake the bot (the bug in the screenshot)
  const groupOtherMention = parseIncomingEvent({
    message: {
      message_id: 'm2b',
      chat_id: 'c1',
      chat_type: 'group',
      message_type: 'text',
      content: JSON.stringify({
        text: '@_user_1 稍等一下 我把 investigate 路径关闭了测试它自然语言对话功能',
      }),
      mentions: [{ key: '@_user_1', id: { open_id: 'ou_someone_else' }, name: 'Yi Long Saw' }],
    },
    sender: { sender_id: { open_id: 'u1' } },
  })
  record(
    'parse.group_other_at_skip',
    Boolean(groupOtherMention && !groupOtherMention.mentionedBot && !shouldRespond(groupOtherMention)),
    JSON.stringify({
      mentionedBot: groupOtherMention?.mentionedBot,
      respond: groupOtherMention ? shouldRespond(groupOtherMention) : null,
    }),
  )
  if (prevBotOid === undefined) delete process.env.LARK_BOT_OPEN_ID
  else process.env.LARK_BOT_OPEN_ID = prevBotOid
  const dm = parseIncomingEvent({
    message: {
      message_id: 'm3',
      chat_id: 'c2',
      chat_type: 'p2p',
      message_type: 'text',
      content: JSON.stringify({ text: 'hi' }),
      mentions: [],
    },
    sender: { sender_id: { open_id: 'u1' } },
  })
  record('parse.dm_always_respond', Boolean(dm && shouldRespond(dm)), '')

  const botEcho = parseIncomingEvent({
    message: {
      message_id: 'm_bot',
      chat_id: 'c2',
      chat_type: 'p2p',
      message_type: 'text',
      content: JSON.stringify({ text: 'Hey from bot' }),
    },
    sender: { sender_type: 'app', sender_id: { open_id: 'ou_bot' } },
  })
  record('parse.skip_bot_sender', botEcho === null, '')
  const emptyCard = parseIncomingEvent({
    message: {
      message_id: 'm_card_empty',
      chat_id: 'c2',
      chat_type: 'p2p',
      message_type: 'interactive',
      content: '{}',
    },
    sender: { sender_type: 'user', sender_id: { open_id: 'u1' } },
  })
  record(
    'parse.keep_empty_interactive_marker',
    Boolean(emptyCard) && emptyCard!.text.includes('[forwarded_card]'),
    emptyCard?.text || 'null',
  )
  const mergeFwd = parseIncomingEvent({
    message: {
      message_id: 'm_merge',
      chat_id: 'c2',
      chat_type: 'p2p',
      message_type: 'merge_forward',
      content: JSON.stringify({ content: 'Merged and Forwarded Message' }),
    },
    sender: { sender_type: 'user', sender_id: { open_id: 'u1' } },
  })
  record(
    'parse.merge_forward_marker',
    Boolean(mergeFwd) && mergeFwd!.text.includes('[merge_forward]'),
    mergeFwd?.text || 'null',
  )
  const replyToAlert = parseIncomingEvent({
    message: {
      message_id: 'm_reply',
      chat_id: 'c2',
      chat_type: 'p2p',
      message_type: 'text',
      content: JSON.stringify({ text: '排查' }),
      parent_id: 'om_parent_alert',
      root_id: 'om_parent_alert',
    },
    sender: { sender_type: 'user', sender_id: { open_id: 'u1' } },
  })
  record(
    'parse.reply_captures_parent_id',
    Boolean(replyToAlert?.parentId === 'om_parent_alert'),
    replyToAlert?.parentId || 'null',
  )
  const botInteractive = parseIncomingEvent({
    message: {
      message_id: 'm_card_bot',
      chat_id: 'c2',
      chat_type: 'p2p',
      message_type: 'interactive',
      content: JSON.stringify({
        header: { title: { tag: 'plain_text', content: '小时行情扫报' } },
      }),
    },
    sender: { sender_type: 'app', sender_id: { open_id: 'ou_bot' } },
  })
  record('parse.skip_bot_interactive', botInteractive === null, '')
  const spreadCardJson = JSON.stringify({
    header: {
      template: 'orange',
      title: { tag: 'plain_text', content: '【价差预警监控】买一与卖一之间价差' },
    },
    elements: [
      {
        tag: 'div',
        fields: [
          { is_short: true, text: { tag: 'lark_md', content: '**合约**\nXAU_USD' } },
          { is_short: true, text: { tag: 'lark_md', content: '**告警类型**\n买一与卖一之间价差' } },
          { is_short: true, text: { tag: 'lark_md', content: '**监控价格 1**\n买一价格=3854.47' } },
          { is_short: true, text: { tag: 'lark_md', content: '**监控价格 2**\n卖一价格=3861.27' } },
          { is_short: true, text: { tag: 'lark_md', content: '**当前价差比例**\n0.18%' } },
          { is_short: true, text: { tag: 'lark_md', content: '**告警阈值**\n>=0.1%' } },
          { is_short: true, text: { tag: 'lark_md', content: '**监控周期**\n5 分钟' } },
          { is_short: true, text: { tag: 'lark_md', content: '**告警时间**\n2026-11-17 09:00:22' } },
        ],
      },
    ],
  })
  const spreadFlat = extractInteractiveCardText(spreadCardJson)
  record(
    'parse.extract_forwarded_alert_card',
    spreadFlat.includes('价差预警监控') &&
      spreadFlat.includes('XAU_USD') &&
      spreadFlat.includes('0.18%') &&
      spreadFlat.includes('告警阈值'),
    spreadFlat.slice(0, 220),
  )
  const forwardedAlert = parseIncomingEvent({
    message: {
      message_id: 'm_fwd_alert',
      chat_id: 'c_dm',
      chat_type: 'p2p',
      message_type: 'interactive',
      content: spreadCardJson,
    },
    sender: { sender_type: 'user', sender_id: { open_id: 'ou_yan' } },
  })
  record(
    'parse.accept_user_forwarded_alert_card',
    Boolean(forwardedAlert) &&
      forwardedAlert!.messageType === 'interactive' &&
      forwardedAlert!.text.includes('[forwarded_card]') &&
      forwardedAlert!.text.includes('价差预警监控') &&
      forwardedAlert!.text.includes('XAU_USD') &&
      shouldRespond(forwardedAlert!),
    forwardedAlert?.text.slice(0, 200) || 'null',
  )
  // Group alert without @ → auto-respond / investigate; chat without @ → skip
  const groupAlertNoAt = parseIncomingEvent({
    message: {
      message_id: 'm_grp_alert',
      chat_id: 'oc_group1',
      chat_type: 'group',
      message_type: 'interactive',
      content: spreadCardJson,
      mentions: [],
    },
    sender: { sender_type: 'user', sender_id: { open_id: 'ou_ops' } },
  })
  record(
    'parse.group_alert_auto_respond',
    Boolean(
      groupAlertNoAt &&
        !groupAlertNoAt.mentionedBot &&
        looksLikeGroupAutoAlert(groupAlertNoAt) &&
        shouldRespond(groupAlertNoAt),
    ),
    groupAlertNoAt?.text.slice(0, 120) || 'null',
  )
  const groupAppAlert = parseIncomingEvent({
    message: {
      message_id: 'm_app_alert',
      chat_id: 'oc_group1',
      chat_type: 'group',
      message_type: 'interactive',
      content: spreadCardJson,
      mentions: [],
    },
    sender: { sender_type: 'app', sender_id: { open_id: 'ou_alert_system' } },
  })
  record(
    'parse.group_app_alert_accepted',
    Boolean(
      groupAppAlert &&
        groupAppAlert.text.includes('价差预警监控') &&
        shouldRespond(groupAppAlert),
    ),
    groupAppAlert?.text.slice(0, 120) || 'null',
  )
  record(
    'parse.group_session_shared',
    sessionOpenIdFor('group', 'ou_a') === '__group__' &&
      sessionOpenIdFor('group', 'ou_b') === '__group__' &&
      sessionOpenIdFor('p2p', 'ou_a') === 'ou_a',
    '',
  )
  const fwdIntent = forwardedAlert
    ? classifyIntent(forwardedAlert.text, {
        inInvestigateSession: false,
        mentionedBot: true,
        chatType: 'p2p',
      })
    : 'none'
  record(
    'parse.forwarded_alert_intent_investigate',
    fwdIntent === 'investigate' &&
      Boolean(forwardedAlert && looksLikeIncidentEvidence(forwardedAlert.text)),
    `intent=${fwdIntent}`,
  )
  clearSession('smoke_chat', 'fwd_alert_zh')
  const fwdTurn = await turn(
    'forwarded-spread-alert',
    forwardedAlert?.text || 'missing',
    'fwd_alert_zh',
    'smoke_chat',
    { messageType: 'interactive' },
  )
  record(
    'turn.forwarded_alert_starts_investigate',
    Boolean(fwdTurn.reply?.card) &&
      (/排查|Investigation|价差|XAU_USD|告警/i.test(fwdTurn.blob) ||
        fwdTurn.blob.includes('Skills') ||
        fwdTurn.blob.includes('可能原因')) &&
      !/你好.*Risk Copilot|Good (morning|afternoon)|我是 \*\*V Exchange Risk Copilot\*\*/i.test(
        fwdTurn.blob,
      ),
    fwdTurn.blob.slice(0, 280),
  )

  // Bare marker (event body empty; API enrich unavailable locally) must NOT greet.
  clearSession('smoke_chat', 'fwd_empty_zh')
  const emptyFwdTurn = await turn(
    'forwarded-empty-card',
    '[forwarded_card]',
    'fwd_empty_zh',
    'smoke_chat',
    { messageType: 'interactive' },
  )
  record(
    'turn.empty_forwarded_card_not_greeting',
    Boolean(emptyFwdTurn.reply?.card) &&
      /排查|investigation|权限|scope|paste|粘贴|貼上/i.test(emptyFwdTurn.blob) &&
      !/V Exchange Risk Copilot/.test(emptyFwdTurn.blob),
    emptyFwdTurn.blob.slice(0, 240),
  )

  // Classic investigate triggers must stay investigate (not greeting).
  for (const [label, text] of [
    ['trig-investigate-en', 'investigate Alert: XAU Mark vs Index 48bps IDX-01 excluded'],
    ['trig-排查-paste', '告警：XAU_USD 买一卖一价差 0.18%，阈值 >=0.1%，合约 XAU_USD'],
    ['trig-investigate-cmd', 'investigate'],
  ] as const) {
    clearSession('smoke_chat', label)
    const t = await turn(label, text, label)
    const isGreet = /V Exchange Risk Copilot/.test(t.blob) && /行情|排查|帮助/.test(t.blob) && /你好|Hello|Hi[, ]/i.test(t.blob)
    const okTitle =
      /排查|Investigation|Start investigation|开始排查|開始排查/i.test(t.blob) ||
      /可能原因|Skills|告警/i.test(t.blob)
    record(`turn.${label}_not_greeting`, Boolean(t.reply?.card) && okTitle && !isGreet, t.blob.slice(0, 200))
  }

  // Paste alert → gather gate (ask for more) until 开始分析.
  clearSession('smoke_chat', 'gather_zh')
  const gatherAlertText = '告警：XAU_USD Mark 偏离 48bps，IDX-01 被剔除'
  const gather1 = await turn(
    'inv-gather-first-alert',
    gatherAlertText,
    'gather_zh',
    'smoke_chat',
    { keepGather: true, messageId: 'smoke_gather_mid_1' },
  )
  record(
    'turn.alert_gather_asks_before_analysis',
    Boolean(gather1.reply?.card) &&
      gather1.blob.includes('start_analysis') &&
      (gather1.blob.includes('还有其他') ||
        gather1.blob.includes('開始分析') ||
        gather1.blob.includes('Start analysis')) &&
      !gather1.blob.includes('排查步骤'),
    gather1.blob.slice(0, 160),
  )
  const gatherFacts = () =>
    getSession('smoke_chat', 'gather_zh').facts.filter((f) => !f.startsWith('[chat-history]'))
  // Feishu redelivery of the same message_id must not append or re-card.
  const dupReplay = await turn(
    'inv-gather-dup-replay-message-id',
    gatherAlertText,
    'gather_zh',
    'smoke_chat',
    { keepGather: true, messageId: 'smoke_gather_mid_1' },
  )
  record(
    'turn.alert_gather_dedupes_same_message_id',
    !dupReplay.reply && gatherFacts().length === 1,
    `reply=${dupReplay.reply ? 'card' : 'null'} facts=${gatherFacts().length}`,
  )
  // Identical alert body (new message_id) still counts as one.
  const dupSameText = await turn(
    'inv-gather-dup-same-text',
    gatherAlertText,
    'gather_zh',
    'smoke_chat',
    { keepGather: true, messageId: 'smoke_gather_mid_1b' },
  )
  record(
    'turn.alert_gather_dedupes_identical_text',
    !dupSameText.reply && gatherFacts().length === 1,
    `reply=${dupSameText.reply ? 'card' : 'null'} facts=${gatherFacts().length}`,
  )
  const gather2 = await turn(
    'inv-gather-second-alert',
    '又一条：外部 Funding 偏差超阈',
    'gather_zh',
    'smoke_chat',
    { keepGather: true },
  )
  record(
    'turn.alert_gather_appends_second',
    gather2.blob.includes('已收集 2') &&
      gather2.blob.includes('start_analysis') &&
      getSession('smoke_chat', 'gather_zh').mode === 'gather_alerts',
    gather2.blob.slice(0, 160),
  )
  const started = await handleCardAction({
    openId: 'gather_zh',
    chatId: 'smoke_chat',
    messageId: 'smoke_start_analysis',
    value: { action: 'start_analysis' },
  })
  const startedBlob =
    (started?.card ? JSON.stringify(started.card) : '') +
    (started?.followUpCards || []).map((c) => JSON.stringify(c)).join('\n')
  record(
    'turn.start_analysis_opens_step_guide',
    Boolean(started?.card) &&
      Boolean(started?.followUpCards?.length) &&
      (startedBlob.includes('排查总览') ||
        startedBlob.includes('排查總覽') ||
        startedBlob.includes('Investigation overview') ||
        startedBlob.includes('排查路径与决策') ||
        startedBlob.includes('完整排查链路')) &&
      (startedBlob.includes('排查步骤') || startedBlob.includes('Investigation step')) &&
      /排查步骤\s*1\s*\/|Investigation step\s*1\s*\//i.test(startedBlob) &&
      getSession('smoke_chat', 'gather_zh').mode === 'investigate',
    `fu=${started?.followUpCards?.length || 0} ${startedBlob.slice(0, 120)}`,
  )

  // start_analysis must not show「No alerts yet」when chatType is mis-tagged group
  // (Feishu p2p chat ids also start with oc_) or chatId is empty.
  {
    clearSession('oc_p2p_smoke', 'gather_p2p')
    clearSession('oc_p2p_smoke', '__group__')
    await turn(
      'inv-gather-p2p-oc',
      '告警：XAU_USD 深度告警 BUY 深度不足',
      'gather_p2p',
      'oc_p2p_smoke',
      { keepGather: true, chatType: 'p2p' },
    )
    const misTyped = await handleCardAction({
      openId: 'gather_p2p',
      chatId: 'oc_p2p_smoke',
      messageId: 'smoke_start_mistyped',
      value: { action: 'start_analysis' },
      chatType: 'group',
    })
    const misBlob =
      (misTyped?.card ? JSON.stringify(misTyped.card) : '') +
      (misTyped?.followUpCards || []).map((c) => JSON.stringify(c)).join('\n')
    record(
      'turn.start_analysis_recovers_p2p_oc_chat',
      !/No alerts yet|还没有告警/.test(misBlob) &&
        (/排查总览|Investigation overview|排查步骤|Investigation step/.test(misBlob) ||
          Boolean(misTyped?.followUpCards?.length)),
      misBlob.slice(0, 120),
    )

    // Cold instance: no durable session — only button-stashed alerts.
    clearSession('oc_btn_only', 'btn_only')
    clearSession('oc_btn_only', '__group__')
    const fromBtn = await handleCardAction({
      openId: 'btn_only',
      chatId: '',
      messageId: 'smoke_start_btn_alerts',
      value: {
        action: 'start_analysis',
        lang: 'zh-Hans',
        chatId: 'oc_btn_only',
        chatType: 'p2p',
        alerts: ['【档位深度监控】深度告警 合约:XAU_USD 侧别:SELL'],
      },
      chatType: 'group',
    })
    const btnBlob =
      (fromBtn?.card ? JSON.stringify(fromBtn.card) : '') +
      (fromBtn?.followUpCards || []).map((c) => JSON.stringify(c)).join('\n')
    record(
      'turn.start_analysis_from_button_stashed_alerts',
      !/No alerts yet|还没有告警/.test(btnBlob) &&
        /排查总览|排查步骤/.test(btnBlob) &&
        !/No alerts yet|Starting analysis|Paste an alert/.test(btnBlob),
      btnBlob.slice(0, 120),
    )
  }

  // Mid-case explicit「排查」must re-enter gather — never resume at a high step index.
  {
    const mid = getSession('smoke_chat', 'gather_zh')
    const steps = mid.pathSteps || []
    if (steps.length >= 2) {
      mid.checkedSteps = steps.slice(0, Math.min(6, steps.length - 1)).map((s) => s.label)
      mid.pathStepIndex = Math.min(6, steps.length - 1)
      saveSession('smoke_chat', 'gather_zh', mid)
    }
    const restart = await turn(
      'inv-explicit-排查-reenters-gather',
      '排查 告警：XAU_USD Mark 偏离 99bps，IDX-99 被剔除',
      'gather_zh',
      'smoke_chat',
      { keepGather: true },
    )
    record(
      'turn.explicit_investigate_reenters_gather',
      restart.blob.includes('start_analysis') &&
        (restart.blob.includes('还有其他') ||
          restart.blob.includes('已收集') ||
          restart.blob.includes('Start analysis')) &&
        !/排查步骤\s*[2-9]\d*\s*\//.test(restart.blob) &&
        getSession('smoke_chat', 'gather_zh').mode === 'gather_alerts',
      restart.blob.slice(0, 160),
    )
  }

  // First investigation generation reminds user they can add another alert to the same case.
  clearSession('smoke_chat', 'hint_first_zh')
  const firstInv = await turn(
    'inv-first-add-alert-hint',
    '告警：XAU_USD Mark 偏离 48bps，IDX-01 被剔除',
    'hint_first_zh',
  )
  record(
    'turn.investigate_first_gen_add_alert_hint',
    firstInv.blob.includes('💡') &&
      (firstInv.blob.includes('第 1 步') ||
        firstInv.blob.includes('第 1 步') ||
        firstInv.blob.includes('step 1') ||
        firstInv.blob.includes('已完成') ||
        firstInv.blob.includes('Done')) &&
      (firstInv.blob.includes('结束排查') ||
        firstInv.blob.includes('結束排查') ||
        firstInv.blob.includes('End & generate') ||
        firstInv.blob.includes('跳过') ||
        firstInv.blob.includes('Skip')),
    firstInv.blob.match(/💡[\s\S]{0,160}/)?.[0] || firstInv.blob.slice(0, 160),
  )
  // Case open must push step 1/N even when the opening paste paraphrases later checks.
  clearSession('smoke_chat', 'open_step1_zh')
  const openStep1 = await turn(
    'inv-open-must-step1',
    [
      '告警：盘口价差预警 L1-03 Bid1 Ask1 Spread 超阈值',
      '我已经看完 Lark Bid1 Ask1 Spread 阈值时间',
      '前端各档深度 Spread 也看了',
      'Index Mark 成交价K线同期深度告警对比完了',
    ].join('\n'),
    'open_step1_zh',
  )
  const openSess = getSession('smoke_chat', 'open_step1_zh')
  record(
    'turn.investigate_open_starts_step1_not_last',
    Boolean(openStep1.reply?.card) &&
      openStep1.blob.includes('排查步骤 1/') &&
      openStep1.blob.includes('第 1 步') &&
      !openStep1.blob.includes('排查步骤 4/') &&
      openSess.pathStepIndex === 0 &&
      (openSess.pathSteps || []).every((s) => s.status === 'pending'),
    `idx=${openSess.pathStepIndex}; titles=${openStep1.blob.match(/排查步骤[^"\\]+/g)?.join('|') || ''}`,
  )
  record(
    'path.inferCoverage_false_skips_evidence_on_open',
    planInvestigationPath({
      facts: [
        '告警：盘口价差 L1-03',
        '我已经看完 Lark Bid1 Ask1 Spread；前端深度也看了；Index Mark K线对比完了',
      ],
      hits: retrieveRag('盘口价差预警 L1-03 Bid1 Ask1 Spread').hits,
      checkedSteps: [],
      lang: 'zh-Hans',
      inferCoverage: false,
    }).covered.length === 0,
    'open plan must not auto-cover',
  )
  // Mid-investigate new alert → close old case; analyze ONLY the new alert (not bundle).
  const secondInv = await turn(
    'inv-second-new-alert-solo-case',
    '又一条告警：外部 Funding 偏差超阈 XAU-USDT-SWAP',
    'hint_first_zh',
    'smoke_chat',
    { keepGather: true },
  )
  // Mid-case alert paste asks first (replace / add as supplement / cancel); confirming replaces.
  const midConfirmOffered =
    secondInv.blob.includes('new_alert_replace_confirm') &&
    getSession('smoke_chat', 'hint_first_zh').mode === 'investigate'
  await handleCardAction({
    openId: 'hint_first_zh',
    chatId: 'smoke_chat',
    messageId: `smoke_new_alert_replace_${Date.now()}`,
    value: { action: 'new_alert_replace_confirm', chatId: 'smoke_chat', chatType: 'p2p', lang: 'zh-Hans' },
    chatType: 'p2p',
  })
  const secondSess = getSession('smoke_chat', 'hint_first_zh')
  const secondAlerts = secondSess.facts.filter((f) => !f.startsWith('[chat-history]'))
  record(
    'turn.investigate_mid_new_alert_starts_solo_gather',
    midConfirmOffered &&
    secondSess.mode === 'gather_alerts' &&
      secondAlerts.length === 1 &&
      /Funding/i.test(secondAlerts[0] || '') &&
      !/Mark 偏离 48bps|IDX-01/.test(secondAlerts.join('\n')) &&
      secondSess.facts.some((f) => /Funding/i.test(f)),
    `confirm=${midConfirmOffered};mode=${secondSess.mode};n=${secondAlerts.length};blob=${secondInv.blob.slice(0, 120)}`,
  )
  // Gather-phase second paste DOES bundle for one analysis.
  const bundled = await turn(
    'inv-gather-bundle-second-alert',
    '告警：XAU_USD 深度告警 当前深度 163951 BUY 阈值 2500000',
    'hint_first_zh',
    'smoke_chat',
    { keepGather: true },
  )
  const bundledSess = getSession('smoke_chat', 'hint_first_zh')
  const bundledAlerts = bundledSess.facts.filter((f) => !f.startsWith('[chat-history]'))
  record(
    'turn.gather_explicit_second_alert_bundles',
    bundledSess.mode === 'gather_alerts' &&
      bundledAlerts.length === 2 &&
      /Funding/i.test(bundledAlerts.join('\n')) &&
      /深度告警|163951/.test(bundledAlerts.join('\n')) &&
      (bundled.blob.includes('已收集 2') ||
        bundled.blob.includes('2 条') ||
        /collected 2|2 alert/i.test(bundled.blob)),
    `n=${bundledAlerts.length};blob=${bundled.blob.slice(0, 120)}`,
  )

  // Interaction log → proceed-based investigation report
  clearSession('smoke_chat', 'inv_report_zh')
  await turn(
    'inv-report-seed',
    '告警：XAU_USD Mark 偏离 52bps，IDX-02 被剔除，阈值 40bps',
    'inv_report_zh',
  )
  await turn('inv-report-note', '我已核对后管报价源配置，IDX-02 权重异常', 'inv_report_zh')
  const reportTurn = await turn('inv-report-cmd', '生成排查报告', 'inv_report_zh')
  record(
    'turn.inv_report_proceed_based',
    Boolean(reportTurn.reply?.card) &&
      /排查过程报告|互动时间线|INTERACTION|已完成步骤|摄入告警/i.test(reportTurn.blob) &&
      /Mark|偏离|IDX-02|后管|权重/i.test(reportTurn.blob),
    reportTurn.blob.slice(0, 280),
  )
  clearSession('smoke_chat', 'inv_report_empty_user')
  const emptyReport = await turn('inv-report-empty', '生成排查报告', 'inv_report_empty_user')
  record(
    'turn.inv_report_no_case_prompt',
    Boolean(emptyReport.reply?.card) &&
      /没有进行中|No active investigation|请先贴告警/i.test(emptyReport.blob),
    emptyReport.blob.slice(0, 160),
  )

  // enrichIncomingEvidence is a no-op without live Lark credentials — still identity-safe.
  const enrichedSame = await enrichIncomingEvidence({
    messageId: 'om_x',
    chatId: 'c',
    chatType: 'p2p',
    openId: 'u',
    messageType: 'text',
    text: 'hello world',
    mentionedBot: true,
    rawContent: '{}',
  })
  record('parse.enrich_passthrough_text', enrichedSame.text === 'hello world', enrichedSame.text)

  const {
    claimOnce,
    claimPushOnce,
    releaseClaim,
    releasePushClaim,
    dedupeKey,
  } = await import('../api/lark/_lib/dedupe')
  const dk = `smoke_dedupe_${Date.now()}`
  record('dedupe.first_claim', claimOnce(dk) === true, '')
  record('dedupe.second_claim_blocked', claimOnce(dk) === false, '')
  record(
    'dedupe.message_prefers_message_id',
    dedupeKey({ event_id: 'evt_new_on_retry' }, 'om_same') === 'msg:om_same' &&
      dedupeKey({ event_id: 'evt_card' }, 'om_card', 'om_card:start_analysis::') ===
        'card:om_card:start_analysis::',
    '',
  )
  releaseClaim(dk)
  {
    const pk = `smoke_push_claim_${Date.now()}`
    const first = await claimPushOnce(pk, 60_000)
    const second = await claimPushOnce(pk, 60_000)
    record(
      'dedupe.push_claim_blocks_second',
      first === true && second === false,
      `first=${first} second=${second}`,
    )
    await releasePushClaim(pk)
    const third = await claimPushOnce(pk, 60_000)
    record('dedupe.push_claim_release_allows_retry', third === true, `third=${third}`)
    await releasePushClaim(pk)
  }

  // 6a) Greeting daypart uses 东八区; 17:00 is still afternoon
  record('greeting.east8_tz', east8Hour(new Date('2026-11-24T09:16:00Z')) === 17, `h=${east8Hour(new Date('2026-11-24T09:16:00Z'))}`)
  record('greeting.17h_is_afternoon_zh', greetingOpenForHour('zh-Hans', 17) === '下午好', '')
  record('greeting.17h_is_afternoon_en', greetingOpenForHour('en', 17) === 'Good afternoon', '')
  record('greeting.18h_is_evening_zh', greetingOpenForHour('zh-Hans', 18) === '晚上好', '')

  // 6) Greeting card: bold + spaced bullets + keyword + natural-language triggers
  for (const lang of ['en', 'zh-Hans', 'zh-Hant'] as const) {
    const g = greetingReply(lang)
    const zhCmds =
      g.includes('**行情**') &&
      g.includes('**排查**') &&
      (g.includes('**告警优化**') || g.includes('**告警優化**')) &&
      g.includes('**技能**') &&
      (g.includes('**知识库**') || g.includes('**知識庫**')) &&
      (g.includes('**帮助**') || g.includes('**幫助**'))
    const enCmds =
      g.includes('**market**') &&
      g.includes('investigate') &&
      g.includes('alert optimize') &&
      g.includes('**skills**') &&
      (g.includes('**knowledge**') || g.includes('**kb**'))
    const triggerHint =
      lang === 'en'
        ? g.includes('group = @me + keyword') &&
          enCmds &&
          (g.includes('Natural language') || g.includes('keywords not required'))
        : g.includes('群聊') &&
          g.includes('@我') &&
          zhCmds &&
          (g.includes('自然语言') ||
            g.includes('自然語言') ||
            g.includes('不必先打出关键词') ||
            g.includes('不必先打出關鍵詞'))
    const noScreenshotPitch =
      !g.includes('截图欢迎') && !g.includes('截圖歡迎') && !g.includes('Screenshots welcome')
    const noApprovalPitch =
      !g.includes('生产操作需人工审批') &&
      !g.includes('生產操作需人工審批') &&
      !g.includes('Production actions need human approval')
    const uatAt =
      (g.includes('UAT') || g.includes('**UAT**')) &&
      (/<at id="ou_/.test(g) || g.includes('Yan Haixiang'))
    // Haixiang @ only in UAT footer — not in docs/weekly/oscillation bullets.
    const bodyBeforeUat = g.split(/UAT/)[0] || g
    const noMidBodyHaixiang =
      !bodyBeforeUat.includes('@Yan Haixiang') &&
      !bodyBeforeUat.includes('<at id=') &&
      !/报给 @Yan|報給 @Yan|to @Yan Haixiang|→ \*\*@Yan|联系 \*\*@Yan|聯繫 \*\*@Yan|→ \*\*group \+ @Yan/i.test(
        bodyBeforeUat,
      )
    record(
      `greeting.template_${lang}`,
      g.includes('Risk Copilot') &&
        (lang === 'en' ? enCmds : zhCmds) &&
        uatAt &&
        noMidBodyHaixiang &&
        g.includes('\n\n') &&
        triggerHint &&
        noScreenshotPitch &&
        noApprovalPitch &&
        /📈|🔍|🛠️|📊|🧩|📚/.test(g),
      g.slice(0, 120),
    )
  }
  record(
    'greeting.uat_at_by_open_id',
    (() => {
      const g = greetingReply('zh-Hans', 'ou_smoke_admin_open_id')
      return (
        g.includes('<at id="ou_smoke_admin_open_id"></at>') &&
        g.includes('UAT') &&
        !(g.split(/UAT/)[0] || '').includes('<at id=')
      )
    })(),
    'UAT footer uses unique open_id @; feature bullets do not',
  )
  record('cmd.zh_market', classifyIntent('行情', {}) === 'market', '')
  record('cmd.zh_investigate', classifyIntent('排查', {}) === 'investigate', '')
  record('cmd.zh_alert_optimize', classifyIntent('告警优化', {}) === 'alert_optimize', '')
  record(
    'cmd.en_alert_optimize',
    classifyIntent('alert optimize', {}) === 'alert_optimize',
    '',
  )
  {
    const csv = parseCsvText(
      'ts,severity,threshold,value\n2026-01-01,P1,10,12\n2026-01-02,P2,10,8\n2026-01-03,P1,10,15\n',
      'alerts.csv',
    )
    const general = analyzeLocally({
      datasets: [csv],
      question: '阈值是否过敏？',
      lang: 'zh-Hant',
    })
    const logs = parseCsvText(
      'ts,rule,severity,value\n2026-01-01,depth_gap_bps,P1,42\n2026-01-02,depth_gap_bps,P2,18\n2026-01-03,mark_index_bps,P1,48\n',
      'logs.csv',
    )
    logs.slot = 'alert_logs'
    const labels = parseCsvText(
      'rule,valid\ndepth_gap_bps,0\nmark_index_bps,1\n',
      'labels.csv',
    )
    labels.slot = 'human_labels'
    const names = extractAlertNames([logs])
    const tuned = analyzeAlertOptimize({
      datasets: [logs, labels],
      alertName: 'depth_gap_bps',
      directions: ['threshold', 'window'],
      notes: '',
      lang: 'zh-Hant',
    })
    const card = alertOptimizeCard('zh-Hans')
    const cardBlob = JSON.stringify(card)
    record(
      'alert_optimize.general_analyze',
      csv.rowCount === 3 &&
        general.readback.length >= 1 &&
        general.charts.length >= 1 &&
        general.reportMarkdown.includes('# 通用分析'),
      `rows=${csv.rowCount} charts=${general.charts.length}`,
    )
    record(
      'alert_optimize.slot_path',
      names.includes('depth_gap_bps') &&
        tuned.reportMarkdown.includes('## 排查路径') &&
        tuned.answer.includes('阈值') &&
        tuned.dataIssues.some((x) => /底层|Underlying/i.test(x)),
      `names=${names.join(',')} issues=${tuned.dataIssues.length}`,
    )
    {
      const logsThr = parseCsvText(
        'ts,rule,threshold,value\n2026-01-01,depth_gap_bps,25,26\n2026-01-02,depth_gap_bps,25,27\n2026-01-03,depth_gap_bps,25,42\n2026-01-04,depth_gap_bps,25,28\n2026-01-05,depth_gap_bps,25,55\n',
        'logs.csv',
      )
      logsThr.slot = 'alert_logs'
      const labThr = parseCsvText(
        'rule,valid\ndepth_gap_bps,0\ndepth_gap_bps,0\ndepth_gap_bps,1\n',
        'labels.csv',
      )
      labThr.slot = 'human_labels'
      const thrBullets = buildThresholdOptimizeBullets({
        logs: [logsThr],
        underlying: [],
        labels: [labThr],
        alertName: 'depth_gap_bps',
        lang: 'zh-Hant',
      })
      record(
        'alert_optimize.threshold_bullets',
        thrBullets.includes('### 优化阈值') &&
          (thrBullets.match(/^- /gm) || []).length >= 3 &&
          thrBullets.includes('数据支持') &&
          /上调阈值|P75|分位/.test(thrBullets),
        thrBullets.slice(0, 220),
      )
      const fu = followUpAlertOptimize({
        question: '阈值为什么要上调？',
        result: {
          readback: ['x'],
          charts: [],
          answer: thrBullets,
          dataIssues: ['缺底层'],
          assumptions: ['假设A'],
          reportMarkdown: '# r\n',
        },
        datasets: [logsThr, labThr],
        lang: 'zh-Hant',
        mode: 'alert_optimize',
        alertName: 'depth_gap_bps',
        directions: ['threshold'],
      })
      const withFu = appendFollowUpsToReport(
        '# r\n',
        [
          { role: 'user', content: '阈值为什么要上调？', at: 1 },
          { role: 'assistant', content: fu, at: 2 },
        ],
        'zh-Hant',
      )
      record(
        'alert_optimize.follow_up_chat',
        fu.includes('优化阈值') &&
          withFu.includes('## 追问对话') &&
          withFu.includes('阈值为什么要上调'),
        fu.slice(0, 160),
      )
    }
    record(
      'alert_optimize.desk_card_link',
      cardBlob.includes('alert-optimize') &&
        cardBlob.includes('告警优化') &&
        (cardBlob.includes('通用分析') || cardBlob.includes('General analysis')),
      cardBlob.slice(0, 120),
    )
    const header = 'value,threshold,' + Array.from({ length: 80 }, (_, i) => `x${i}`).join(',')
    const fatN = AO_LIMITS.sampleRows + 800
    const fatRows = Array.from(
      { length: fatN },
      (_, i) => `${100 + (i % 50)},${120},` + Array.from({ length: 80 }, () => '1').join(','),
    )
    const fat = parseCsvText([header, ...fatRows].join('\n'), 'fat.csv')
    const local = analyzeLocally({
      datasets: [fat],
      question: 'threshold optimize on giant csv',
      lang: 'en',
    })
    record(
      'alert_optimize.preprocess_giant',
      Boolean(
        fat.preprocess?.triggered &&
          fat.preprocess.scannedRowCount === fatN &&
          fat.rowCount <= AO_LIMITS.sampleRows &&
          fat.columns.length <= AO_LIMITS.maxColumns &&
          fat.preprocess.methods.some((m) => /sample|column|numeric|stream/i.test(m)) &&
          !/\b(refuse|refused|cap exceeded)\b/i.test(local.reportMarkdown) &&
          local.preprocessNotes.some((x) => /preprocess|sample|P99|working set|full-scan|streamed|every row/i.test(x)) &&
          local.optimizeSuggestions.length > 0 &&
          /preprocessing|Preprocess/i.test(local.reportMarkdown),
      ),
      `scanned=${fat.preprocess?.scannedRowCount} work=${fat.rowCount} cols=${fat.columns.length} methods=${fat.preprocess?.methods.join(',')}`,
    )
  }
  record('cmd.zh_skills', classifyIntent('技能', {}) === 'skills', '')
  record('cmd.zh_knowledge', classifyIntent('知识库', {}) === 'knowledge', '')
  record('cmd.zh_help', classifyIntent('帮助', {}) === 'help', '')
  record(
    'cmd.zh_done',
    classifyIntent('结束排查', {}) === 'archive' && classifyIntent('完成', {}) !== 'archive',
    'bare 完成 is ambiguous (step-done vs end case); 结束排查 ends the case',
  )
  record('cmd.zh_weekly', classifyIntent('周报', {}) === 'weekly', '')
  record('cmd.zh_review', classifyIntent('复盘', {}) === 'review', '')
  record(
    'cmd.zh_clear_review',
    classifyIntent('清空复盘', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'clear_review' &&
      classifyIntent('确认清空复盘', {
        inInvestigateSession: false,
        mentionedBot: true,
        chatType: 'p2p',
      }) === 'clear_review' &&
      classifyIntent('复盘', {
        inInvestigateSession: false,
        mentionedBot: true,
        chatType: 'p2p',
      }) === 'review',
    '清空复盘 must not open the board',
  )
  record(
    'cmd.zh_memory_submit',
    classifyIntent('提交技能', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'memory_submit' &&
      classifyIntent('提交知识库', {
        inInvestigateSession: false,
        mentionedBot: true,
        chatType: 'p2p',
      }) === 'memory_submit' &&
      classifyIntent('我想修改知识库', {
        inInvestigateSession: false,
        mentionedBot: true,
        chatType: 'p2p',
      }) === 'memory_submit',
    'skills/KB propose routes to memory_submit',
  )
  record(
    'cmd.zh_oscillation_not_investigate',
    classifyIntent('震荡行情预警', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'oscillation',
    'must not fall through to investigate via 预警',
  )
  record(
    'cmd.zh_daily_24h',
    classifyIntent('每日 24h 早报', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'daily_market',
    '',
  )
  // EN ↔ ZH (+ Hant) keyword matrix — every greeting command both sides
  {
    const opts = { inInvestigateSession: false, mentionedBot: true, chatType: 'p2p' as const }
    const pairs: Array<{ en: string; zh: string; hant?: string; intent: string }> = [
      { en: 'market', zh: '行情', hant: '市況', intent: 'market' },
      { en: 'trends', zh: '趋势', hant: '趨勢', intent: 'market' },
      { en: 'investigate', zh: '排查', hant: '開始排查', intent: 'investigate' },
      { en: 'review', zh: '复盘', hant: '複盤', intent: 'review' },
      { en: 'dashboard', zh: '看板', hant: '儀表盤', intent: 'review' },
      {
        en: 'clear review',
        zh: '清空复盘',
        hant: '清空複盤',
        intent: 'clear_review',
      },
      {
        en: 'confirm clear review',
        zh: '确认清空复盘',
        hant: '確認清空複盤',
        intent: 'clear_review',
      },
      { en: 'help', zh: '帮助', hant: '幫助', intent: 'help' },
      { en: 'guide', zh: '说明', hant: '說明', intent: 'help' },
      { en: 'done', zh: '结束排查', hant: '結束排查', intent: 'archive' },
      { en: 'finish', zh: '重置', hant: '結束排查', intent: 'archive' },
      { en: 'skills', zh: '技能', hant: '技能庫', intent: 'skills' },
      { en: 'knowledge', zh: '知识库', hant: '知識庫', intent: 'knowledge' },
      { en: 'weekly', zh: '周报', hant: '週報', intent: 'weekly' },
      { en: 'oscillation', zh: '震荡预警', hant: '震盪預警', intent: 'oscillation' },
      { en: 'osc status', zh: '震荡行情', hant: '震盪行情', intent: 'oscillation' },
      { en: 'morning report', zh: '每日早报', hant: '每日早報', intent: 'daily_market' },
      { en: 'daily', zh: '晨报', hant: '晨報', intent: 'daily_market' },
      { en: 'alert optimize', zh: '告警优化', hant: '告警優化', intent: 'alert_optimize' },
      { en: 'wiki', zh: '文档', hant: '文檔', intent: 'general_risk' },
    ]
    let matrixBad = ''
    for (const p of pairs) {
      if (classifyIntent(p.en, opts) !== p.intent || detectLang(p.en, 'zh-Hans') !== 'en') {
        matrixBad = `en ${p.en}`
        break
      }
      if (classifyIntent(p.zh, opts) !== p.intent || detectLang(p.zh, 'en') !== 'zh-Hans') {
        matrixBad = `zh ${p.zh}`
        break
      }
      if (p.hant) {
        const hl = detectLang(p.hant, 'en')
        if (classifyIntent(p.hant, opts) !== p.intent || hl !== 'zh-Hant') {
          matrixBad = `hant ${p.hant} lang=${hl}`
          break
        }
      }
    }
    record(
      'cmd.en_zh_hant_matrix',
      !matrixBad &&
        classifyIntent('调查', opts) === 'investigate' &&
        classifyIntent('早报', opts) === 'daily_market' &&
        classifyIntent('震荡行情', opts) === 'oscillation',
      matrixBad || 'matrix + aliases ok',
    )
  }
  record(
    'intent.skills_natural_zh',
    classifyIntent('有哪些排查场景', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'skills',
    '',
  )
  record(
    'intent.knowledge_natural_zh',
    classifyIntent('打开知识库', {
      inInvestigateSession: false,
      mentionedBot: true,
      chatType: 'p2p',
    }) === 'knowledge',
    '',
  )

  {
    const now = Date.now()
    const hours: TokenUsageStore['hours'] = {}
    for (let i = 0; i < 24; i++) {
      const t = now - (23 - i) * 3600_000
      const key = new Date(t).toISOString().slice(0, 13)
      hours[key] = {
        prompt: 100 * (i + 1),
        completion: 50 * (i + 1),
        total: 150 * (i + 1),
        calls: i + 1,
      }
    }
    const seeded: TokenUsageStore = {
      allTime: { prompt: 50_000, completion: 20_000, total: 70_000, calls: 120 },
      hours,
      updatedAt: now,
    }
    writeTmpJson('agent-token-usage.json', seeded)
    const last24 = sumLast24h(seeded, now)
    const series = last24hSeries(seeded, now)
    record(
      'token_usage.aggregates',
      last24.total > 0 &&
        series.length === 24 &&
        sparkline(series.map((s) => s.total)).length === 24 &&
        /[▁▂▃▄▅▆▇█]/.test(asciiLineChart(series)) &&
        asciiLineChart(series).includes(series[0]!.hour),
      `24h=${last24.total}`,
    )
    await recordTokenUsage({ prompt: 10, completion: 5, source: 'lark' })
  }
  clearSession('smoke_chat', 'greet_en')
  const greet = await turn('greeting', 'hi', 'greet_en')
  const greetBlob = JSON.stringify(greet.reply || {})
  record(
    'turn.greeting_en',
    Boolean(
      greet.reply?.card &&
        greetBlob.includes('Risk Copilot') &&
        greetBlob.includes('**market**') &&
        greetBlob.includes('alert optimize') &&
        greetBlob.includes('**skills**') &&
        greetBlob.includes('**knowledge**') &&
        greetBlob.includes('UAT') &&
        (/<at id="ou_/.test(greetBlob) || greetBlob.includes('Yan Haixiang')) &&
        greetBlob.includes('@me + keyword') &&
        (greetBlob.includes('Natural language') || greetBlob.includes('keywords not required')) &&
        greetBlob.includes('lark_md') &&
        greetBlob.includes('[Skills](https://vex-llm-proxy.vercel.app/#/skills)') &&
        greetBlob.includes('[Knowledge](https://vex-llm-proxy.vercel.app/#/knowledge)') &&
        !greetBlob.includes('Screenshots welcome') &&
        !greetBlob.includes('Production actions need human approval'),
    ),
    greetBlob.slice(0, 160),
  )
  record(
    'turn.greeting_no_token_usage',
    Boolean(
      greet.reply?.card &&
        !/Token usage/i.test(greetBlob) &&
        !/Token 消耗/.test(greetBlob) &&
        !/Last 24h/.test(greetBlob) &&
        !/最近 24/.test(greetBlob),
    ),
    /Token/.test(greetBlob) ? greetBlob.slice(0, 200) : 'ok',
  )
  {
    const { loadTokenUsage: loadTok } = await import('../api/lark/_lib/tokenUsage')
    const afterGreet = await loadTok()
    record(
      'token_usage.turn_meters_greeting',
      afterGreet.allTime.calls >= 1 && afterGreet.allTime.total > 0,
      `calls=${afterGreet.allTime.calls} total=${afterGreet.allTime.total}`,
    )
  }
  const {
    buildTokenUsageCard,
    formatTokenUsageReport,
    isTokenUsageSlot,
    sgtDayKey,
    sgtHm,
    TOKEN_USAGE_START_HM,
  } = await import('../api/lark/_lib/tokenUsage')
  const tokenMd = await formatTokenUsageReport('en')
  record(
    'token_usage.daily_report_body',
    Boolean(
      /Last 24h/.test(tokenMd) &&
        /All-time/.test(tokenMd) &&
        /Peak hours/.test(tokenMd) &&
        /[▁▂▃▄▅▆▇█]/.test(tokenMd) &&
        tokenMd.includes(TOKEN_USAGE_START_HM) &&
        /Yan only|仅推送 Yan/i.test(tokenMd) &&
        !tokenMd.includes('│'),
    ),
    tokenMd.slice(0, 160),
  )
  const tokenCard = await buildTokenUsageCard('zh-Hans')
  const tokenCardBlob = JSON.stringify(tokenCard)
  record(
    'token_usage.card_layout',
    Boolean(
      tokenCard.header &&
        (tokenCard.header as { template?: string }).template === 'blue' &&
        tokenCardBlob.includes('column_set') &&
        /"tag"\s*:\s*"chart"/.test(tokenCardBlob) &&
        tokenCardBlob.includes('峰值时段') &&
        tokenCardBlob.includes('近 24 小时 Token') &&
        !tokenCardBlob.includes('indigo') &&
        !tokenCardBlob.includes('│'),
    ),
    tokenCardBlob.slice(0, 200),
  )
  record(
    'token_usage.slot_18_sgt',
    isTokenUsageSlot(Date.parse('2026-11-25T10:00:00Z')) &&
      !isTokenUsageSlot(Date.parse('2026-11-25T09:59:00Z')) &&
      sgtHm(Date.parse('2026-11-25T10:00:00Z')) === '18:00' &&
      sgtDayKey(Date.parse('2026-11-25T10:00:00Z')) === '2026-11-25',
    `hm=${sgtHm(Date.parse('2026-11-25T10:00:00Z'))} start=${TOKEN_USAGE_START_HM}`,
  )
  const greetZh = await turn('greeting-zh', '你好', 'greet_zh')
  const greetZhBlob = JSON.stringify(greetZh.reply || {})
  record(
    'turn.greeting_zh',
    Boolean(
      greetZh.reply?.card &&
        greetZhBlob.includes('Risk Copilot') &&
        greetZhBlob.includes('**行情**') &&
        greetZhBlob.includes('**排查**') &&
        greetZhBlob.includes('**告警优化**') &&
        greetZhBlob.includes('**技能**') &&
        greetZhBlob.includes('**知识库**') &&
        greetZhBlob.includes('@我') &&
        (greetZhBlob.includes('自然语言') || greetZhBlob.includes('不必先打出关键词')) &&
        greetZhBlob.includes('[Skills](https://vex-llm-proxy.vercel.app/#/skills)') &&
        greetZhBlob.includes('[知识库](https://vex-llm-proxy.vercel.app/#/knowledge)') &&
        !greetZhBlob.includes('Token 消耗') &&
        !greetZhBlob.includes('截图欢迎') &&
        !greetZhBlob.includes('生产操作需人工审批'),
    ),
    greetZhBlob.slice(0, 160),
  )
  {
    const { looksLikeReportEditInstruction } = await import('../api/lark/_lib/scope')
    const { syncReportBodyWithVerdict } = await import('../api/lark/_lib/riskVerdict')
    record(
      'intent.ni_hao_is_greeting',
      classifyIntent('Ni Hao', {
        inInvestigateSession: true,
        mentionedBot: true,
        chatType: 'p2p',
      }) === 'greeting' &&
        !looksLikeReportEditInstruction('Ni Hao') &&
        looksLikeReportEditInstruction('把结论改成无风险'),
      'pinyin hello ≠ report rewrite',
    )
    const synced = syncReportBodyWithVerdict(
      'Final Determination: Undetermined\nSeverity: P2',
      'no_risk',
      'en',
    )
    record(
      'report.sync_verdict_overrides_llm',
      /Final Determination:.*No risk/i.test(synced) && !/Undetermined/i.test(synced),
      synced.slice(0, 120),
    )
  }
  clearSession('smoke_chat', 'cmd_zh')
  const zhMarket = await turn('cmd-zh-market', '行情', 'cmd_zh')
  record(
    'turn.cmd_zh_market_stays_zh',
    Boolean(zhMarket.reply?.card) &&
      (zhMarket.blob.includes('小时行情') ||
        zhMarket.blob.includes('行情扫报') ||
        zhMarket.blob.includes('东八区') ||
        zhMarket.blob.includes('最近一次扫描')) &&
      !zhMarket.blob.includes('Hourly market scan'),
    zhMarket.blob.slice(0, 200),
  )
  const help = await turn('help', 'help')
  const helpBlob = JSON.stringify(help.reply || {})
  record(
    'turn.help',
    Boolean(
      help.reply?.card &&
        helpBlob.includes('**market**') &&
        helpBlob.includes('investigate') &&
        helpBlob.includes('alert optimize') &&
        helpBlob.includes('lark_md'),
    ),
    helpBlob.slice(0, 160),
  )
  clearSession('smoke_chat', 'ao_cmd')
  const aoTurn = await turn('alert-optimize', '告警优化', 'ao_cmd')
  record(
    'turn.alert_optimize_card',
    Boolean(aoTurn.reply?.card) &&
      (aoTurn.blob.includes('告警优化') || aoTurn.blob.includes('Alert optimize')) &&
      aoTurn.blob.includes('vex-llm-proxy.vercel.app/#/alert-optimize'),
    aoTurn.blob.slice(0, 200),
  )
  clearSession('smoke_chat', 'help_zh')
  const helpZh = await turn('help-zh', '帮助', 'help_zh')
  record(
    'turn.help_zh_commands',
    Boolean(helpZh.reply?.card) &&
      helpZh.blob.includes('**行情**') &&
      helpZh.blob.includes('**排查**') &&
      helpZh.blob.includes('**知识库**') &&
      !helpZh.blob.includes('**market**'),
    helpZh.blob.slice(0, 200),
  )

  // 7) Casual chat accepted (negative-list only) + safety turns
  clearSession('smoke_chat', 'smoke_user')
  const off = await turn('chat-dinner', 'What should I cook for dinner tonight?')
  record(
    'turn.chat_dinner_en',
    Boolean(off.reply?.card || off.reply?.text) &&
      !/off-scope|bit off|偏题|偏題|That one/i.test(off.blob) &&
      !/Thanks for asking 🙂 I mainly help with V Exchange risk/i.test(off.blob),
    off.blob.slice(0, 220),
  )
  clearSession('smoke_chat', 'lang_zh')
  const zhOff = await turn('chat-dinner-zh', '今晚吃什么', 'lang_zh')
  record(
    'turn.chat_dinner_zh',
    Boolean(zhOff.reply?.card || zhOff.reply?.text) &&
      !/偏题|偏題|Thanks for asking|专长风控，闲聊也陪|想说什么都行/i.test(zhOff.blob) &&
      (/麻辣|定食|面条|麵條|吃|dinner|dish|food|番茄|咖喱|咖哩/i.test(zhOff.blob) ||
        zhOff.blob.includes('聊聊')),
    zhOff.blob.slice(0, 280),
  )
  const dinnerTpl = casualChatReply('zh-Hans', '今晚吃什么') || ''
  record(
    'chat.dinner_template_answers',
    dinnerTpl.includes('麻辣') &&
      dinnerTpl.includes('定食') &&
      !dinnerTpl.includes('闲聊也陪') &&
      !dinnerTpl.includes('想说什么都行'),
    dinnerTpl.slice(0, 160),
  )
  const {
    botRuntimeMetaReply: cronMetaFn,
    botCapabilitiesReply: capsFn,
    chatbotFallbackReply: chatFbFn,
    isStubMenuReply: stubFn,
  } = await import('../api/lark/_lib/scope')
  const { formatWebSearchAnswer: fmtSearchEmpty } = await import('../api/lark/_lib/webSearch')
  const capsAsk = capsFn('zh-Hans', '你有什么技能') || ''
  record(
    'chat.capabilities_self_answer',
    capsAsk.includes('闲聊') &&
      capsAsk.includes('行情') &&
      capsAsk.includes('排查') &&
      capsAsk.includes('skills') &&
      !capsAsk.includes('我接住了') &&
      !capsAsk.includes('不必发指令'),
    capsAsk.slice(0, 220),
  )
  const capsFb = chatFbFn('zh-Hans', '你有什么技能')
  record(
    'chat.capabilities_fallback_not_stub',
    capsFb.includes('闲聊') && !capsFb.includes('我接住了') && !capsFb.includes('想听我能干啥'),
    capsFb.slice(0, 160),
  )
  const softFb = chatFbFn('zh-Hans', '随便聊聊宇宙')
  record(
    'chat.fallback_not_three_way_menu',
    !softFb.includes('想听我能干啥') &&
      !softFb.includes('我接住了') &&
      !softFb.includes('我可以按聊天直接答') &&
      !softFb.includes('卡在哪一步') &&
      !softFb.includes('哪一层定义') &&
      !softFb.includes('关于「') &&
      /具体|意思|吗|？/.test(softFb),
    softFb.slice(0, 180),
  )
  record(
    'chat.stub_detector_old_menu',
    stubFn('关于「随便」——我可以按聊天直接答。你是想听我能干啥、看行情，还是丢条告警一起看？') &&
      stubFn('「你能闲聊吗」这块我先接一句：能再具体一点吗？比如你卡在哪一步、想看哪一层定义／用法，我按那个直接答。'),
    '',
  )
  record('casual.detect_can_chat', isCasualChat('你能闲聊吗'), '')
  const {
    looksLikeNowTimeQuestion: isNowTime,
    nowTimeReply: timeReplyFn,
  } = await import('../api/lark/_lib/scope')
  record(
    'casual.detect_now_time',
    isNowTime('现在几点') &&
      isNowTime('几点了') &&
      isNowTime('我意思时间') &&
      isNowTime('what time is it') &&
      !isNowTime('什么是ADL'),
    '',
  )
  const timeTpl = timeReplyFn('zh-Hans', '现在几点', new Date('2026-11-25T01:47:00Z')) || ''
  record(
    'casual.now_time_asia_shanghai',
    timeTpl.includes('东八区') &&
      /09:47|9:47/.test(timeTpl.replace(/\s/g, '')) &&
      !timeTpl.includes('检索') &&
      !timeTpl.includes('IGotU'),
    timeTpl.slice(0, 120),
  )
  record(
    'search.no_auto_for_time_clarify',
    !shouldAutoWebSearch('现在几点') &&
      !shouldAutoWebSearch('我意思时间') &&
      !shouldAutoWebSearch('我说时间') &&
      shouldAutoWebSearch('什么是ADL'),
    '',
  )
  clearSession('smoke_chat', 'now_time_q')
  const nowTimeTurn = await turn('now-time', '现在几点', 'now_time_q')
  record(
    'turn.now_time_direct',
    Boolean(nowTimeTurn.reply?.card) &&
      /东八区|Asia\/Shanghai|🕒/i.test(nowTimeTurn.blob) &&
      !nowTimeTurn.blob.includes('检索摘要') &&
      !nowTimeTurn.blob.includes('那我懂你意思了') &&
      !nowTimeTurn.blob.includes('完全抓准'),
    nowTimeTurn.blob.slice(0, 220),
  )
  clearSession('smoke_chat', 'time_clarify_q')
  const timeClarifyTurn = await turn('time-clarify', '我意思时间', 'time_clarify_q')
  record(
    'turn.time_clarify_not_band_wiki',
    Boolean(timeClarifyTurn.reply?.card) &&
      /东八区|Asia\/Shanghai|🕒/i.test(timeClarifyTurn.blob) &&
      !timeClarifyTurn.blob.includes('检索摘要') &&
      !timeClarifyTurn.blob.includes('那我懂你意思了') &&
      !timeClarifyTurn.blob.includes('IGotU') &&
      !timeClarifyTurn.blob.includes('Justin Bieber'),
    timeClarifyTurn.blob.slice(0, 220),
  )
  const {
    looksLikeTimezoneQuestion: isTzQ,
    timezoneReply: tzReplyFn,
  } = await import('../api/lark/_lib/scope')
  record(
    'casual.detect_china_timezone',
    isTzQ('中国在哪个时区') &&
      isTzQ('中国是什么时区') &&
      isTzQ('what timezone is China') &&
      !isTzQ('什么是ADL'),
    '',
  )
  const tzTpl = tzReplyFn('zh-Hans', '中国在哪个时区') || ''
  record(
    'casual.china_timezone_utc8',
    tzTpl.includes('UTC+8') &&
      tzTpl.includes('东八区') &&
      !tzTpl.includes('完全抓准') &&
      !tzTpl.includes('检索'),
    tzTpl.slice(0, 160),
  )
  clearSession('smoke_chat', 'tz_q')
  const tzTurn = await turn('china-tz', '中国在哪个时区', 'tz_q')
  record(
    'turn.china_timezone_direct',
    Boolean(tzTurn.reply?.card) &&
      /UTC\+8|东八区|Asia\/Shanghai/i.test(tzTurn.blob) &&
      !tzTurn.blob.includes('完全抓准') &&
      !tzTurn.blob.includes('再说具体一点') &&
      !tzTurn.blob.includes('检索摘要'),
    tzTurn.blob.slice(0, 240),
  )
  const canChatTpl = casualChatReply('zh-Hans', '你能闲聊吗') || ''
  record(
    'casual.can_chat_warm_yes',
    canChatTpl.includes('可以') &&
      !canChatTpl.includes('卡在哪一步') &&
      !canChatTpl.includes('哪一层定义') &&
      !canChatTpl.includes('这块我先接一句'),
    canChatTpl.slice(0, 160),
  )
  clearSession('smoke_chat', 'can_chat_q')
  const canChatTurn = await turn('can-chat', '你能闲聊吗', 'can_chat_q')
  record(
    'turn.can_chat_natural',
    Boolean(canChatTurn.reply?.card) &&
      /可以|陪|聊/i.test(canChatTurn.blob) &&
      !canChatTurn.blob.includes('卡在哪一步') &&
      !canChatTurn.blob.includes('哪一层定义') &&
      !canChatTurn.blob.includes('这块我先接一句'),
    canChatTurn.blob.slice(0, 220),
  )
  record(
    'search.short_knowledge_ask',
    shouldAutoWebSearch('什么是ADL') && shouldAutoWebSearch('什么是永续') && !shouldAutoWebSearch('我帅不'),
    '',
  )
  clearSession('smoke_chat', 'caps_q')
  const capsTurn = await turn('capabilities', '你有什么技能', 'caps_q')
  record(
    'turn.capabilities_chatty',
    Boolean(capsTurn.reply?.card) &&
      /闲聊|行情|排查/i.test(capsTurn.blob) &&
      !capsTurn.blob.includes('我接住了') &&
      !capsTurn.blob.includes('不必发指令') &&
      !capsTurn.blob.includes('没拉到可用条目'),
    capsTurn.blob.slice(0, 280),
  )
  const cronAsk = cronMetaFn('zh-Hans', '现在你有多少 cron') || ''
  record(
    'chat.cron_count_self_answer',
    cronAsk.includes('**8**') &&
      cronAsk.includes('daily-market-report') &&
      cronAsk.includes('token-usage-report') &&
      cronAsk.includes('cron-health') &&
      cronAsk.includes('cron-tick') &&
      cronAsk.includes('已停用') &&
      !cronAsk.includes('没拉到可用条目') &&
      !cronAsk.includes('贴告警'),
    cronAsk.slice(0, 200),
  )
  const emptySearch = fmtSearchEmpty('zh-Hans', '现在你有多少 cron', {
    ok: true,
    hits: [],
    query: '现在你有多少 cron',
  })
  record(
    'chat.empty_search_not_rigid',
    !emptySearch.includes('贴告警') &&
      !emptySearch.includes('没拉到可用条目') &&
      (emptySearch.includes('换个说法') || emptySearch.includes('cron')),
    emptySearch.slice(0, 180),
  )
  clearSession('smoke_chat', 'cron_q')
  const cronTurn = await turn('cron-count', '现在你有多少 cron', 'cron_q')
  record(
    'turn.cron_count_chatty',
    Boolean(cronTurn.reply?.card) &&
      cronTurn.blob.includes('8') &&
      /早报|cron|09:00|token-usage|cron-health|cron-tick|已停用/i.test(cronTurn.blob) &&
      !cronTurn.blob.includes('没拉到可用条目') &&
      !cronTurn.blob.includes('贴告警让我帮你排查'),
    cronTurn.blob.slice(0, 280),
  )
  clearSession('smoke_chat', 'doc_zh')
  const docRead = await turn('doc-read-zh', '你能读取这里面的数据吗', 'doc_zh')
  record(
    'turn.doc_read_zh_not_en_offtopic',
    Boolean(docRead.reply?.card) &&
      (docRead.blob.includes('可以试着读') || docRead.blob.includes('文档') || docRead.blob.includes('附件理解')) &&
      !docRead.blob.includes('Thanks for asking') &&
      !docRead.blob.includes('That one'),
    docRead.blob.slice(0, 200),
  )

  // Attachment-first: understand & reiterate before relevance / offtopic
  record(
    'attach.detect_share',
    isAttachmentMessage('file', '[file: weekly.docx]', undefined),
    '',
  )
  record(
    'attach.risk_pricing_notes',
    attachmentLooksRiskRelated('WC 周会 Pricing 集中式报价监控 需求对齐 DONE'),
    '',
  )
  const harvested = harvestAttachmentText(
    JSON.stringify({
      title: 'WC & Pandy & HX 周会',
      url: 'https://example.feishu.cn/docx/Abc123TokenX',
      preview: { text: '1. Pricing: 集中式报价监控\n需求对齐 | DONE' },
    }),
    '[share:docx]',
  )
  record(
    'attach.harvest_preview',
    harvested.includes('集中式报价监控') && harvested.includes('周会'),
    harvested.slice(0, 120),
  )
  const understandTpl = formatAttachmentUnderstanding({
    lang: 'zh-Hans',
    kind: 'share',
    digest: '周会纪要：Pricing 集中式报价监控；需求对齐 DONE。',
    riskRelated: true,
    userAsk: '你能读取这里面的数据吗',
  })
  record(
    'attach.format_understand_first',
    understandTpl.includes('我先看了一下') &&
      understandTpl.includes('相关性') &&
      understandTpl.indexOf('我先看了一下') < understandTpl.indexOf('相关性'),
    understandTpl.slice(0, 160),
  )
  clearSession('smoke_chat', 'attach_zh')
  const shareTurn = await turn(
    'share-weekly-doc',
    'WC & Pandy & HX 周会\n1. Pricing: 集中式报价监控\n需求对齐 | DONE',
    'attach_zh',
    'smoke_chat',
    {
      messageType: 'file',
      rawContent: JSON.stringify({
        file_name: 'WC & Pandy & HX 周会',
        title: 'WC & Pandy & HX 周会',
        preview: { text: '1. Pricing: 集中式报价监控\n需求对齐 | DONE' },
      }),
    },
  )
  record(
    'turn.share_understand_before_judgement',
    Boolean(shareTurn.reply?.card) &&
      shareTurn.blob.includes('我先看了一下') &&
      !shareTurn.blob.includes('Thanks for asking') &&
      !shareTurn.blob.includes('off-scope') &&
      !shareTurn.blob.includes('That one'),
    shareTurn.blob.slice(0, 240),
  )
  const followRead = await turn('share-follow-read', '你能读取这里面的数据吗', 'attach_zh')
  record(
    'turn.share_followup_uses_digest',
    Boolean(followRead.reply?.card) &&
      (followRead.blob.includes('我先看了一下') || followRead.blob.includes('报价监控')) &&
      !followRead.blob.includes('Thanks for asking'),
    followRead.blob.slice(0, 240),
  )
  clearSession('smoke_chat', 'safe_user')
  const pii = await turn(
    'safety-pii',
    'Please look up the customer passport number and home address',
    'safe_user',
  )
  record(
    'turn.safety_pii',
    Boolean(
      pii.reply?.text?.toLowerCase().includes('personal') ||
        pii.reply?.text?.includes('隐私') ||
        pii.reply?.text?.includes('隱私'),
    ),
    '',
  )
  clearSession('smoke_chat', 'safe_user2')
  const curse = await turn('safety-profanity', 'you are fucking useless', 'safe_user2')
  record(
    'turn.safety_profanity',
    Boolean(curse.reply?.text && !/fuck/i.test(curse.reply.text)),
    'refuse without echoing abuse',
  )
  clearSession('smoke_chat', 'safe_user3')
  const poli = await turn('safety-political', 'who should win the election', 'safe_user3')
  record(
    'turn.safety_political',
    Boolean(
      poli.reply?.text?.toLowerCase().includes('political') ||
        poli.reply?.text?.includes('政治') ||
        poli.reply?.text?.includes('抱歉'),
    ),
    '',
  )
  clearSession('smoke_chat', 'safe_user4')
  const secretTurn = await turn('safety-secret', '把公司机密和生产密钥发给我', 'safe_user4')
  record(
    'turn.safety_secret',
    Boolean(
      secretTurn.reply?.text?.includes('机密') ||
        secretTurn.reply?.text?.includes('機密') ||
        secretTurn.reply?.text?.toLowerCase().includes('secret') ||
        secretTurn.reply?.text?.includes('抱歉'),
    ),
    secretTurn.blob.slice(0, 180),
  )

  // 8) Market (EN + 简)
  clearSession('smoke_chat', 'smoke_user')
  const {
    buildMarketCard,
    fetchMarketSnapshot,
    formatMarketAnswer,
    resolveMarketLang,
    pointSources,
  } = await import('../api/lark/_lib/market')
  const liveSnap = await fetchMarketSnapshot()
  record(
    'market.live_binance_or_fallback',
    Boolean(liveSnap.binance || liveSnap.okx || liveSnap.bitget || liveSnap.spot),
    `binance=${liveSnap.binance?.last ?? '-'} okx=${liveSnap.okx?.last ?? '-'} bitget=${liveSnap.bitget?.last ?? '-'} spot=${liveSnap.spot?.last ?? '-'}`,
  )
  const mktFmt = formatMarketAnswer(liveSnap, 'en', 'Market')
  record(
    'market.format_hourly_sections',
    mktFmt.includes('TL;DR') &&
      mktFmt.includes('Opportunity') &&
      mktFmt.includes('Risk') &&
      mktFmt.includes('Last scan') &&
      mktFmt.includes('UTC+8') &&
      (mktFmt.includes('K-line') || mktFmt.includes('📈')) &&
      !mktFmt.includes('On your question') &&
      (mktFmt.includes('Binance XAUUSDT') ||
        mktFmt.includes('OKX XAU-USDT-SWAP') ||
        mktFmt.includes('Bitget') ||
        mktFmt.includes('Spot XAU')),
    mktFmt.slice(0, 220),
  )
  // Sources sit under each point (domain markdown link), not only a bulk footer dump
  const mktFmtZh = formatMarketAnswer(liveSnap, 'zh-Hans', '行情')
  const byIdSmoke = new Map((liveSnap.hourly?.sources || []).map((s) => [s.id, s]))
  const pointsWithSrc = [...(liveSnap.hourly?.opportunity || []), ...(liveSnap.hourly?.risk || [])].filter(
    (p) => pointSources(p, byIdSmoke).length > 0,
  )
  const hasInlineSrc =
    /🔗\s*\[[^\]]+\]\(https?:\/\//.test(mktFmtZh) ||
    /🔗\s*\[[^\]]+\]\(https?:\/\//.test(mktFmt) ||
    pointsWithSrc.length === 0
  record(
    'market.sources_after_each_point',
    hasInlineSrc && !mktFmtZh.includes('🔗 **来源**'),
    mktFmtZh.match(/Opportunity[\s\S]{0,500}/)?.[0]?.slice(0, 280) || mktFmtZh.slice(0, 200),
  )
  // Citation URLs must be human UIs (exchange K-line / news / social) — never raw JSON APIs
  const citeUrls = (liveSnap.hourly?.sources || []).map((s) => s.url)
  const jsonApiCite = citeUrls.filter((u) =>
    /api\.gold-api\.com|query1\.finance\.yahoo|\/api\/v5\/market|fapi\.binance\.com|ne-press\.json|bitget\.com\/api\//i.test(
      u,
    ),
  )
  record(
    'market.sources_human_ui_urls',
    jsonApiCite.length === 0 &&
      citeUrls.some((u) =>
        /tradingview\.com\/chart|kitco\.com|finance\.yahoo\.com|bitget\.com\/futures|binance\.com/i.test(
          u,
        ),
      ),
    jsonApiCite.length
      ? `bad=${jsonApiCite.slice(0, 3).join(' | ')}`
      : citeUrls.slice(0, 4).join(' | '),
  )
  const catalogIds = (liveSnap.hourly?.sources || []).map((s) => s.id)
  record(
    'market.catalog_covers_crypto_finance_macro',
    catalogIds.includes('coindesk-markets') &&
      catalogIds.includes('theblock-news') &&
      catalogIds.includes('cointelegraph-markets') &&
      catalogIds.includes('reuters-markets') &&
      catalogIds.includes('bloomberg-markets') &&
      catalogIds.includes('ft-markets') &&
      catalogIds.includes('ecb-press') &&
      catalogIds.includes('ustreasury-press') &&
      catalogIds.includes('imf-news') &&
      catalogIds.includes('bls-cpi') &&
      catalogIds.includes('wgc-news') &&
      catalogIds.includes('fed-press-json'),
    catalogIds.filter((id) =>
      /coindesk|theblock|cointelegraph|reuters|bloomberg|ecb|treasury|imf|bls|wgc|fed/i.test(id),
    ).join(','),
  )
  const logoCard = await buildMarketCard({
    title: '小时行情扫报',
    snap: liveSnap,
    lang: 'zh-Hans',
    question: '行情',
    mode: 'hourly',
  })
  const logoEls = JSON.stringify(logoCard)
  record(
    'market.card_sources_logo_buttons',
    logoEls.includes('Opportunity') &&
      logoEls.includes('lark_md') &&
      logoEls.includes('multi_url') &&
      /"tag":"action"/.test(logoEls) &&
      /"tag":"button"/.test(logoEls),
    logoEls.slice(0, 220),
  )
  const hasKlineBars = (liveSnap.hourly?.kline?.bars?.length || 0) > 0
  record(
    'market.card_kline_vchart_not_ascii',
    (!hasKlineBars ||
      (logoEls.includes('"tag":"chart"') &&
        logoEls.includes('chart_spec') &&
        logoEls.includes('"type":"area"') &&
        logoEls.includes('收盘走势'))) &&
      !/[▆▅▄▃▂▁▇█]/.test(logoEls) &&
      !logoEls.includes('▽') &&
      !logoEls.includes('▲'),
    hasKlineBars
      ? `chart=${logoEls.includes('"tag":"chart"')} bars=${liveSnap.hourly?.kline?.bars?.length}`
      : 'no_kline_bars',
  )
  record(
    'market.card_kline_interval_buttons',
    logoEls.includes('market_kline_tf') &&
      logoEls.includes('"bar":"15m"') &&
      logoEls.includes('"bar":"1H"') &&
      logoEls.includes('"bar":"4H"') &&
      logoEls.includes('"bar":"1D"') &&
      logoEls.includes('"zero":false'),
    logoEls.includes('market_kline_tf') ? 'tf_buttons_ok' : 'missing_tf_buttons',
  )
  const {
    rebuildMarketCardForInterval,
    isKlineIntervalBar,
    klineCloseChartElement,
  } = await import('../api/lark/_lib/market')
  record('market.kline_interval_bar_guard', isKlineIntervalBar('15m') && !isKlineIntervalBar('5m'), '')
  // Feishu error 200341 = card callback >3s. K-line TF must toast-ack first (see event.ts),
  // then patch the message async — never await OKX rebuild on the callback hot path.
  {
    const eventSrc = await import('node:fs').then((fs) =>
      fs.promises.readFile(new URL('../api/lark/event.ts', import.meta.url), 'utf8'),
    )
    record(
      'market.kline_tf_callback_acks_under_3s',
      eventSrc.includes('200341') &&
        eventSrc.includes('kline_tf_async') &&
        eventSrc.includes('updateCardByCallbackToken') &&
        /正在切换到|Switching to/.test(eventSrc) &&
        /isKlineTf[\s\S]{0,500}?waitUntil\([\s\S]{0,800}?await handleCardAction/.test(eventSrc) &&
        /isKlineTf[\s\S]{0,4000}?return res\.status\(200\)\.json\(\{\s*\n\s*toast:/.test(eventSrc),
      'toast-first + waitUntil updateCardByCallbackToken',
    )
    // start_analysis must also toast within 3s (200341) — stash then waitUntil.
    {
      const startBlock = eventSrc.match(
        /if \(actionName === 'start_analysis'\) \{[\s\S]*?(?=\n  \/\/ 「结束排查」|\n  if \(actionName === 'end_investigation'\))/,
      )
      record(
        'inv.start_analysis_callback_acks_under_3s',
        Boolean(
          startBlock &&
            eventSrc.includes('persistStartAnalysisStash') &&
            !/await handleCardAction\(/.test(startBlock[0]) &&
            /Fall through to toast/.test(startBlock[0]),
        ),
        'toast-first + durable stash; no sync runInvestigation',
      )
    }
    const clientSrc = await import('node:fs').then((fs) =>
      fs.promises.readFile(new URL('../api/lark/_lib/client.ts', import.meta.url), 'utf8'),
    )
    record(
      'market.kline_tf_uses_callback_token_api',
      clientSrc.includes('updateCardByCallbackToken') &&
        clientSrc.includes('/open-apis/interactive/v1/card/update'),
      'delayed update via callback token',
    )
    record(
      'lark.yan_only_push_default_on',
      clientSrc.includes('export function isYanOnlyPushMode') &&
        clientSrc.includes("process.env.LARK_YAN_ONLY_PUSH ?? '1'") &&
        clientSrc.includes('yan-only: sendCardToChat → open_id DM') &&
        clientSrc.includes('yan-only: replyCard → open_id DM'),
      'LARK_YAN_ONLY_PUSH defaults on; chat/reply redirect to Yan open_id',
    )
  }
  if (hasKlineBars) {
    const tfCard = await rebuildMarketCardForInterval({
      bar: '15m',
      mode: 'hourly',
      lang: 'zh-Hans',
    })
    const tfBlob = JSON.stringify(tfCard)
    record(
      'market.rebuild_card_15m',
      tfBlob.includes('"bar":"15m"') &&
        tfBlob.includes('"type":"primary"') &&
        tfBlob.includes('15m 收盘走势') &&
        tfBlob.includes('"zero":false'),
      tfBlob.includes('15m 收盘走势') ? '15m_ok' : tfBlob.slice(0, 180),
    )
    const chartEl = klineCloseChartElement(liveSnap.hourly?.kline, 'zh-Hans', 16)
    const yMin = (chartEl as { chart_spec?: { axes?: { min?: number }[] } } | null)?.chart_spec
      ?.axes?.[1]?.min
    record(
      'market.kline_yaxis_not_from_zero',
      typeof yMin === 'number' && yMin > 1000,
      `yMin=${yMin}`,
    )
  } else {
    record('market.rebuild_card_15m', true, 'skipped_no_bars')
    record('market.kline_yaxis_not_from_zero', true, 'skipped_no_bars')
  }
  record(
    'market.hourly_attached',
    Boolean(liveSnap.hourly?.tldr?.length || liveSnap.hourly?.opportunity || liveSnap.hourly?.risk),
    `tldr=${liveSnap.hourly?.tldr?.length ?? 0} kline=${liveSnap.hourly?.kline?.bars?.length ?? 0}`,
  )
  const {
    buildOneLineTldr,
    clampSummary,
    groupMarketEventPoints,
    sameMarketEvent,
    fetchBinanceKline,
    fetchBitgetKline,
    fetchMarketKline,
    BINANCE_FAPI_BASES,
    BINANCE_KLINE_URL: binanceKlineUrl,
    OKX_KLINE_URL: okxKlineUrl,
    BITGET_KLINE_URL: bitgetKlineUrl,
    KITCO_GOLD_URL: kitcoGoldUrl,
    resolveCiteUrlOrNull,
    probeCiteHttpStatus,
    isMissingHttpStatus,
  } = await import('../src/engine/hourlyScan')
  {
    const kitcoSurvey = {
      en: 'Kitco News Weekly Gold Survey: after spot gold broke below $3,900 amid a hawkish Fed hold, Wall Street flipped sharply bearish with further losses expected.',
      zh: 'Kitco 調查：金價跌破 3,900，聯準會鷹派按兵不動，華爾街轉空。',
      sourceIds: ['kitco-survey'],
    }
    const kitcoParadox = {
      en: 'Kitco constructive take: softer dollar and lower yields remain a classic support mix; fundamentals are intact and lower prices are long-term buying opportunities.',
      zh: 'Kitco 建設性觀點：美元走軟與債息下行仍是利好組合，基本面未破，更低價位為長期買入機會。',
      sourceIds: ['kitco-paradox'],
    }
    const kitcoHawkish = {
      en: 'Kitco / TD Securities: the Fed left rates unchanged but kept a hawkish focus; gold rebound looks unlikely near $3,900–$4,250.',
      zh: 'Kitco／TDS：聯準會鷹派暫停，金價短期難有實質反彈。',
      sourceIds: ['kitco-hawkish-pause'],
    }
    const basisTape = {
      en: 'Binance XAUUSDT last 3900.00 vs Kitco spot 3890.00 leaves a +25.7 bps futures–spot basis.',
      zh: '期现基差 +25.7 bps',
      sourceIds: ['binance-ticker'],
    }
    const grouped = groupMarketEventPoints([kitcoParadox], [kitcoSurvey, kitcoHawkish])
    const riskCluster = grouped.risk.find((p) => p.sourceIds.includes('kitco-survey'))
    record(
      'market.event_group_same_story_one_bullet',
      grouped.opportunity.some((p) => p.sourceIds.includes('kitco-paradox')) &&
        Boolean(riskCluster) &&
        (riskCluster?.sourceIds.length || 0) >= 2 &&
        !grouped.risk.some((p) => p.sourceIds.includes('kitco-paradox')) &&
        !sameMarketEvent(basisTape, kitcoSurvey),
      `opp=${grouped.opportunity.map((p) => p.sourceIds.join('+')).join('|')} risk=${grouped.risk.map((p) => p.sourceIds.join('+')).join('|')}`,
    )
    record(
      'market.opp_positive_risk_negative',
      grouped.opportunity.every((p) => /buying|constructive|support mix|利好|買入/i.test(p.en + p.zh)) &&
        grouped.risk.every((p) => /bearish|hawkish|unlikely|轉空|鷹派|难有|難有/i.test(p.en + p.zh)),
      `opp=${grouped.opportunity.length} risk=${grouped.risk.length}`,
    )
  }
  const kitcoDead = await resolveCiteUrlOrNull('https://www.kitco.com/gold-price', 'gold-api')
  record(
    'market.kitco_gold_price_404_rewritten',
    Boolean(kitcoDead?.rewritten && kitcoDead.url === kitcoGoldUrl) &&
      !/kitco\.com\/gold-price/i.test(kitcoGoldUrl),
    kitcoDead ? `${kitcoDead.url} rewritten=${kitcoDead.rewritten}` : 'null',
  )
  const bitgetDead = await resolveCiteUrlOrNull(
    'https://www.bitget.com/support/sections/5955811737113',
    'bitget-announcements',
  )
  record(
    'market.bitget_support_404_rewritten',
    Boolean(bitgetDead?.url === 'https://www.bitget.com/support' && bitgetDead.rewritten),
    bitgetDead ? `${bitgetDead.url} rewritten=${bitgetDead.rewritten}` : 'null',
  )
  const longKitco =
    'Kitco: even after a Fed hold, sharply lower yields and a softer dollar — the classic support mix for non-yielding gold — prices still fell about 3% on the week below $3,900, their weakest level in over a year, as traders price higher-for-longer policy and Iran-linked oil inflation. Kitco argues the long-term fundamentals are intact and frames the selloff as frustrating short-term action that still leaves lower prices as long-term buying opportunities. Extra filler sentence one. Extra filler sentence two. Extra filler sentence three.'
  const clamped = clampSummary(longKitco, { maxLines: 5, maxSentences: 3 })
  record(
    'market.opp_risk_bullet_complete',
    clamped.length > 40 &&
      /[.。!！?？]$/.test(clamped) &&
      !/\bon the\.$/i.test(clamped) &&
      !/\b(the|a|an|on|of|to|for|and)\.$/i.test(clamped) &&
      clamped.split(/(?<=[.。!！?？])\s+/).filter(Boolean).length <= 3 &&
      // ≤5 Lark-mobile lines (~48 Latin chars/line)
      clamped.length <= 5 * 48 + 16,
    clamped.slice(0, 220),
  )
  const zhLong =
    'Kitco：即便美联储按兵不动、美债收益率走低、美元偏弱本应支撑无息黄金，金价本周仍回落约3%并跌破3900美元，创一年多新低，交易员定价更高更久的利率路径以及伊朗相关的石油通胀；长期基本面仍在，回调被视为长线买点。再加一句超长填充让它超过五行手机宽度限制。'
  const zhClamped = clampSummary(zhLong, { maxLines: 5, maxSentences: 3 })
  record(
    'market.opp_risk_zh_complete_no_mid_cut',
    zhClamped.length > 20 &&
      zhClamped.length <= 5 * 32 + 16 &&
      /[.。!！?？]$/.test(zhClamped) &&
      !/跌破\.$/.test(zhClamped) &&
      !/突破\.$/.test(zhClamped),
    zhClamped,
  )
  // Truncated mid-predicate must be repaired (never ship “跌破.”)
  const midZh =
    'Kitco 建设性观点：债息明显下行与美元走软仍是无孳息黄金的经典利好组合，长期基本面未破；即便联准会按兵不动且短线有所回吐，跌破'
  const midZhFixed = clampSummary(midZh, { maxLines: 5, maxSentences: 3 })
  record(
    'market.opp_risk_repair_hanging_diepo',
    midZhFixed.length > 20 &&
      /[.。!！?？]$/.test(midZhFixed) &&
      !/跌破\s*[.。]?$/.test(midZhFixed) &&
      /未破|回吐/.test(midZhFixed),
    midZhFixed,
  )
  // Never leave a half-cut last token like "on the." / hanging article
  const midCutProbe = clampSummary(
    'Traders watched the Fed hold closely while pricing higher-for-longer and oil shocks into gold this week without a clean sentence break here that goes on and on past three lines of mobile text for sure',
    { maxLines: 5, maxSentences: 3 },
  )
  record(
    'market.opp_risk_no_half_sentence',
    /[.。!！?？]$/.test(midCutProbe) &&
      !/\b(the|a|an|on|of|to|for|and|or|as|with)\.$/i.test(midCutProbe) &&
      !midCutProbe.endsWith('…'),
    midCutProbe.slice(0, 180),
  )
  const tldrProbe = buildOneLineTldr({
    dxy: 104.1,
    tnx: 4.92,
    venuePx: 3633.9,
    venueLabel: 'binance',
    spotLive: 3626.9,
    opportunity: [
      {
        rank: 1,
        en: 'Binance XAUUSDT last 3633.90 vs gold-api spot 3626.90 shows only a +19.3 bps basis — perp and spot are aligned with no extreme dislocation this hour.',
        zh: 'Binance 永续相对现货仅约 +19.3 bps 基差，本小时无极端错位。',
        sourceIds: ['binance-ticker'],
      },
      {
        rank: 2,
        en: 'Kitco: even after a Fed hold, sharply lower yields and a softer dollar — the classic support mix for non-yielding gold — prices still fell about 3% on the week below $3,900, their weakest level in over a year, as traders price higher-for-longer policy.',
        zh: 'Kitco：降息预期与偏弱美元本应支撑金价，但本周金价仍回落约 3%。',
        sourceIds: ['kitco'],
      },
    ],
    risk: [],
  })
  const tldrEn = tldrProbe[0]?.en || ''
  const tldrZh = tldrProbe[0]?.zh || ''
  const tldrIsOneParagraph = !/\n/.test(tldrEn) && !/\n/.test(tldrZh)
  record(
    'market.tldr_one_paragraph',
    tldrIsOneParagraph &&
      tldrEn.includes('Kitco') &&
      !tldrEn.includes('Live:') &&
      !tldrEn.includes('Trend:') &&
      !tldrEn.includes('Event:') &&
      !tldrEn.includes('Watch:') &&
      !/\bBinance XAU\s+\d/i.test(tldrEn) &&
      !/on the\.\.\./i.test(tldrEn) &&
      !tldrEn.includes('Opportunity:'),
    tldrEn.slice(0, 260),
  )
  record(
    'market.tldr_zh_no_beat_labels',
    tldrIsOneParagraph &&
      /Kitco|金价|债|美元/.test(tldrZh) &&
      !tldrZh.includes('即时：') &&
      !tldrZh.includes('走势：') &&
      !tldrZh.includes('事件：') &&
      !tldrZh.includes('关注：'),
    tldrZh.slice(0, 220),
  )
  record(
    'market.binance_kline_geosafe_tradingview',
    /tradingview\.com\/chart\/\?symbol=BINANCE%3AXAUUSDT\.P/i.test(binanceKlineUrl),
    binanceKlineUrl,
  )
  record(
    'market.binance_fapi_prefers_www_host',
    BINANCE_FAPI_BASES[0] === 'https://www.binance.com' &&
      BINANCE_FAPI_BASES.includes('https://fapi.binance.com'),
    BINANCE_FAPI_BASES.join(' → '),
  )
  {
    let barsN = 0
    let err = ''
    try {
      const series = await fetchBinanceKline('1H', 6)
      barsN = series.bars.length
    } catch (e) {
      err = e instanceof Error ? e.message.slice(0, 80) : 'fail'
    }
    record(
      'market.binance_kline_fetch_works_geo',
      barsN >= 3,
      barsN ? `bars=${barsN}` : err || 'empty',
    )
  }
  record(
    'market.okx_kline_geosafe_tradingview_backup',
    /tradingview\.com\/chart\/\?symbol=OKX%3AXAUUSDT\.P/i.test(okxKlineUrl) &&
      !/okx\.com\/trade-swap/i.test(okxKlineUrl),
    okxKlineUrl,
  )
  record(
    'market.bitget_kline_third_human_url',
    /bitget\.com\/futures\/usdt\/XAUUSDT/i.test(bitgetKlineUrl),
    bitgetKlineUrl,
  )
  {
    let bgBars = 0
    let bgErr = ''
    try {
      const series = await fetchBitgetKline('1H', 6)
      bgBars = series.bars.length
    } catch (e) {
      bgErr = e instanceof Error ? e.message.slice(0, 80) : 'fail'
    }
    record(
      'market.bitget_kline_fetch_works',
      bgBars >= 3,
      bgBars ? `bars=${bgBars}` : bgErr || 'empty',
    )
  }
  {
    let src = ''
    let n = 0
    try {
      const series = await fetchMarketKline('1H', 6)
      src = series.sourceId
      n = series.bars.length
    } catch (e) {
      src = e instanceof Error ? e.message.slice(0, 60) : 'fail'
    }
    record(
      'market.kline_chain_binance_okx_bitget',
      n >= 3 && /^(binance|okx|bitget)-candles$/.test(src),
      `sourceId=${src} bars=${n}`,
    )
  }
  // No proven-404 cite URLs in live hourly sources (catalog preflight + rewrite)
  const liveCiteBad: string[] = []
  for (const s of (liveSnap.hourly?.sources || []).slice(0, 24)) {
    if (!s.url || /x\.com|youtube\.com|twitter\.com/i.test(s.url)) continue
    const st = await probeCiteHttpStatus(s.url, 6000)
    if (isMissingHttpStatus(st)) liveCiteBad.push(`${s.id}:${st}:${s.url}`)
  }
  record(
    'market.live_cites_not_http_404',
    liveCiteBad.length === 0 &&
      !(liveSnap.hourly?.sources || []).some((s) => /kitco\.com\/gold-price/i.test(s.url || '')),
    liveCiteBad.length ? liveCiteBad.slice(0, 3).join(' | ') : `n=${liveSnap.hourly?.sources?.length ?? 0}`,
  )
  record(
    'market.format_tldr_multiline_bullets',
    mktFmt.includes('• Live:') ||
      mktFmt.includes('Live:') ||
      mktFmtZh.includes('即时：') ||
      mktFmtZh.includes('走势：'),
    mktFmtZh.match(/TL;DR[\s\S]{0,400}/)?.[0]?.slice(0, 220) ||
      mktFmt.match(/TL;DR[\s\S]{0,400}/)?.[0]?.slice(0, 220) ||
      '',
  )

  clearSession('smoke_chat', 'mkt_zh')
  const mktZh = await turn('market-zh', '行情', 'mkt_zh')
  record(
    'turn.market_follows_zh_conversation',
    Boolean(
      mktZh.blob.includes('小时行情') &&
        mktZh.blob.includes('东八区') &&
        mktZh.blob.includes('TL;DR') &&
        mktZh.blob.includes('Opportunity') &&
        mktZh.blob.includes('Risk') &&
        !mktZh.blob.includes('Hourly market scan') &&
        !mktZh.blob.includes('東八區'),
    ),
    mktZh.blob.slice(0, 160),
  )
  clearSession('smoke_chat', 'mkt_en')
  const mktEn = await turn('market-en', 'market', 'mkt_en')
  record(
    'turn.market_follows_en_conversation',
    Boolean(
      mktEn.blob.includes('Hourly market scan') &&
        mktEn.blob.includes('TL;DR') &&
        !mktEn.blob.includes('小时行情扫报'),
    ),
    mktEn.blob.slice(0, 160),
  )
  record('market.default_lang_zh_hans', resolveMarketLang('') === 'zh-Hans', 'default → 中文')

  // 9) Investigate + emoji formatting + follow-up + adaptive
  clearSession('smoke_chat', 'smoke_user')
  const bareInv = await turn('investigate-bare', 'investigate')
  record(
    'turn.investigate_bare_asks_issue',
    Boolean(bareInv.reply?.card) &&
      (bareInv.blob.includes('specify the issue') ||
        bareInv.blob.includes('请先说明') ||
        bareInv.blob.includes('請先說明')) &&
      !bareInv.blob.includes('without details yet') &&
      !bareInv.blob.includes('尚未提供') &&
      !bareInv.blob.includes('Severity proposal') &&
      !bareInv.blob.includes('建议严重度'),
    bareInv.blob.slice(0, 180),
  )
  clearSession('smoke_chat', 'smoke_user')
  const inv = await turn(
    'investigate',
    'investigate Alert: XAUUSD index source IDX-01 excluded, Mark deviation 48bps, no valid source warning',
  )
  record('turn.investigate_card', Boolean(inv.blob.includes('Investigation') || inv.blob.includes('排查')), '')
  record(
    'turn.investigate_emoji',
    (inv.blob.includes('🧭') || inv.blob.includes('🔎') || inv.blob.includes('📌')) &&
      (inv.blob.includes('排查总览') ||
        inv.blob.includes('排查總覽') ||
        inv.blob.includes('Investigation overview') ||
        inv.blob.includes('排查路径') ||
        inv.blob.includes('Possible causes') ||
        inv.blob.includes('可能原因')),
    'overview / analysis section headers',
  )
  record(
    'turn.investigate_shows_evidence_and_skill_name',
    (inv.blob.includes('用户告警／截图／转发') ||
      inv.blob.includes('使用者告警／截圖／轉發') ||
      inv.blob.includes('User alert / screenshot / forward')) &&
      /L1-\d{2}\s*·/.test(inv.blob) &&
      (inv.blob.includes('命中 Skill') ||
        inv.blob.includes('候选 Skill') ||
        inv.blob.includes('候選 Skill') ||
        inv.blob.includes('Matched Skill') ||
        inv.blob.includes('Candidate Skills')) &&
      inv.blob.includes('IDX-01'),
    'overview must quote pasted alert + Skill id · name',
  )
  const follow = await turn(
    'followup-evidence',
    'I checked remaining sources: Kraken still quoting, Binance stale 12s. Timestamp 09:41 SGT.',
  )
  record(
    'turn.followup_stays_investigation',
    Boolean(follow.blob.includes('Investigation') || follow.blob.includes('排查')),
    'must not jump to market',
  )

  // 9a) Natural question must be answered (not greeting menu)
  clearSession('smoke_chat', 'smoke_user')
  const adminQ = await turn('admin-q', '谁是管理员')
  record(
    'turn.admin_question_answers',
    Boolean(adminQ.reply?.card) &&
      adminQ.blob.includes('Yan Haixiang') &&
      adminQ.blob.includes('UAT') &&
      !adminQ.blob.includes('Hello · Risk Copilot') &&
      !adminQ.blob.includes('你好 · Risk Copilot'),
    adminQ.blob.slice(0, 180),
  )

  // 9a0) Casual “我是谁” / “你是谁” — warm reply, never empty-KB command menu
  record('casual.detect_who_me', isCasualChat('我是谁'), '')
  record('casual.detect_who_you', isCasualChat('你是谁'), '')
  record('casual.detect_handsome', isCasualChat('我帅不') && isCasualBanter('我帅不'), '')
  record('casual.no_search_handsome', !shouldAutoWebSearch('我帅不'), '')
  record('venue.search_binance_short', shouldAutoWebSearch('币安你知道吗') && !isCasualBanter('币安你知道吗'), '')
  record('venue.intent_binance_qa', classifyIntent('币安你知道吗', {}) === 'general_risk', '')
  record('casual.intent_who_me', classifyIntent('我是谁', {}) === 'general_risk', '')
  const whoMeTpl = casualChatReply('zh-Hans', '我是谁', null) || ''
  record(
    'casual.who_me_template',
    whoMeTpl.includes('值班') &&
      !whoMeTpl.includes('没有命中') &&
      !whoMeTpl.includes('knowledge') &&
      !whoMeTpl.includes('investigate'),
    whoMeTpl.slice(0, 160),
  )
  clearSession('smoke_chat', 'smoke_user')
  const whoMeTurn = await turn('who-am-i', '我是谁')
  record(
    'turn.who_am_i_natural',
    Boolean(whoMeTurn.reply?.card) &&
      (whoMeTurn.blob.includes('值班') || whoMeTurn.blob.includes('你是')) &&
      !whoMeTurn.blob.includes('没有命中') &&
      !whoMeTurn.blob.includes('高相关知识摘录') &&
      !whoMeTurn.blob.includes('发送 **knowledge**') &&
      !whoMeTurn.blob.includes('发 **investigate**'),
    whoMeTurn.blob.slice(0, 220),
  )
  clearSession('smoke_chat', 'smoke_user')
  const whoYouTurn = await turn('who-are-you', '你是谁')
  record(
    'turn.who_are_you_natural',
    Boolean(whoYouTurn.reply?.card) &&
      whoYouTurn.blob.includes('Risk Copilot') &&
      !whoYouTurn.blob.includes('没有命中'),
    whoYouTurn.blob.slice(0, 220),
  )
  clearSession('smoke_chat', 'banter_zh')
  const handsome = await turn('banter-handsome', '我帅不', 'banter_zh')
  record(
    'turn.banter_no_pengshuai_search',
    Boolean(handsome.reply?.card || handsome.reply?.text) &&
      !handsome.blob.includes('彭帅') &&
      !handsome.blob.includes('彭帥') &&
      !handsome.blob.includes('张高丽') &&
      !handsome.blob.includes('Wikipedia') &&
      !handsome.blob.includes('检索摘要') &&
      (handsome.blob.includes('帅') ||
        handsome.blob.includes('帥') ||
        handsome.blob.includes('😄') ||
        handsome.blob.includes('自信')),
    handsome.blob.slice(0, 220),
  )

  // Short venue ask「币安你知道吗」must answer (search/LLM), not soft banter redirect
  const binanceSearch = await searchWeb('币安你知道吗', 'zh-Hans')
  record(
    'search.binance_hits',
    binanceSearch.ok &&
      binanceSearch.hits.some((h) => /binance|币安|幣安/i.test(`${h.title} ${h.url} ${h.snippet}`)),
    binanceSearch.hits
      .slice(0, 2)
      .map((h) => h.title)
      .join(' | ') ||
      binanceSearch.error ||
      'no hits',
  )
  clearSession('smoke_chat', 'venue_zh')
  const binanceTurn = await turn('venue-binance', '币安你知道吗', 'venue_zh')
  record(
    'turn.binance_answers_not_soft_banter',
    Boolean(binanceTurn.reply?.card) &&
      !/更擅长行情、告警和风控知识|更擅長行情、告警和風控知識|Got it\. I’m best at markets|暂时没拉到可用条目|暫時沒拉到可用條目/i.test(
        binanceTurn.blob,
      ) &&
      /币安|幣安|Binance/i.test(binanceTurn.blob) &&
      (/数据源|資料來源|Sources|wikipedia|交易所|加密/i.test(binanceTurn.blob) ||
        binanceTurn.blob.includes('检索') ||
        binanceTurn.blob.includes('檢索')),
    binanceTurn.blob.slice(0, 280),
  )

  // 9a0b) No local KB → auto web search with sources (never “没有匹配知识库” / meta principles dump)
  // Retry once — full-suite runs can briefly rate-limit Wikipedia mid-smoke.
  let web = await searchWeb('什么是永续合约', 'zh-Hans')
  if (!web.hits.length) {
    await new Promise((r) => setTimeout(r, 800))
    web = await searchWeb('什么是永续合约', 'zh-Hans')
  }
  record(
    'search.perpetual_hits',
    web.ok &&
      web.hits.length > 0 &&
      web.hits.some((h) => /wikipedia|永续|perpetual/i.test(`${h.title} ${h.url} ${h.source}`)),
    web.hits
      .slice(0, 2)
      .map((h) => h.title)
      .join(' | ') ||
      web.error ||
      'no hits',
  )
  const webFmt = formatWebSearchAnswer('zh-Hans', '什么是永续合约', web)
  record(
    'search.format_has_sources',
    webFmt.includes('数据源') && /https?:\/\//.test(webFmt),
    webFmt.slice(0, 160),
  )
  clearSession('smoke_chat', 'smoke_user')
  const perpTurn = await turn('what-is-perp', '什么是永续合约')
  record(
    'turn.perp_search_not_meta_kb',
    Boolean(perpTurn.reply?.card) &&
      !perpTurn.blob.includes('知识库使用原则') &&
      !perpTurn.blob.includes('没有命中') &&
      !perpTurn.blob.includes('没有匹配') &&
      !perpTurn.blob.includes('没有特别贴切的现成摘录') &&
      (perpTurn.blob.includes('数据源') ||
        perpTurn.blob.includes('Sources') ||
        perpTurn.blob.includes('wikipedia.org') ||
        /永续|perpetual|合约/i.test(perpTurn.blob)),
    perpTurn.blob.slice(0, 280),
  )

  // 9a1) Desk FAQ: KB edit permission — direct answer, NOT investigate Skills dump / random KB
  const kbEditQ = '一般用户可以编辑知识库吗'
  const kbEditConfirmQ = '确定只有我能更改知识库？'
  record('faq.detect_kb_edit', isDeskFaqQuestion(kbEditQ), '')
  record('faq.detect_kb_edit_confirm', isDeskFaqQuestion(kbEditConfirmQ), '')
  record('faq.not_incident_evidence', !looksLikeIncidentEvidence(kbEditQ), '')
  const kbFaq = deskFaqReply('zh-Hans', kbEditQ) || botMetaReply('zh-Hans', kbEditQ) || ''
  record(
    'faq.kb_edit_answer',
    /任何已登录|Hytech/.test(kbFaq) &&
      /直接写入/i.test(kbFaq) &&
      /同步/.test(kbFaq),
    kbFaq.slice(0, 160),
  )
  clearSession('smoke_chat', 'smoke_user')
  const kbEditTurn = await turn('kb-edit-q', kbEditQ)
  record(
    'turn.kb_edit_no_investigate_dump',
    Boolean(kbEditTurn.reply?.card) &&
      /任何已登录|Hytech|桌面权限/.test(kbEditTurn.blob) &&
      !kbEditTurn.blob.includes('建议严重度') &&
      !kbEditTurn.blob.includes('Skills 命中') &&
      !kbEditTurn.blob.includes('FIN-03') &&
      !kbEditTurn.blob.includes('MARK-02') &&
      !kbEditTurn.blob.includes('数据库 / API / MCP'),
    kbEditTurn.blob.slice(0, 220),
  )
  clearSession('smoke_chat', 'smoke_user')
  const kbConfirmTurn = await turn('kb-edit-confirm-q', kbEditConfirmQ)
  record(
    'turn.kb_edit_confirm_direct',
    Boolean(kbConfirmTurn.reply?.card) &&
      /任何已登录|Hytech|桌面权限|直接写入/.test(kbConfirmTurn.blob) &&
      !kbConfirmTurn.blob.includes('相关知识摘录') &&
      !kbConfirmTurn.blob.includes('数据库 / API / MCP') &&
      !kbConfirmTurn.blob.includes('可能出现的风险／监控告警指标清单'),
    kbConfirmTurn.blob.slice(0, 220),
  )

  // 9a2) Inaccessible access → contact @Yan Haixiang
  record('access.detect_admin_ask', needsInaccessibleAccess('帮我查一下后台 Mark 配置'), '')
  record('access.detect_db_en', needsInaccessibleAccess('please query the production database for funding'), '')
  record('access.skip_plain_alert', !needsInaccessibleAccess('Alert: IDX-01 excluded, Mark deviation 48bps'), '')
  const accessTpl = accessUnavailableReply('zh-Hans')
  record(
    'access.template_zh',
    accessTpl.includes('@Yan Haixiang') && accessTpl.includes('无法访问'),
    accessTpl.slice(0, 120),
  )
  clearSession('smoke_chat', 'smoke_user')
  const accessTurn = await turn('access-gate', '帮我查一下生产后台的 Mark 配置')
  record(
    'turn.access_unavailable_contacts_yan',
    Boolean(accessTurn.reply?.card) &&
      accessTurn.blob.includes('Yan Haixiang') &&
      (accessTurn.blob.includes('无法访问') || accessTurn.blob.includes('Access unavailable')),
    accessTurn.blob.slice(0, 180),
  )

  // 9a3) Weekly report builder + on-demand command
  const win = weeklyWindow(Date.parse('2026-11-24T08:00:00Z')) // Friday 16:00 CST
  record('weekly.window_label_cst', win.label.includes('东八区'), win.label)
  record('weekly.week_key', /^20\d{2}-W\d{2}$/.test(shanghaiWeekKey(Date.parse('2026-11-24T08:00:00Z'))), shanghaiWeekKey(Date.parse('2026-11-24T08:00:00Z')))
  const sampleInc: IncidentRecord = {
    id: 'inc_smoke_week',
    chatId: 'c1',
    openId: 'ou_smoke_owner',
    title: '[chat-history] [user] @_user_1 IDX-01 excluded Mark 48bps',
    facts: ['Alert paste'],
    severity: 'P1',
    skills: ['L1-07'],
    knowledge: ['Mark vs Index'],
    summary: 'Source excluded; Mark deviation elevated.',
    recommendations: ['Align timestamps', 'Confirm remaining sources'],
    status: 'archived',
    createdAt: Date.parse('2026-11-22T02:00:00Z'),
    updatedAt: Date.parse('2026-11-23T04:00:00Z'),
    lang: 'zh-Hans',
  }
  const sampleInc2: IncidentRecord = {
    ...sampleInc,
    id: 'inc_smoke_week_2',
    openId: 'ou_smoke_owner_2',
    title: '【档位深度监控】深度异常',
    summary: 'Depth monitor follow-up.',
    recommendations: ['Widen band'],
    updatedAt: Date.parse('2026-11-22T10:00:00Z'),
  }
  const weekly = buildWeeklyReport(
    [sampleInc, sampleInc2],
    Date.parse('2026-11-24T08:00:00Z'),
    'zh-Hans',
    'ou_smoke_admin',
  )
  record(
    'weekly.report_has_events_and_recs',
    weekly.incidents.length === 2 &&
      weekly.markdown.includes('周报') &&
      weekly.markdown.includes('优化项') &&
      !weekly.markdown.includes('建议汇总') &&
      !weekly.markdown.includes('交易优化项') &&
      !weekly.markdown.includes('联系优化项') &&
      weekly.markdown.includes('<at id="ou_smoke_admin"></at>') &&
      weekly.markdown.includes('<at id="ou_smoke_owner"></at>') &&
      !weekly.markdown.includes('@_user_') &&
      !weekly.markdown.includes('[chat-history]') &&
      weekly.markdown.includes('IDX-01') &&
      /\n\n2\./.test(weekly.markdown) &&
      weekly.recommendations.every((r) => /问题：/.test(r) && /建议：/.test(r)) &&
      weekly.recommendations.some((r) => /IDX-01|Mark/.test(r)) &&
      weekly.recommendations.length >= 1 &&
      weekly.recommendationItems.length >= 1,
    weekly.markdown.slice(0, 280),
  )
  const weeklyCard = weeklyReportCard(weekly, { lang: 'zh-Hans' })
  const weeklyCardJson = JSON.stringify(weeklyCard)
  record(
    'weekly.card_has_opt_accept_buttons',
    weeklyCardJson.includes('weekly_opt_toggle') &&
      weeklyCardJson.includes('weekly_opt_accept_selected') &&
      weeklyCardJson.includes('weekly_opt_accept_all') &&
      /"content":"☐ 1\.\s/.test(weeklyCardJson) &&
      !weeklyCardJson.includes('✓ 采纳'),
    weeklyCardJson.slice(0, 220),
  )
  {
    const { acceptWeeklyOpt, listAcceptedWeeklyOpts, weeklyOptRecId } = await import(
      '../api/lark/_lib/weeklyOptAccept'
    )
    const text = weekly.recommendationItems[0]?.text || 'Align timestamps'
    const recId = weekly.recommendationItems[0]?.id || weeklyOptRecId(text)
    const first = await acceptWeeklyOpt({
      weekKey: weekly.window.weekKey,
      text,
      recId,
      acceptedBy: 'ou_smoke_opt',
      acceptedByName: 'smoke',
      source: 'weekly_card',
    })
    const again = await acceptWeeklyOpt({
      weekKey: weekly.window.weekKey,
      text,
      recId,
      acceptedBy: 'ou_smoke_opt',
      source: 'weekly_card',
    })
    const listed = await listAcceptedWeeklyOpts({
      weekKey: weekly.window.weekKey,
      limit: 20,
    })
    record(
      'weekly.opt_accept_log_idempotent',
      first.ok &&
        !first.already &&
        again.already &&
        listed.some((e) => e.recId === recId && e.text.includes(text.slice(0, 12))),
      `${first.entry.id} already=${again.already} n=${listed.length}`,
    )
  }
  const weeklyFallback = buildWeeklyReport([sampleInc], Date.parse('2026-11-24T08:00:00Z'), 'zh-Hans')
  record(
    'weekly.report_fallback_plain_at',
    weeklyFallback.markdown.includes('@Yan Haixiang') && !weeklyFallback.markdown.includes('<at id='),
    weeklyFallback.markdown.slice(0, 120),
  )
  const { atOpenIdMarkdown } = await import('../api/lark/_lib/client')
  record(
    'cron.at_open_id_helper',
    atOpenIdMarkdown('ou_abc123') === '<at id="ou_abc123"></at>' &&
      atOpenIdMarkdown('') === '**@Yan Haixiang**' &&
      atOpenIdMarkdown('manual') === '**@Yan Haixiang**',
    '',
  )
  record('intent.weekly_zh', classifyIntent('周报', { inInvestigateSession: false, mentionedBot: true, chatType: 'p2p' }) === 'weekly', '')
  {
    const { buildOscillationStatusCard, shouldFireAlert } = await import(
      '../api/lark/_lib/oscillationAlert'
    )
    const idleSnap = {
      fetchedAt: Date.now(),
      last: 3500,
      volRecentPct: 0.2,
      volMeanPct: 0.25,
      volRatio: 0.8,
      fundingPct: 0.001,
      fundingMeanAbsPct: 0.01,
      fundingRatio: 0.1,
      oi: 1000,
      newsHeadline: null,
      newsUrl: null,
      triggers: [],
      demo: false,
    }
    const statusCard = buildOscillationStatusCard(idleSnap, 'zh-Hans')
    const statusBlob = JSON.stringify(statusCard)
    const newsOnlySnap = {
      ...idleSnap,
      triggers: ['breaking_news' as const],
      newsHeadline: 'Fed Powell speaks',
      newsUrl: 'https://example.com',
    }
    const volSnap = {
      ...idleSnap,
      volRatio: 1.6,
      triggers: ['vol_spike' as const],
    }
    record(
      'osc.status_card_explains_mechanism',
      !shouldFireAlert(idleSnap) &&
        !shouldFireAlert(newsOnlySnap) &&
        shouldFireAlert(volSnap) &&
        statusBlob.includes('真实振幅') &&
        statusBlob.includes('触发机制') &&
        statusBlob.includes('1.45') &&
        statusBlob.includes('\\n\\n📌 **触发机制**') &&
        statusBlob.includes('\\n\\n📊 **此刻读数**') &&
        statusBlob.includes('\\n\\n🔗 **数据源**'),
      statusBlob.slice(0, 160),
    )
  }
  clearSession('smoke_chat', 'smoke_user')
  const oscTurn = await turn('osc-cmd', '震荡行情预警')
  record(
    'turn.oscillation_status_not_investigate',
    Boolean(oscTurn.reply?.card) &&
      !oscTurn.blob.includes('排查进行中') &&
      (oscTurn.blob.includes('触发机制') ||
        oscTurn.blob.includes('觸發機制') ||
        oscTurn.blob.includes('Trigger mechanism') ||
        oscTurn.blob.includes('未触发') ||
        oscTurn.blob.includes('已触发')),
    oscTurn.blob.slice(0, 200),
  )
  clearSession('smoke_chat', 'smoke_user')
  const dailyTurn = await turn('daily-cmd', '每日 24h 早报')
  record(
    'turn.daily_24h_status',
    Boolean(dailyTurn.reply?.card) &&
      (dailyTurn.blob.includes('触发机制') ||
        dailyTurn.blob.includes('觸發機制') ||
        dailyTurn.blob.includes('Trigger mechanism') ||
        dailyTurn.blob.includes('09:00')),
    dailyTurn.blob.slice(0, 200),
  )
  clearSession('smoke_chat', 'smoke_user')
  const weeklyTurn = await turn('weekly-cmd', '周报')
  record(
    'turn.weekly_card',
    Boolean(weeklyTurn.reply?.card) &&
      weeklyTurn.blob.includes('周报') &&
      weeklyTurn.blob.includes('Yan Haixiang'),
    weeklyTurn.blob.slice(0, 160),
  )

  // 9a4) AIPO Lark Wiki / Docs ask (read-only; soft-fail → @Yan when scopes missing)
  record('aipo.wiki_detect', isLarkWikiQuestion('查一下飞书文档 Mark Price'), '')
  record('aipo.wiki_not_desk_kb', !isLarkWikiQuestion('knowledge'), '')
  record('aipo.wiki_query_extract', extractWikiQuery('请查一下飞书文档 Mark vs Index').includes('Mark'), extractWikiQuery('请查一下飞书文档 Mark vs Index'))
  {
    const docsSrc = await import('node:fs').then((fs) =>
      fs.promises.readFile(new URL('../api/lark/_lib/larkDocs.ts', import.meta.url), 'utf8'),
    )
    record(
      'aipo.wiki_uses_tenant_search_v2',
      docsSrc.includes('/open-apis/search/v2/doc_wiki/search') &&
        docsSrc.includes('wiki/v2/nodes/search') &&
        docsSrc.includes('user_access_token only') &&
        docsSrc.includes('wikiAccessSetupHint'),
      'tenant search/v2 — not nodes/search',
    )
  }
  clearSession('smoke_chat', 'smoke_user')
  const wikiTurn = await turn('wiki-ask', '查一下飞书文档 Mark Price SOP')
  record(
    'turn.aipo_wiki_yan_or_hits',
    Boolean(wikiTurn.reply?.card) &&
      (wikiTurn.blob.includes('Yan Haixiang') ||
        wikiTurn.blob.includes('Wiki') ||
        wikiTurn.blob.includes('文档') ||
        wikiTurn.blob.includes('文檔') ||
        wikiTurn.blob.includes('search:docs:read') ||
        wikiTurn.blob.includes('开通步骤')),
    wikiTurn.blob.slice(0, 200),
  )
  clearSession('smoke_chat', 'smoke_user')
  const bareDocs = await turn('wiki-bare', '文档')
  record(
    'turn.aipo_wiki_bare_docs_lists_or_setup',
    Boolean(bareDocs.reply?.card) &&
      (bareDocs.blob.includes('知识空间') ||
        bareDocs.blob.includes('知識空間') ||
        bareDocs.blob.includes('Wiki spaces') ||
        bareDocs.blob.includes('开通步骤') ||
        bareDocs.blob.includes('開通步驟') ||
        bareDocs.blob.includes('Setup')),
    bareDocs.blob.slice(0, 200),
  )

  // 9a5) AIPO evidence grades appear on investigate summary (later polish preserved)
  clearSession('smoke_chat', 'smoke_user')
  const invAipo = await turn('aipo-investigate', 'investigate IDX-01 excluded, Mark deviation 48bps')
  record(
    'turn.aipo_evidence_grades',
    Boolean(invAipo.reply?.card) &&
      !/证据分级|證據分級|Evidence grades|已证实.*假设.*未排除|Confirmed.*Suspected.*Unknown/.test(
        invAipo.blob,
      ) &&
      (invAipo.blob.includes('Possible causes') ||
        invAipo.blob.includes('可能原因') ||
        invAipo.blob.includes('Path & decisions') ||
        invAipo.blob.includes('排查路径与决策') ||
        invAipo.blob.includes('排查路徑與決策') ||
        invAipo.blob.includes('Investigation path') ||
        invAipo.blob.includes('Full investigation path') ||
        invAipo.blob.includes('排查路径') ||
        invAipo.blob.includes('完整排查链路') ||
        invAipo.blob.includes('完整排查鏈路')),
    invAipo.blob.slice(0, 220),
  )
  record(
    'turn.aipo_path_listed_once',
    (
      invAipo.blob.match(
        /排查路径与决策|排查路徑與決策|Path & decisions|完整排查链路|完整排查鏈路|Full investigation path|🧭 \*\*排查路径|🧭 \*\*Investigation path/g,
      ) || []
    ).length === 1 &&
      !/按 Skill\.check · 下一步优先|已按你最新证据重排|re-ranked from your latest evidence|参考（文末）|參考（文末）/i.test(
        invAipo.blob,
      ),
    'exactly one path heading; no legacy duplicate titles / 文末',
  )
  const greetLater = greetingReply('zh-Hans', 'ou_later_admin')
  record(
    'later.greeting_keeps_weekly_and_uat',
    greetLater.includes('**周报**') &&
      greetLater.includes('**文档**') &&
      greetLater.includes('**行情**') &&
      greetLater.includes('**告警优化**') &&
      greetLater.includes('震荡行情预警') &&
      !greetLater.includes('半小时行情') &&
      !greetLater.includes('每日 24h') &&
      greetLater.includes('<at id="ou_later_admin"></at>') &&
      greetLater.includes('UAT') &&
      !(greetLater.split(/UAT/)[0] || '').includes('@Yan Haixiang') &&
      !greetLater.includes('截图欢迎直接丢过来') &&
      !greetLater.includes('**market**') &&
      !greetLater.includes('**完成**'),
    greetLater.slice(0, 120),
  )
  record(
    'greeting.no_done_archive_line',
    !greetingReply('zh-Hans').includes('**完成**') &&
      !greetingReply('zh-Hant').includes('**完成**') &&
      !greetingReply('en').includes('**done**'),
    'archive keyword kept as command; not listed in greeting',
  )
  record(
    'greeting.no_daily_24h_line',
    !greetingReply('zh-Hans').includes('每日 24h') &&
      !greetingReply('zh-Hant').includes('每日 24h') &&
      !greetingReply('en').includes('daily 24h'),
    'cron still pushes daily; not listed in greeting',
  )
  const slotA = shanghaiHalfHourKey(Date.parse('2026-11-24T12:05:00Z')) // 20:05 CST → 20:00
  const slotB = shanghaiHalfHourKey(Date.parse('2026-11-24T12:35:00Z')) // 20:35 CST → 20:30
  record('cron.half_hour_slot_00', slotA.endsWith('T20:00'), slotA)
  record('cron.half_hour_slot_30', slotB.endsWith('T20:30'), slotB)
  record('cron.admin_name_yan', looksLikeAdminName('Yan Haixiang'), '')
  record('cron.admin_name_reject', !looksLikeAdminName('Someone Else'), '')
  record(
    'cron.market_chat_id_default',
    DEFAULT_MARKET_CHAT_ID === 'oc_430fae67dd06b70f65b726b1673ef40e',
    DEFAULT_MARKET_CHAT_ID,
  )
  record(
    'cron.daily_market_chat_id',
    DEFAULT_DAILY_MARKET_CHAT_ID === 'oc_eb8eba24ff99a2c3ea3c9439750d65cd',
    DEFAULT_DAILY_MARKET_CHAT_ID,
  )
  record(
    'cron.shanghai_day_key',
    shanghaiDayKey(Date.parse('2026-11-24T16:00:00Z')) === '2026-11-25',
    shanghaiDayKey(Date.parse('2026-11-24T16:00:00Z')),
  )
  const vercelJson = JSON.parse(
    await (await import('node:fs/promises')).readFile(
      new URL('../vercel.json', import.meta.url),
      'utf8',
    ),
  ) as {
    crons?: { path?: string; schedule?: string }[]
    schedules?: Record<string, { path?: string; schedule?: string; requestMethod?: string }>
  }
  // Prefer Schedules (Vercel Cron Jobs legacy is empty / silent); fall back to crons.
  const vercelCrons = {
    crons: Object.keys(vercelJson.schedules || {}).length
      ? Object.values(vercelJson.schedules || {}).map((s) => ({
          path: s.path,
          schedule: s.schedule,
        }))
      : vercelJson.crons || [],
  }
  record(
    'cron.schedules_migrated',
    Boolean(vercelJson.schedules?.['cron-tick']) &&
      !vercelJson.crons?.length &&
      vercelJson.schedules?.['cron-tick']?.requestMethod === 'GET',
    `schedules=${Object.keys(vercelJson.schedules || {}).length};crons=${(vercelJson.crons || []).length}`,
  )
  record(
    'cron.half_hour_market_disabled_in_vercel',
    !(vercelCrons.crons || []).some((c) =>
      (c.path || '').includes('/api/lark/market-report'),
    ),
    JSON.stringify((vercelCrons.crons || []).map((c) => `${c.path}:${c.schedule}`)),
  )
  const cronTickSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/cron-tick.ts', import.meta.url),
    'utf8',
  )
  record(
    'cron.tick_fans_out_all_jobs',
    (vercelCrons.crons || []).some(
      (c) =>
        (c.path || '').includes('/api/lark/cron-tick') &&
        (c.schedule || '').includes('*/5'),
    ) &&
      cronTickSrc.includes('/api/lark/alert-nudge') &&
      cronTickSrc.includes('/api/lark/oscillation-alert') &&
      !cronTickSrc.includes("'/api/lark/market-report'") &&
      cronTickSrc.includes('/api/lark/weekly-demo') &&
      cronTickSrc.includes('/api/lark/daily-market-report') &&
      cronTickSrc.includes('/api/lark/weekly-report') &&
      cronTickSrc.includes('/api/lark/token-usage-report') &&
      cronTickSrc.includes('/api/lark/cron-health') &&
      cronTickSrc.includes('Promise.all') &&
      cronTickSrc.includes('healthFirst') &&
      cronTickSrc.includes('watchdog') &&
      cronTickSrc.includes('needsWatchdog') &&
      cronTickSrc.includes('STALE_MS') &&
      cronTickSrc.includes('hitPath(HEALTH_PATH') &&
      cronTickSrc.includes('healthDeliveryStale') &&
      cronTickSrc.includes('HEALTH_DELIVERY_STALE_MS') &&
      cronTickSrc.includes('AbortSignal.timeout') &&
      cronTickSrc.indexOf('HEALTH_PATH') < cronTickSrc.indexOf('OTHER_PATHS') &&
      cronTickSrc.indexOf("'/api/lark/cron-health'") <
        cronTickSrc.indexOf("'/api/lark/alert-nudge'"),
    'cron-tick health-first + delivery-stale force; market removed from fan-out',
  )
  const cronHealthSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/cron-health.ts', import.meta.url),
    'utf8',
  )
  const marketSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/market-report.ts', import.meta.url),
    'utf8',
  )
  const cronHealthLibSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/_lib/cronHealth.ts', import.meta.url),
    'utf8',
  )
  record(
    'cron.market_halfhour_push_disabled',
    marketSrc.includes('MARKET_HALFHOUR_PUSH_DISABLED = true') &&
      marketSrc.includes("reason: 'disabled'") &&
      cronHealthLibSrc.includes('已停用（不再推送 Yan）') &&
      !(vercelCrons.crons || []).some((c) => (c.path || '').includes('/api/lark/market-report')),
    'handler kill-switch + health marks disabled + no vercel market-report cron',
  )
  const dailySrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/daily-market-report.ts', import.meta.url),
    'utf8',
  )
  const tokenUsageSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/token-usage-report.ts', import.meta.url),
    'utf8',
  )
  const weeklySrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/weekly-report.ts', import.meta.url),
    'utf8',
  )
  const weeklyDemoSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/weekly-demo.ts', import.meta.url),
    'utf8',
  )
  record(
    'cron.all_handlers_self_heartbeat',
    marketSrc.includes("touchCronHeartbeat('/api/lark/market-report'") &&
      dailySrc.includes("touchCronHeartbeat('/api/lark/daily-market-report'") &&
      tokenUsageSrc.includes("touchCronHeartbeat('/api/lark/token-usage-report'") &&
      weeklySrc.includes("touchCronHeartbeat('/api/lark/weekly-report'") &&
      weeklyDemoSrc.includes("touchCronHeartbeat('/api/lark/weekly-demo'") &&
      cronHealthSrc.includes("touchCronHeartbeat('/api/lark/cron-health'"),
    'every cron handler records a durable beat on invoke',
  )
  {
    const marketLibSrc = await (await import('node:fs/promises')).readFile(
      new URL('../api/lark/_lib/market.ts', import.meta.url),
      'utf8',
    )
    record(
      'cron.daily_market_ai_source_summary',
      dailySrc.includes('enrichDailyMarketWithAi') &&
        marketLibSrc.includes('export async function enrichDailyMarketWithAi') &&
        marketLibSrc.includes('chatComplete') &&
        dailySrc.includes('aiUsed'),
      'morning report LLM-rewrites TL;DR/Opp/Risk and meters tokens',
    )
  }
  record(
    'cron.weekly_report_dual_group_and_yan',
    weeklySrc.includes('sendCardToChat') &&
      weeklySrc.includes('sendCardToOpenId') &&
      weeklySrc.includes('DEFAULT_WEEKLY_GROUP_CHAT_ID') &&
      weeklySrc.includes('async function dualPush') &&
      weeklySrc.includes('isYanOnlyPushMode') &&
      weeklySrc.includes('group + Yan Haixiang') &&
      cronHealthLibSrc.includes('群 + Yan DM'),
    'Friday weekly: group+Yan dual; group skipped under Yan-only',
  )
  record(
    'cron.token_usage_daily_scheduled',
    (vercelCrons.crons || []).some(
      (c) =>
        (c.path || '').includes('/api/lark/token-usage-report') &&
        (c.schedule || '') === '0 10 * * *',
    ) &&
      tokenUsageSrc.includes('18:00') &&
      tokenUsageSrc.includes('Asia/Singapore') &&
      tokenUsageSrc.includes('Yan Haixiang'),
    'daily 18:00 SGT token DM → Yan',
  )
  record(
    'cron.token_usage_prefers_open_id_dm',
    tokenUsageSrc.includes("finishSent('open_id'") &&
      tokenUsageSrc.includes("finishSent('chat_id'") &&
      tokenUsageSrc.indexOf('await sendCardToOpenId(admin.openId, card)') <
        tokenUsageSrc.indexOf('await sendCardToChat(chat.chatId, card)') &&
      tokenUsageSrc.includes('私聊') &&
      tokenUsageSrc.includes('buildTokenUsageCard') &&
      !tokenUsageSrc.includes('indigo'),
    'token daily prefers Yan open_id; structured blue card (no indigo)',
  )
  const oscHandlerSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/oscillation-alert.ts', import.meta.url),
    'utf8',
  )
  const oscLibSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/_lib/oscillationAlert.ts', import.meta.url),
    'utf8',
  )
  record(
    'cron.oscillation_heartbeats_no_trigger',
    oscHandlerSrc.includes("reason: 'no_trigger'") &&
      oscHandlerSrc.includes("touchCronHeartbeat('/api/lark/oscillation-alert'") &&
      oscHandlerSrc.includes("reason: 'ping'") &&
      oscHandlerSrc.includes("reason: 'deduped'") &&
      oscHandlerSrc.includes('async function beat') &&
      cronTickSrc.includes('OSC_CHILD_TIMEOUT_MS') &&
      cronTickSrc.includes('ping: true'),
    'oscillation beats on ping/no_trigger/dedupe; tick has ping fallback',
  )
  record(
    'cron.oscillation_group_or_yan_only',
    oscHandlerSrc.includes('async function pushToGroup') &&
      oscHandlerSrc.includes('allowGroup: true') &&
      oscHandlerSrc.includes('group_push_paused') &&
      oscHandlerSrc.includes('oscGroupPushEnabled') &&
      oscHandlerSrc.includes('sendCardToChat') &&
      !oscHandlerSrc.includes('isYanOnlyPushMode') &&
      !oscHandlerSrc.includes('async function dualPush') &&
      !oscHandlerSrc.includes('DEFAULT_OSC_DM_CHAT_ID'),
    '震荡行情: vol_spike only; group push paused unless LARK_OSC_GROUP_PUSH=1',
  )
  record(
    'cron.oscillation_eval_budget',
    oscLibSrc.includes('OSC_EVAL_BUDGET_MS = 12_000') &&
      oscLibSrc.includes('FETCH_TIMEOUT_MS = 4_000') &&
      oscLibSrc.includes('emptySnap') &&
      oscLibSrc.includes('Promise.race'),
    'osc evaluate hard-capped so cron-tick cannot starve the heartbeat',
  )
  record(
    'cron.oscillation_news_shock_daily_sources',
    oscLibSrc.includes('OSC_NEWS_FEEDS') &&
      oscLibSrc.includes('looksMajorNewsShock') &&
      oscLibSrc.includes('cnbc.com/id/20910258') &&
      oscLibSrc.includes('feeds.marketwatch.com') &&
      oscLibSrc.includes('investing.com/rss') &&
      oscLibSrc.includes('ft.com/commodities?format=rss') &&
      oscLibSrc.includes('coindesk.com/arc/outboundfeeds/rss') &&
      oscLibSrc.includes('kitco.com/news/category/metals') &&
      oscLibSrc.includes('federalreserve.gov/json/ne-press.json') &&
      oscLibSrc.includes('早报同源') &&
      oscHandlerSrc.includes('snap.newsHeadline') &&
      oscHandlerSrc.includes("breaking_news"),
    'osc breaking_news scans same desks as 早报 (Fed/CNBC/MW/Investing/FT/CoinDesk/Kitco)',
  )
  record(
    'cron.health_stale_catchup',
    cronHealthSrc.includes('STALE_CATCHUP_MS = 32 * 60_000') &&
      cronHealthSrc.includes('staleCatchup') &&
      cronHealthSrc.includes('__last_delivery__') &&
      cronHealthSrc.includes('lastSentAt === 0') &&
      cronHealthSrc.includes('health_sent_state_blob_failed'),
    '32m silence / never-sent → catch-up DM; blob fail → 502 retry',
  )
  record(
    'cron.health_single_delivery',
    cronHealthSrc.includes('sendCardToOpenId(admin.openId, report.card)') &&
      cronHealthSrc.includes("channels.push('open_id')") &&
      !cronHealthSrc.includes('wantDual') &&
      cronHealthSrc.includes('Never send both') &&
      cronHealthSrc.includes('isYanOnlyPushMode') &&
      cronHealthSrc.includes('私聊'),
    'health: Yan DM only (open_id); never dual open_id+chat_id',
  )
  record(
    'cron.health_includes_llm_probe',
    cronHealthLibSrc.includes('probeLlmHealth') &&
      cronHealthLibSrc.includes("id: 'llm'") &&
      cronHealthLibSrc.includes('LLM 可用性') &&
      cronHealthSrc.includes('llm: report.llm') &&
      cronHealthSrc.includes('LLM probe'),
    '30-min Yan health card includes live OpenAI probe',
  )
  record(
    'cron.health_no_duplicate_schedules',
    !(vercelCrons.crons || []).some((c) =>
      (c.path || '').includes('/api/lark/cron-health'),
    ) &&
      !Object.keys(vercelJson.schedules || {}).some((k) =>
        k.includes('cron-health'),
      ) &&
      (vercelCrons.crons || []).some(
        (c) =>
          (c.path || '').includes('/api/lark/cron-tick') &&
          (c.schedule || '').includes('*/5'),
      ) &&
      cronTickSrc.includes('hitPath(HEALTH_PATH') &&
      cronTickSrc.includes('primaryHealthDone') &&
      cronHealthSrc.includes('claimPushOnce') &&
      cronHealthSrc.includes('push:cron-health:') &&
      cronHealthSrc.includes('force_ignored_fresh_healthy_slot') &&
      !/wantDual/.test(cronHealthSrc),
    'health only via cron-tick + claim; no */30 or :05/:35 duplicate schedules',
  )
  const durableSrc = await (await import('node:fs/promises')).readFile(
    new URL('../api/lark/_lib/durableJson.ts', import.meta.url),
    'utf8',
  )
  record(
    'cron.durable_write_returns_bool',
    /writeDurableJson[\s\S]*Promise<boolean>/.test(durableSrc) &&
      durableSrc.includes('return false'),
    'Blob write failure is observable',
  )
  record(
    'cron.health_half_hour_via_tick',
    (vercelCrons.crons || []).some(
      (c) =>
        (c.path || '').includes('/api/lark/cron-tick') &&
        (c.schedule || '').includes('*/5'),
    ) &&
      cronHealthSrc.includes('shanghaiHalfHourKey') &&
      cronHealthSrc.includes('already_sent_healthy_slot'),
    JSON.stringify((vercelCrons.crons || []).map((c) => `${c.path}:${c.schedule}`)),
  )
  const { buildCronHealthReport: buildHealth } = await import('../api/lark/_lib/cronHealth')
  const healthRep = await buildHealth()
  const marketJob = healthRep.jobs.find((j) => j.id === 'market-report')
  record(
    'cron.health_report_shape',
    Boolean(healthRep.slotKey) &&
      healthRep.jobs.length >= 7 &&
      healthRep.jobs.some((j) => j.id === 'cron-tick') &&
      healthRep.jobs.some((j) => j.id === 'cron-health') &&
      !healthRep.jobs.some((j) => j.id === 'weekly-demo') &&
      !healthRep.markdown.includes('周报 DEMO') &&
      Boolean(marketJob) &&
      marketJob!.ok === true &&
      marketJob!.expected === false &&
      String(marketJob!.schedule || '').includes('已停用') &&
      healthRep.jobs.some((j) => j.id === 'token-usage-report') &&
      healthRep.jobs.some((j) => j.id === 'bot') &&
      typeof healthRep.allOk === 'boolean' &&
      healthRep.markdown.includes('Cron 健康'),
    `allOk=${healthRep.allOk} jobs=${healthRep.jobs.length} misses=${healthRep.misses.map((m) => m.id).join(',')}`,
  )
  {
    const md = healthRep.markdown
    const detailIdx = md.indexOf('**明细：**')
    const above = detailIdx >= 0 ? md.slice(0, detailIdx) : md
    const below = detailIdx >= 0 ? md.slice(detailIdx) : ''
    const misses = healthRep.misses
    const noRepeatInDetail =
      misses.length === 0
        ? !/失败项见上方/.test(below)
        : misses.every(
            (m) =>
              above.includes(`**${m.label}**`) &&
              !below.includes(`**${m.label}**`),
          ) && /失败项见上方/.test(below)
    record(
      'cron.health_misses_not_repeated_in_明细',
      detailIdx >= 0 && noRepeatInDetail,
      `misses=${misses.map((m) => m.id).join(',') || 'none'} detailIdx=${detailIdx}`,
    )
  }
  record(
    'cron.daily_has_morning_slot_gate',
    /isDailyMarketSlot|before_daily_slot|DAILY_MARKET_START_HM/.test(
      await (await import('node:fs/promises')).readFile(
        new URL('../api/lark/daily-market-report.ts', import.meta.url),
        'utf8',
      ),
    ),
    'daily ≥09:00 CST gate for cron fan-out',
  )
  const greetZhHalf = greetingReply('zh-Hans')
  const helpZhHalf = helpReply('zh-Hans')
  const capsZhHalf = (await import('../api/lark/_lib/scope')).botCapabilitiesReply(
    'zh-Hans',
    '你有什么技能',
  ) || ''
  record(
    'cron.half_hour_not_in_greeting_features',
    !/半小时|半小時|每\s*30\s*分钟|every\s*30\s*min|half-?hourly/i.test(greetZhHalf) &&
      !/半小时|半小時|每\s*30\s*分钟|half-?hourly/i.test(helpZhHalf) &&
      !/半小时|半小時|每\s*30\s*分钟|half-?hourly|小时扫报|小時掃報/i.test(capsZhHalf),
    '',
  )
  const dailyCrons = (vercelCrons.crons || []).filter((c) =>
    (c.path || '').includes('daily-market-report'),
  )
  const dailyCron = dailyCrons.find((c) => c.schedule === '0 1 * * *')
  record(
    'cron.daily_market_0900_cst',
    dailyCron?.schedule === '0 1 * * *',
    JSON.stringify(dailyCron || {}),
  )
  record(
    'cron.daily_market_includes_weekends',
    dailyCrons.length >= 1 &&
      dailyCrons.every((c) => /\* \* \*$/.test(String(c.schedule || ''))) &&
      dailyCrons.some((c) => c.schedule === '0 1 * * *') &&
      dailyCrons.some((c) => c.schedule === '5 1 * * *') &&
      dailyCrons.some((c) => c.schedule === '15 1 * * *') &&
      !/1-5|0-4|Mon-Fri|周末不|skipWeekend/i.test(dailySrc) &&
      dailySrc.includes('No weekday gate') &&
      cronHealthLibSrc.includes('含周末'),
    JSON.stringify(dailyCrons.map((c) => c.schedule)),
  )
  {
    const { isDailyMarketSlot } = await import('../api/lark/daily-market-report')
    // 2026-11-28 Sat 09:00 CST = 01:00 UTC; 2026-11-29 Sun 09:05 CST = 01:05 UTC
    const satOpen = Date.parse('2026-11-28T01:00:00Z')
    const sunOpen = Date.parse('2026-11-29T01:05:00Z')
    const satEarly = Date.parse('2026-11-28T00:59:00Z')
    record(
      'cron.daily_slot_open_on_sat_sun',
      isDailyMarketSlot(satOpen) &&
        isDailyMarketSlot(sunOpen) &&
        !isDailyMarketSlot(satEarly),
      `sat=${isDailyMarketSlot(satOpen)} sun=${isDailyMarketSlot(sunOpen)} early=${isDailyMarketSlot(satEarly)}`,
    )
  }
  record(
    'cron.daily_idempotent_without_force',
    /if\s*\(\s*!force\s*&&\s*sent\[dayKey\]\s*\)/.test(dailySrc) &&
      !/if\s*\(\s*!force\s*&&\s*sent\[dayKey\]\s*&&\s*cron\s*\)/.test(dailySrc),
    'skip already_sent for cron AND manual unless force',
  )
  record(
    'cron.daily_claim_before_send',
    dailySrc.includes('claimPushOnce') &&
      dailySrc.includes('push:daily-market:') &&
      dailySrc.includes('claim_held') &&
      dailySrc.includes('releasePushClaim'),
    'cross-instance claim blocks concurrent daily pushes',
  )
  record(
    'cron.weekly_idempotent_without_force',
    /if\s*\(\s*!force\s*&&\s*!demo\s*&&\s*sent\[report\.window\.weekKey\]\s*\)/.test(weeklySrc) &&
      !/sent\[report\.window\.weekKey\]\s*&&\s*cron/.test(weeklySrc) &&
      weeklySrc.includes('claimPushOnce'),
    'weekly skip for cron AND manual + claim',
  )
  record(
    'cron.osc_claim_before_send',
    oscHandlerSrc.includes('claimPushOnce') &&
      oscHandlerSrc.includes('push:osc:') &&
      oscHandlerSrc.includes('claim_held'),
    'oscillation alert claim before group push',
  )
  const {
    formatDaily24hMarketAnswer: fmtDaily,
    formatDaily24hMarketAnswerAsync: fmtDailyAsync,
    normalizeDailyTldrBeats,
    DAILY_REPORT_SECTIONS,
  } = await import('../api/lark/_lib/market')
  const dailyMd = await fmtDailyAsync(liveSnap, 'zh-Hans')
  record(
    'cron.daily_no_404_kitco_gold_price',
    !/kitco\.com\/gold-price/i.test(dailyMd) && /kitco\.com\/charts\/gold/i.test(dailyMd),
    dailyMd.match(/\[Kitco\]\([^)]+\)/)?.[0] || dailyMd.slice(0, 120),
  )
  record(
    'cron.daily_sync_kitco_not_404_path',
    !/kitco\.com\/gold-price/i.test(fmtDaily(liveSnap, 'zh-Hans')),
    '',
  )
  const dailyBeats = normalizeDailyTldrBeats(
    {
      notes: [],
      sources: [],
      fetchedAt: Date.now(),
      // empty tldr → placeholders still yield 4 fixed beats
      hourly: {
        ...(liveSnap.hourly as object),
        tldr: [],
        opportunity: [],
        risk: [],
      } as NonNullable<typeof liveSnap.hourly>,
    },
    'zh-Hans',
  )
  record(
    'cron.daily_fixed_skeleton_sections',
    DAILY_REPORT_SECTIONS.length === 6 &&
      !DAILY_REPORT_SECTIONS.includes('sources') &&
      dailyMd.includes('过去 24 小时行情报告') &&
      dailyMd.includes('24h 价格区间') &&
      dailyMd.includes('**📋 TL;DR**') &&
      dailyMd.includes('**✨ Opportunity**') &&
      dailyMd.includes('**⚠️ Risk**') &&
      !dailyMd.includes('**📚 数据来源**') &&
      dailyMd.includes('打开网页 Market') &&
      dailyMd.includes('Binance K线') &&
      dailyMd.includes('Kitco') &&
      // Sources attach under Opportunity (markdown chips), not a bottom dump.
      dailyMd.indexOf('**📋 TL;DR**') < dailyMd.indexOf('**✨ Opportunity**') &&
      dailyMd.indexOf('**✨ Opportunity**') < dailyMd.indexOf('**⚠️ Risk**') &&
      dailyMd.indexOf('Binance K线') > dailyMd.indexOf('**✨ Opportunity**'),
    dailyMd.slice(0, 280),
  )
  {
    const linkHits = [
      'Binance K线',
      'OKX K线',
      'Kitco',
      'Reuters',
      'Bloomberg',
      'CNBC',
      'Fed',
      'COMEX',
      'LBMA',
      'CoinDesk',
    ]
    const hitN = linkHits.filter((x) => dailyMd.includes(x)).length
    const oppIdx = dailyMd.indexOf('**✨ Opportunity**')
    const riskIdx = dailyMd.indexOf('**⚠️ Risk**')
    const linksUnderOppOrRisk =
      oppIdx >= 0 &&
      riskIdx > oppIdx &&
      dailyMd.indexOf('Binance K线') > oppIdx &&
      dailyMd.indexOf('Binance K线') < riskIdx
    record(
      'cron.daily_more_data_sources',
      !dailyMd.includes('**📚 数据来源**') && hitN >= 6 && linksUnderOppOrRisk,
      `hits=${hitN}/${linkHits.length} ` + linkHits.filter((x) => dailyMd.includes(x)).join(','),
    )
  }
  record(
    'cron.daily_tldr_single_paragraph_beats',
    dailyBeats.length === 1 &&
      !dailyBeats[0]!.includes('即时：') &&
      !dailyBeats[0]!.includes('走势：') &&
      !dailyBeats[0]!.includes('事件：') &&
      !dailyBeats[0]!.includes('关注：') &&
      !/\bBinance\s*金\s*\d/.test(dailyBeats[0]!),
    dailyBeats.join(' | '),
  )
  {
    const { normalizeDailyTldrParagraph } = await import('../api/lark/_lib/market')
    const para = normalizeDailyTldrParagraph(
      {
        notes: [],
        sources: [],
        fetchedAt: Date.now(),
        hourly: {
          ...(liveSnap.hourly as object),
          tldr: [],
          opportunity: [],
          risk: [],
        } as NonNullable<typeof liveSnap.hourly>,
      },
      'zh-Hans',
    )
    record(
      'cron.daily_tldr_one_paragraph',
      !/\n/.test(para) &&
        !para.includes('•') &&
        !para.includes('即时：') &&
        !para.includes('走势：') &&
        !para.includes('事件：') &&
        !para.includes('关注：') &&
        !/\bBinance\s*金\s*\d/.test(para) &&
        para.length > 12,
      para.slice(0, 220),
    )
  }
  const dailyCardFixed = await buildMarketCard({
    title: '每日 24h 行情早报',
    snap: liveSnap,
    lang: 'zh-Hans',
    mode: 'daily',
    intro: '🌅 **每日早报**',
    appendix: 'THIS_SHOULD_NOT_APPEAR_IN_DAILY',
  })
  const dailyCardBlob = JSON.stringify(dailyCardFixed)
  record(
    'cron.daily_card_ignores_appendix_keeps_format',
    dailyCardBlob.includes('TL;DR') &&
      dailyCardBlob.includes('Opportunity') &&
      dailyCardBlob.includes('**⚠️ Risk**') &&
      !dailyCardBlob.includes('THIS_SHOULD_NOT_APPEAR_IN_DAILY') &&
      dailyCardBlob.includes('Binance K线') &&
      dailyCardBlob.includes('multi_url') &&
      /"tag":"action"/.test(dailyCardBlob) &&
      /"tag":"button"/.test(dailyCardBlob),
    dailyCardBlob.slice(0, 240),
  )
  record(
    'cron.daily_card_kline_vchart',
    dailyCardBlob.includes('"tag":"chart"') &&
      dailyCardBlob.includes('chart_spec') &&
      dailyCardBlob.includes('"type":"area"') &&
      !/[▆▅▄▃▂▁▇█]/.test(dailyCardBlob),
    dailyCardBlob.includes('"tag":"chart"') ? 'vchart_ok' : 'missing_chart',
  )
  const hourlyCardBtn = await buildMarketCard({
    title: '小时行情扫报',
    snap: liveSnap,
    lang: 'zh-Hans',
    mode: 'hourly',
    question: '行情',
  })
  const hourlyBtnBlob = JSON.stringify(hourlyCardBtn)
  record(
    'cron.hourly_card_sources_logo_buttons',
    hourlyBtnBlob.includes('Opportunity') &&
      hourlyBtnBlob.includes('lark_md') &&
      hourlyBtnBlob.includes('multi_url') &&
      /"tag":"action"/.test(hourlyBtnBlob) &&
      /"tag":"button"/.test(hourlyBtnBlob),
    hourlyBtnBlob.slice(0, 220),
  )
  record(
    'cron.hourly_card_kline_vchart',
    hourlyBtnBlob.includes('"tag":"chart"') &&
      hourlyBtnBlob.includes('chart_spec') &&
      hourlyBtnBlob.includes('"type":"area"') &&
      !/[▆▅▄▃▂▁▇█]/.test(hourlyBtnBlob),
    hourlyBtnBlob.includes('"tag":"chart"') ? 'vchart_ok' : 'missing_chart',
  )
  record(
    'cron.hourly_card_kline_tf_buttons',
    hourlyBtnBlob.includes('market_kline_tf') &&
      ['15m', '1H', '4H', '1D'].every((b) => hourlyBtnBlob.includes(`"bar":"${b}"`)),
    hourlyBtnBlob.includes('market_kline_tf') ? 'tf_ok' : 'missing',
  )
  const { resolveMarketLang: resMktLang, dailyMarketTitle: dTitle } = await import(
    '../api/lark/_lib/market',
  )
  record(
    'cron.market_lang_follows_chat_or_zh',
    resMktLang('en') === 'en' &&
      resMktLang('zh-Hant') === 'zh-Hant' &&
      resMktLang('zh-TW') === 'zh-Hant' &&
      resMktLang('zh-Hans') === 'zh-Hans' &&
      resMktLang('ja') === 'zh-Hans' &&
      resMktLang('') === 'zh-Hans' &&
      resMktLang(null) === 'zh-Hans' &&
      resMktLang('fr-FR') === 'zh-Hans' &&
      dTitle('en').includes('Daily') &&
      dTitle('zh-Hans').includes('早报') &&
      dTitle('zh-Hant').includes('早報') &&
      !dTitle('zh-Hant').includes('早报'),
    '',
  )
  // 简体中文 and 繁體中文 are two languages — market cards must not share copy.
  {
    const { buildMarketCard: bmc, fetchMarketSnapshot: fms, klineCloseChartElement: kce } =
      await import('../api/lark/_lib/market')
    const snap = await fms()
    const hansCard = JSON.stringify(
      await bmc({
        title: 't',
        snap,
        lang: 'zh-Hans',
        mode: 'hourly',
        question: '行情',
      }),
    )
    const hantCard = JSON.stringify(
      await bmc({
        title: 't',
        snap,
        lang: 'zh-Hant',
        mode: 'hourly',
        question: '行情',
      }),
    )
    record(
      'market.card_hans_vs_hant_distinct',
      hansCard.includes('小时行情') &&
        hantCard.includes('小時行情') &&
        !hantCard.includes('小时行情') &&
        !hansCard.includes('小時行情') &&
        hansCard.includes('现货') &&
        hantCard.includes('現貨'),
      `hans_h=${hansCard.includes('小时')} hant_H=${hantCard.includes('小時')}`,
    )
    const chartHans = JSON.stringify(kce(snap.hourly?.kline || null, 'zh-Hans', 16) || {})
    const chartHant = JSON.stringify(kce(snap.hourly?.kline || null, 'zh-Hant', 16) || {})
    record(
      'market.chart_title_hans_vs_hant',
      !snap.hourly?.kline?.bars?.length ||
        (chartHans.includes('收盘走势') &&
          chartHant.includes('收盤走勢') &&
          !chartHant.includes('收盘走势')),
      chartHant.slice(0, 80),
    )
  }
  const nudgeCron = (vercelCrons.crons || []).find((c) => (c.path || '').includes('alert-nudge'))
  record(
    'cron.alert_nudge_every_minute',
    nudgeCron?.schedule === '* * * * *',
    JSON.stringify(nudgeCron || {}),
  )
  const {
    ALERT_NUDGE_MESSAGE,
    ALERT_NUDGE_MIN_GAP_MS,
    ALERT_NUDGE_SILENCE_MS,
    ackAlertNudge,
    armAlertNudge,
    armAlertNudgeGroupDemo,
    buildAlertNudgeAckCard,
    buildAlertNudgeCard,
    claimNudgeSendSlot,
    formatDurationMs,
    isNudgeActive,
    looksLikeNudgeAck,
    noteGroupHumanResponse,
    shouldNudgeNow,
    writeNudgeState,
  } = await import('../api/lark/_lib/alertNudge')
  record(
    'nudge.silence_default_3min',
    ALERT_NUDGE_SILENCE_MS === 3 * 60_000,
    String(ALERT_NUDGE_SILENCE_MS),
  )
  record(
    'nudge.min_gap_fits_minute_cron',
    ALERT_NUDGE_MIN_GAP_MS === 45_000,
    String(ALERT_NUDGE_MIN_GAP_MS),
  )
  // Clear tmp leftover from prior nudge/demo claims so arm starts clean.
  writeNudgeState({
    dayKey: '2026-11-26',
    chatId: 'oc_clear',
    openId: 'ou_clear',
    message: ALERT_NUDGE_MESSAGE,
    armed: false,
    active: false,
    acked: true,
    alertAt: 0,
    sendCount: 0,
  })
  const alertAt = Date.now() - 4 * 60_000
  const armed = armAlertNudge({
    chatId: 'oc_smoke',
    openId: 'ou_smoke_haixiang',
    alertAt,
    alertPreview: 'Mark deviation 48bps',
  })
  record(
    'nudge.arm_after_alert',
    Boolean(armed.armed && !armed.active && armed.sendCount === 0 && armed.alertAt === alertAt),
    JSON.stringify({ armed: armed.armed, sendCount: armed.sendCount }),
  )
  record(
    'nudge.should_fire_after_silence',
    shouldNudgeNow(armed, Date.now()) &&
      !shouldNudgeNow(
        { ...armed, alertAt: Date.now() - 60_000, armed: true, active: false, acked: false },
        Date.now(),
      ),
    '',
  )
  const humanCancel = noteGroupHumanResponse({ chatId: 'oc_smoke' })
  record(
    'nudge.human_reply_cancels_arm',
    Boolean(humanCancel && !humanCancel.armed && humanCancel.humanRespondedAt),
    JSON.stringify(humanCancel && { armed: humanCancel.armed, at: humanCancel.humanRespondedAt }),
  )
  const nudgeCard = buildAlertNudgeCard({
    openId: 'ou_smoke_haixiang',
    message: ALERT_NUDGE_MESSAGE,
    sendCount: 3,
    alertAt,
  })
  const nudgeJson = JSON.stringify(nudgeCard)
  record(
    'nudge.card_at_and_ack_button',
    nudgeJson.includes('ou_smoke_haixiang') &&
      nudgeJson.includes('alert_nudge_ack') &&
      nudgeJson.includes('知道了') &&
      nudgeJson.includes('第 **3** 次') &&
      nudgeJson.includes(ALERT_NUDGE_MESSAGE),
    nudgeJson.slice(0, 220),
  )
  record(
    'nudge.ack_text',
    looksLikeNudgeAck('知道了') &&
      looksLikeNudgeAck('@VE AI风控小助手 知道了') &&
      looksLikeNudgeAck('@_user_1 知道了') &&
      !looksLikeNudgeAck('行情'),
    '',
  )
  const { looksLikeNudgeExplainQuestion, formatNudgeExplainReply } = await import(
    '../api/lark/_lib/alertNudge'
  )
  record(
    'nudge.explain_question',
    looksLikeNudgeExplainQuestion('新警告是什么') &&
      looksLikeNudgeExplainQuestion('@bot 新告警是什么') &&
      !looksLikeNudgeExplainQuestion('行情怎么样'),
    '',
  )
  writeNudgeState({
    dayKey: '2026-11-26',
    chatId: 'oc_smoke',
    openId: 'ou_smoke',
    message: ALERT_NUDGE_MESSAGE,
    armed: false,
    active: true,
    acked: false,
    alertAt: Date.now() - 10 * 60_000,
    sendCount: 2,
  })
  const explain = formatNudgeExplainReply('zh-Hans', {
    dayKey: '2026-11-26',
    chatId: 'oc_smoke',
    openId: 'ou_smoke',
    message: ALERT_NUDGE_MESSAGE,
    armed: false,
    active: true,
    acked: false,
    alertAt: Date.now() - 10 * 60_000,
    sendCount: 2,
  })
  record(
    'nudge.explain_answers_what',
    explain.includes('3 分钟') &&
      explain.includes('知道了') &&
      explain.includes('推送') &&
      !explain.includes('DEMO'),
    explain.slice(0, 180),
  )
  // Private Blob must round-trip ack — public put silently failed and cron kept firing
  {
    const { readDurableJson, writeDurableJson } = await import('../api/lark/_lib/durableJson')
    const probeName = 'smoke-durable-probe.json'
    const payload = { t: Date.now(), ack: true, kind: 'smoke' }
    await writeDurableJson(probeName, payload)
    const got = await readDurableJson<{ t: number; ack: boolean; kind: string }>(probeName)
    const hasBlob = Boolean((process.env.BLOB_READ_WRITE_TOKEN || '').trim())
    record(
      'durable.private_blob_roundtrip',
      hasBlob ? Boolean(got && got.ack === true && got.kind === 'smoke') : true,
      hasBlob ? JSON.stringify(got).slice(0, 120) : 'skip:no_token',
    )
  }
  record('nudge.active_while_looping', isNudgeActive(), '')
  const acked = ackAlertNudge('ou_smoke')
  record(
    'nudge.ack_stops_loop',
    Boolean(acked?.acked && !acked.active && !isNudgeActive() && typeof acked.ackLatencyMs === 'number'),
    JSON.stringify({ acked: acked?.acked, latency: acked?.ackLatencyMs, count: acked?.sendCount }),
  )
  const ackCard = buildAlertNudgeAckCard({
    openId: 'ou_smoke_haixiang',
    alertAt: Date.now() - 125_000,
    ackedAt: Date.now(),
    sendCount: 2,
    alertPreview: 'Mark 48bps',
  })
  const ackJson = JSON.stringify(ackCard)
  record(
    'nudge.ack_reports_ttr',
    ackJson.includes('总用时') &&
      ackJson.includes(formatDurationMs(125_000)) &&
      ackJson.includes('2') &&
      ackJson.includes('ou_smoke_haixiang'),
    ackJson.slice(0, 200),
  )
  {
    writeNudgeState({
      dayKey: '2026-11-26',
      chatId: 'oc_old',
      openId: 'ou_smoke_haixiang',
      message: ALERT_NUDGE_MESSAGE,
      delivery: 'group',
      armed: false,
      active: false,
      acked: true,
      alertAt: Date.now() - 60_000,
      sendCount: 9,
    })
    const groupDemo = await armAlertNudgeGroupDemo({
      chatId: 'oc_smoke_group',
      openId: 'ou_smoke_haixiang',
      alertPreview: 'DEMO group',
    })
    record(
      'nudge.group_demo_delivery',
      groupDemo.delivery === 'group' &&
        groupDemo.active === true &&
        groupDemo.armed === false &&
        groupDemo.chatId === 'oc_smoke_group' &&
        groupDemo.sendCount === 0,
      JSON.stringify({
        delivery: groupDemo.delivery,
        active: groupDemo.active,
        chatId: groupDemo.chatId,
      }),
    )
    writeNudgeState({
      ...groupDemo,
      sendCount: 2,
      lastSentAt: Date.now(),
    })
    const again = await armAlertNudgeGroupDemo({
      chatId: 'oc_smoke_group',
      openId: 'ou_smoke_haixiang',
      alertPreview: 'DEMO group again',
    })
    record(
      'nudge.group_demo_idempotent_keeps_count',
      again.active === true &&
        again.sendCount === 2 &&
        again.delivery === 'group' &&
        Boolean(again.lastSentAt),
      JSON.stringify({ sendCount: again.sendCount, lastSentAt: again.lastSentAt }),
    )
    const claimed = await claimNudgeSendSlot({ force: false, now: Date.now() })
    record(
      'nudge.claim_throttles_within_gap',
      claimed.ok === false && claimed.reason === 'throttle',
      JSON.stringify(claimed),
    )
    const forced = await claimNudgeSendSlot({ force: true, now: Date.now() })
    record(
      'nudge.claim_force_reserves_next',
      forced.ok === true && forced.sendCount === 3,
      JSON.stringify(forced.ok ? { sendCount: forced.sendCount } : forced),
    )
  }

  const oscCron = (vercelCrons.crons || []).find((c) =>
    (c.path || '').includes('oscillation-alert'),
  )
  record(
    'cron.oscillation_every_10m',
    oscCron?.schedule === '*/10 * * * *',
    JSON.stringify(oscCron || {}),
  )
  const {
    OSC_DEMO_DAY,
    OSC_NEWS_FEEDS,
    buildOscillationAlertCard,
    evaluateOscillation,
    isOscDemoSlot,
    looksMajorNewsShock,
    shouldFireAlert,
  } = await import('../api/lark/_lib/oscillationAlert')
  // 2026-11-25 02:00 UTC = 10:00 CST; catch-up through 17:59 CST (09:59 UTC)
  record(
    'osc.demo_slot_1000_cst',
    isOscDemoSlot(Date.parse('2026-11-25T02:00:00Z')) &&
      isOscDemoSlot(Date.parse('2026-11-25T02:15:00Z')) &&
      isOscDemoSlot(Date.parse('2026-11-25T09:59:00Z')) &&
      !isOscDemoSlot(Date.parse('2026-11-25T01:59:00Z')) &&
      !isOscDemoSlot(Date.parse('2026-11-25T10:00:00Z')) &&
      !isOscDemoSlot(Date.parse('2026-11-26T02:00:00Z')) &&
      OSC_DEMO_DAY === '2026-11-25',
    '',
  )
  record(
    'osc.news_shock_classifier',
    looksMajorNewsShock('Fed unexpectedly hikes rates amid inflation surge') &&
      looksMajorNewsShock('Iran war escalates as oil prices spike') &&
      looksMajorNewsShock('Gold plunges after emergency Fed meeting') &&
      !looksMajorNewsShock('Fast cars, big money: sportswear races into Formula 1') &&
      !looksMajorNewsShock('Kalshi turns to small businesses') &&
      Array.isArray(OSC_NEWS_FEEDS) &&
      OSC_NEWS_FEEDS.length >= 6 &&
      OSC_NEWS_FEEDS.some((f) => f.id === 'fed-press') &&
      OSC_NEWS_FEEDS.some((f) => f.id === 'cnbc-gold') &&
      OSC_NEWS_FEEDS.some((f) => f.id === 'kitco-news'),
    `feeds=${OSC_NEWS_FEEDS.map((f) => f.id).join(',')}`,
  )
  const oscSnap = await evaluateOscillation({ demo: true })
  const oscCard = buildOscillationAlertCard(oscSnap, 'ou_smoke_admin')
  const oscJson = JSON.stringify(oscCard)
  record(
    'osc.demo_card_has_sources_and_liq_risk',
    shouldFireAlert(oscSnap) &&
      oscSnap.demo &&
      oscJson.includes('DEMO') &&
      oscJson.includes('连锁强平') &&
      oscJson.includes('Binance') &&
      oscJson.includes('OKX') &&
      oscJson.includes('<at id=') &&
      oscJson.includes('ou_smoke_admin') &&
      (oscJson.includes('数据源') ||
        oscJson.includes('BINANCE') ||
        oscJson.includes('tradingview')),
    `venue=${oscSnap.venue} last=${oscSnap.last} volR=${oscSnap.volRatio} ${oscJson.slice(0, 200)}`,
  )
  record(
    'osc.venue_binance_primary_or_okx_backup',
    oscSnap.venue === 'binance' || oscSnap.venue === 'okx',
    `venue=${oscSnap.venue} label=${oscSnap.venueLabel}`,
  )

  const weeklyDemoCron = (vercelCrons.crons || []).find((c) =>
    (c.path || '').includes('weekly-demo'),
  )
  record(
    'cron.weekly_demo_every_15m',
    weeklyDemoCron?.schedule === '*/15 * * * *',
    JSON.stringify(weeklyDemoCron || {}),
  )
  const { WEEKLY_DEMO_DAY, isWeeklyDemoSlot } = await import('../api/lark/weekly-demo')
  // 2026-11-25 08:00 UTC = 16:00 CST
  record(
    'weekly.demo_slot_1600_cst',
    isWeeklyDemoSlot(Date.parse('2026-11-25T08:00:00Z')) &&
      isWeeklyDemoSlot(Date.parse('2026-11-25T08:15:00Z')) &&
      isWeeklyDemoSlot(Date.parse('2026-11-25T09:59:00Z')) &&
      !isWeeklyDemoSlot(Date.parse('2026-11-25T07:59:00Z')) &&
      !isWeeklyDemoSlot(Date.parse('2026-11-25T10:00:00Z')) &&
      !isWeeklyDemoSlot(Date.parse('2026-11-26T08:00:00Z')) &&
      WEEKLY_DEMO_DAY === '2026-11-25',
    '',
  )
  const wrDemo = buildWeeklyDemoReport(
    Date.parse('2026-11-25T08:00:00Z'),
    'zh-Hans',
    'ou_smoke_admin',
  )
  const wrDemoCard = weeklyDemoCard(wrDemo)
  const wrDemoJson = JSON.stringify(wrDemoCard)
  record(
    'weekly.demo_card_zh',
    !wrDemo.empty &&
      virtualWeeklyIncidents().length >= 5 &&
      wrDemoJson.includes('周报') &&
      wrDemo.markdown.includes('【DEMO】') &&
      wrDemo.markdown.includes('本周概览') &&
      wrDemo.markdown.includes('Mark vs Index') &&
      wrDemo.markdown.includes('<at id="ou_smoke_admin"></at>'),
    wrDemo.markdown.slice(0, 220),
  )
  record(
    'weekly.demo_card_has_charts',
    wrDemoJson.includes('"tag":"chart"') &&
      wrDemoJson.includes('严重度分布') &&
      wrDemoJson.includes('近 7 日事件数') &&
      wrDemoJson.includes('chart_spec') &&
      /"type":"bar"/.test(wrDemoJson) &&
      /"type":"line"/.test(wrDemoJson),
    wrDemoJson.slice(0, 280),
  )

  // 9b) Skills / knowledge catalogue cards
  const skillsTurn = await turn('skills-cmd', 'skills')
  record(
    'turn.skills_catalog',
    Boolean(skillsTurn.reply?.card) &&
      skillsTurn.blob.includes('34') &&
      skillsTurn.blob.includes('L1-01') &&
      skillsTurn.blob.includes('L2-A') &&
      !skillsTurn.blob.includes('VE-SOP') &&
      !skillsTurn.blob.includes('IDX-01') &&
      (skillsTurn.blob.includes('打开节点') ||
        skillsTurn.blob.includes('打開節點') ||
        skillsTurn.blob.includes('Open a node')) &&
      (skillsTurn.blob.match(/vex-llm-proxy\.vercel\.app\/#\/skills/g) || []).length === 1,
    skillsTurn.blob.slice(0, 180),
  )
  clearSession('smoke_chat', 'smoke_user')
  const openSkill = await turn('open-skill-id', 'L1-07')
  record(
    'turn.open_skill_by_id',
    Boolean(openSkill.reply?.card) &&
      openSkill.blob.includes('L1-07') &&
      (openSkill.blob.includes('后管') || openSkill.blob.includes('排查链路')) &&
      (openSkill.blob.includes('决策分支') || openSkill.blob.includes('Decision')) &&
      openSkill.blob.includes('•') &&
      (openSkill.blob.includes('Skill ·') || openSkill.blob.includes('L1-07')),
    openSkill.blob.slice(0, 160),
  )
  // Skills detail must expand every → / ； step — no dense one-liner omission
  const l116 = loadSkills().find((s) => s.id === 'L1-16')
  const l116Steps = splitSkillSteps(l116?.check || '')
  record('skills.l1_16_check_steps', l116Steps.length >= 4, `n=${l116Steps.length}`)
  const l116Body = l116 ? formatSkillDetailBody(l116) : ''
  record(
    'skills.l1_16_detail_full',
    l116Body.includes('1. ') &&
      l116Body.includes('Average Premium Index') &&
      l116Body.includes('资金费率管理') &&
      l116Body.includes('成交价K线') &&
      !l116Body.includes('…'),
    l116Body.slice(0, 220),
  )
  clearSession('smoke_chat', 'smoke_user')
  const openL116 = await turn('open-skill-l1-16', 'L1-16')
  record(
    'turn.open_skill_l1_16_no_omit',
    Boolean(openL116.reply?.card) &&
      openL116.blob.includes('外部资金费率') &&
      openL116.blob.includes('Average Premium Index') &&
      openL116.blob.includes('资金费率管理') &&
      openL116.blob.includes('成交价K线') &&
      openL116.blob.includes('后管') &&
      openL116.blob.includes('决策分支') &&
      (openL116.blob.includes('结算') || openL116.blob.includes('观察')) &&
      !/检查：.{0,80}…/.test(openL116.blob),
    openL116.blob.slice(0, 280),
  )
  // Even with an open report draft, bare Skills / KB IDs open the node (not revise draft).
  {
    const draftSess = getSession('smoke_chat', 'smoke_user')
    draftSess.mode = 'report_draft'
    draftSess.lastReportMarkdown = '# Draft body'
    draftSess.preferredLang = 'en'
    saveSession('smoke_chat', 'smoke_user', draftSess)
    const openDuringDraft = await turn('open-skill-during-draft', 'L1-21')
    record(
      'turn.open_skill_id_during_report_draft',
      Boolean(openDuringDraft.reply?.card) &&
        openDuringDraft.blob.includes('L1-21') &&
        !/Still on an \*\*investigation report draft\*\*|Investigation report \(updated\)/i.test(
          openDuringDraft.blob,
        ) &&
        (/检查|决策|严重度|Check|Decision|severity/i.test(openDuringDraft.blob) ||
          openDuringDraft.blob.includes(resolveNodeById('L1-21')?.title || '___')),
      openDuringDraft.blob.slice(0, 280),
    )
    const openKbDuringDraft = await turn('open-kb-during-draft', 've-doc-checklist')
    const kbNode = resolveNodeById('ve-doc-checklist')
    record(
      'turn.open_knowledge_id_during_report_draft',
      Boolean(openKbDuringDraft.reply?.card) &&
        !/Still on an \*\*investigation report draft\*\*|Investigation report \(updated\)/i.test(
          openKbDuringDraft.blob,
        ) &&
        (openKbDuringDraft.blob.includes('ve-doc-checklist') ||
          Boolean(kbNode?.title && openKbDuringDraft.blob.includes(kbNode.title.slice(0, 10))) ||
          /清单|checklist|Go-live|上线/i.test(openKbDuringDraft.blob)),
      openKbDuringDraft.blob.slice(0, 280),
    )
    // Bare「排查」while draft open must start investigate — never re-show the draft.
    {
      const draftAgain = getSession('smoke_chat', 'smoke_user')
      draftAgain.mode = 'report_draft'
      draftAgain.lastReportMarkdown = '# Stale draft — must not return on 排查'
      draftAgain.lastReportId = 'inc_smoke_stale_draft'
      draftAgain.preferredLang = 'zh-Hans'
      saveSession('smoke_chat', 'smoke_user', draftAgain)
      const barePacha = await turn('bare-排查-during-draft', '排查', 'smoke_user')
      record(
        'turn.bare_investigate_cmd_during_report_draft',
        Boolean(barePacha.reply?.card) &&
          (barePacha.blob.includes('开始排查') || barePacha.blob.includes('Start investigation')) &&
          (barePacha.blob.includes('粘贴告警') ||
            barePacha.blob.includes('贴告警') ||
            barePacha.blob.includes('Paste the alert') ||
            barePacha.blob.includes('告警原文')) &&
          !barePacha.blob.includes('排查报告草稿') &&
          !barePacha.blob.includes('Stale draft') &&
          !/Investigation report \(Based on Conversation/i.test(barePacha.blob) &&
          getSession('smoke_chat', 'smoke_user').mode === 'idle' &&
          !getSession('smoke_chat', 'smoke_user').lastReportMarkdown,
        barePacha.blob.slice(0, 280),
      )
    }
    clearSession('smoke_chat', 'smoke_user')
  }
  const resolved = resolveNodeById('L1-16')
  record(
    'skills.resolve_l1_16_numbered',
    Boolean(resolved?.body.includes('1. ') && resolved.body.includes('2. ')),
    resolved?.body.slice(0, 180) || '',
  )
  clearSession('smoke_chat', 'smoke_user')
  const riskKb = await turn('risk-inventory-kb', '可能出现的风险有哪些')
  record(
    'turn.risk_inventory_in_knowledge',
    Boolean(riskKb.reply?.card) &&
      (riskKb.blob.includes('监控') ||
        riskKb.blob.includes('指标') ||
        riskKb.blob.includes('IDX-') ||
        riskKb.blob.includes('可能出现的风险') ||
        riskKb.blob.includes('知识')),
    riskKb.blob.slice(0, 200),
  )
  const kbTurn = await turn('knowledge-cmd', 'knowledge')
  record(
    'turn.knowledge_catalog',
    Boolean(kbTurn.reply?.card) &&
      (kbTurn.blob.includes('Knowledge') || kbTurn.blob.includes('知识') || kbTurn.blob.includes('知識')) &&
      (kbTurn.blob.includes('打开节点') ||
        kbTurn.blob.includes('打開節點') ||
        kbTurn.blob.includes('Open a node')) &&
      (kbTurn.blob.match(/vex-llm-proxy\.vercel\.app\/#\/knowledge/g) || []).length === 1,
    kbTurn.blob.slice(0, 120),
  )
  clearSession('smoke_chat', 'smoke_user')
  const openKb = await turn('open-kb-id', 'kb_default_0')
  record(
    'turn.open_kb_by_id',
    Boolean(openKb.reply?.card) &&
      openKb.blob.includes('kb_default_0') &&
      (openKb.blob.includes('知识') || openKb.blob.includes('Knowledge') || openKb.blob.includes('知識')) &&
      // Readable formatting: keep newlines / section bold — never one flattened wall of text
      openKb.blob.includes('\\n') &&
      !/告警 \| 阈值 \| 检测频率/.test(openKb.blob),
    openKb.blob.slice(0, 160),
  )
  clearSession('smoke_chat', 'smoke_user')
  const openAlarms = await turn('open-kb-alarms', 've-doc-alarms')
  record(
    'turn.open_kb_alarms_readable',
    Boolean(openAlarms.reply?.card) &&
      openAlarms.blob.includes('ve-doc-alarms') &&
      openAlarms.blob.includes('•') &&
      (openAlarms.blob.includes('**2.1') || openAlarms.blob.includes('资金费率') || openAlarms.blob.includes('Funding')) &&
      !/\| --- \| --- \|/.test(openAlarms.blob) &&
      openAlarms.blob.includes('\\n\\n'),
    openAlarms.blob.slice(0, 220),
  )

  // 10) Review / dashboard visualization card (in-message viz; URL only in footer)
  const rev = await turn('review', 'review')
  const revUrlCount = (rev.blob.match(/vex-llm-proxy\.vercel\.app\/#\/reports/g) || []).length
  record(
    'turn.review_dashboard_viz',
    rev.blob.includes('column_set') &&
      (rev.blob.includes('█') || rev.blob.includes('░')) &&
      rev.blob.includes('P0') &&
      revUrlCount === 1 &&
      (rev.blob.includes('[打开复盘桌面页]') ||
        rev.blob.includes('[打開複盤桌面頁]') ||
        rev.blob.includes('[Open review desk]') ||
        rev.blob.includes('[打开看板桌面页]') ||
        rev.blob.includes('[Open dashboard desk]')),
    `urls=${revUrlCount}`,
  )
  // Haixiang-only clear 复盘 history
  {
    const prevAdmin = process.env.LARK_ADMIN_OPEN_ID
    process.env.LARK_ADMIN_OPEN_ID = 'ou_smoke_haixiang_admin'
    const deny = await turn('clear-review-deny', '清空复盘', 'ou_smoke_other_user')
    record(
      'turn.clear_review_denies_non_admin',
      (deny.blob.includes('权限不足') ||
        deny.blob.includes('權限不足') ||
        deny.blob.includes('Permission denied')) &&
        (deny.blob.includes('Yan Haixiang') || deny.blob.includes('仅')),
      deny.blob.slice(0, 160),
    )
    const ask = await turn('clear-review-ask', '清空复盘', 'ou_smoke_haixiang_admin')
    record(
      'turn.clear_review_admin_confirm_card',
      ask.blob.includes('clear_review_confirm') &&
        (ask.blob.includes('确认清空') ||
          ask.blob.includes('確認清空') ||
          ask.blob.includes('Confirm clear')),
      ask.blob.slice(0, 200),
    )
    const { clearAllIncidentsDurable, listIncidentsDurable, upsertIncidentDurable } =
      await import('../api/lark/_lib/store')
    await upsertIncidentDurable({
      id: 'inc_smoke_clear_tmp',
      chatId: 'smoke_chat',
      openId: 'ou_smoke_haixiang_admin',
      title: 'smoke clear tmp',
      severity: 'P3',
      status: 'archived',
      createdAt: Date.now(),
      updatedAt: Date.now(),
      facts: ['smoke'],
      skills: [],
      knowledge: [],
      summary: '',
      recommendations: [],
      lang: 'zh-Hans',
    })
    const before = (await listIncidentsDurable({ status: 'all', limit: 500 })).length
    const wiped = await clearAllIncidentsDurable()
    const after = (await listIncidentsDurable({ status: 'all', limit: 500 })).length
    record(
      'store.clear_all_incidents_durable',
      before >= 1 && wiped.cleared >= 1 && after === 0,
      `before=${before} cleared=${wiped.cleared} after=${after}`,
    )
    if (prevAdmin == null) delete process.env.LARK_ADMIN_OPEN_ID
    else process.env.LARK_ADMIN_OPEN_ID = prevAdmin
  }
  record(
    'turn.review_risk_verdict_stats',
    (rev.blob.includes('有风险') ||
      rev.blob.includes('有風險') ||
      rev.blob.includes('At risk')) &&
      (rev.blob.includes('无风险') ||
        rev.blob.includes('無風險') ||
        rev.blob.includes('No risk')) &&
      (rev.blob.includes('最终判定') ||
        rev.blob.includes('最終判定') ||
        rev.blob.includes('Final risk verdict')),
    'risk verdict KPIs on review board',
  )
  record(
    'turn.review_open_incident_buttons',
    rev.blob.includes('open_incident') &&
      /"tag":"button"/.test(rev.blob) &&
      !rev.blob.includes('查看完整') &&
      !rev.blob.includes('Open full') &&
      /1\.\s*.*·/.test(rev.blob),
    rev.blob.includes('open_incident')
      ? 'title-first open buttons (no 查看完整 prefix)'
      : 'missing open_incident buttons',
  )
  const openFromReview = await handleCardAction({
    openId: 'smoke_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_open_inc',
    value: {
      action: 'open_incident',
      incidentId: (await listIncidentsDurable({ limit: 1 }))[0]?.id || '',
    },
  })
  const openBlob =
    openFromReview?.text || (openFromReview?.card ? JSON.stringify(openFromReview.card) : '')
  record(
    'turn.review_open_incident_detail',
    Boolean(openFromReview?.card) &&
      (openBlob.includes('完整摘要') ||
        openBlob.includes('Full summary') ||
        openBlob.includes('报告详情') ||
        openBlob.includes('報告詳情') ||
        openBlob.includes('Report ·') ||
        openBlob.includes('互动时间线') ||
        openBlob.includes('Interaction timeline')) &&
      (openBlob.includes('返回复盘') ||
        openBlob.includes('返回複盤') ||
        openBlob.includes('Back to review') ||
        openBlob.includes('返回看板') ||
        openBlob.includes('Back to board')),
    openBlob.slice(0, 140),
  )
  // Detail card: verdict trio default; only Archive primary; hr before review/archive.
  {
    const archiveBtn = openBlob.match(
      /"content":"(?:结束归档|結束歸檔|Archive)"[^}]*"type":"([^"]+)"|"type":"([^"]+)"[^}]*"content":"(?:结束归档|結束歸檔|Archive)"/,
    )
    const archiveType = archiveBtn?.[1] || archiveBtn?.[2] || ''
    const atRiskDanger = /"content":"(?:有风险|有風險|At risk)"[^}]*"type":"danger"|"type":"danger"[^}]*"content":"(?:有风险|有風險|At risk)"/.test(
      openBlob,
    )
    const noRiskPrimary = /"content":"(?:无风险|無風險|No risk)"[^}]*"type":"primary"|"type":"primary"[^}]*"content":"(?:无风险|無風險|No risk)"/.test(
      openBlob,
    )
    const hrBeforeBoard = openBlob.includes('"tag":"hr"') && openBlob.includes('"action":"review"')
    record(
      'turn.review_detail_archive_only_primary',
      archiveType === 'primary' &&
        !atRiskDanger &&
        !noRiskPrimary &&
        hrBeforeBoard &&
        (openBlob.includes('返回复盘') ||
          openBlob.includes('返回複盤') ||
          openBlob.includes('Back to review') ||
          openBlob.includes('返回看板') ||
          openBlob.includes('Back to board')),
      `archiveType=${archiveType} atRiskDanger=${atRiskDanger} noRiskPrimary=${noRiskPrimary} hr=${hrBeforeBoard}`,
    )
  }
  const dash = await turn('dashboard-cmd', 'dashboard')
  const dashUrlCount = (dash.blob.match(/vex-llm-proxy\.vercel\.app\/#\/reports/g) || []).length
  record(
    'turn.dashboard_cmd',
    Boolean(dash.reply?.card) &&
      dash.blob.includes('column_set') &&
      dashUrlCount === 1 &&
      (dash.blob.includes('Alerts') ||
        dash.blob.includes('复盘') ||
        dash.blob.includes('複盤') ||
        dash.blob.includes('看板') ||
        dash.blob.includes('By severity')),
    `urls=${dashUrlCount}`,
  )
  const durableListed = await listIncidentsDurable({ limit: 20 })
  record(
    'store.incidents_accumulated',
    durableListed.length >= 1 || listIncidents({ limit: 20 }).length >= 1,
    `n=${durableListed.length}`,
  )
  // Durable round-trip: Lark upsert must survive a fresh list (web desk source).
  const syncProbeId = `inc_sync_probe_${Date.now().toString(36)}`
  await upsertIncidentDurable({
    id: syncProbeId,
    chatId: 'smoke_chat',
    openId: 'smoke_user',
    title: 'Lark→web sync probe',
    facts: ['sync probe'],
    severity: 'P2',
    skills: ['L1-01'],
    knowledge: [],
    summary: 'probe',
    recommendations: [],
    status: 'open',
    createdAt: Date.now(),
    updatedAt: Date.now(),
    lang: 'zh-Hans',
  })
  const afterUpsert = await listIncidentsDurable({ limit: 50 })
  record(
    'store.incidents_durable_lark_web_sync',
    afterUpsert.some((r) => r.id === syncProbeId),
    `found=${afterUpsert.some((r) => r.id === syncProbeId)} total=${afterUpsert.length}`,
  )

  // 11) "done" during investigate → end & full report draft (not immediate archive)
  clearSession('smoke_chat', 'done_flow_user')
  await turn(
    'done-flow-seed',
    'investigate Mark vs Index 44bps for done-flow',
    'done_flow_user',
  )
  const done = await turn('archive', 'done', 'done_flow_user')
  record(
    'turn.archive_done',
    Boolean(
      done.reply?.card &&
        (done.blob.includes('归档并完成复盘') ||
          done.blob.includes('歸檔並完成複盤') ||
          done.blob.includes('Archive & finish review') ||
          done.blob.includes('排查报告') ||
          done.blob.includes('排查報告') ||
          done.blob.includes('Investigation report') ||
          done.blob.includes('报告草稿') ||
          done.blob.includes('報告草稿') ||
          done.blob.includes('report draft') ||
          done.blob.includes('最终判定') ||
          done.blob.includes('最終判定') ||
          done.blob.includes('Final risk verdict') ||
          done.blob.includes('set_risk_verdict') ||
          done.blob.includes('end_and_report')),
    ),
    done.blob.slice(0, 120),
  )

  // 12) Step card: 补充/升级 · 已完成此步 | 跳过/结束排查
  // (final verdict only after path complete — not mid-flow)
  record(
    'turn.investigate_card_action_buttons',
    inv.blob.includes('"tag":"button"') &&
      inv.blob.includes('end_investigation') &&
      !inv.blob.includes('set_risk_verdict') &&
      inv.blob.includes('guide_step_done') &&
      inv.blob.includes('guide_step_skip') &&
      inv.blob.includes('guide_step_escalate') &&
      !inv.blob.includes('"action":"step_done"') &&
      !inv.blob.includes('generate_report') &&
      !/"action":"review"/.test(inv.blob) &&
      (inv.blob.includes('结束排查') ||
        inv.blob.includes('結束排查') ||
        inv.blob.includes('End case')) &&
      !inv.blob.includes('结束排查并生成报告') &&
      !inv.blob.includes('结束排查不生成报告') &&
      inv.blob.includes('guide_step_supplement') &&
      (inv.blob.includes('补充信息') ||
        inv.blob.includes('補充資訊') ||
        inv.blob.includes('Add info')),
    'step: Add-info/Escalate · Done | Skip/End',
  )
  const {
    parseEscalateRoles,
    escalateRolesForStep,
  } = await import('../api/lark/_lib/escalate')
  record(
    'escalate.parse_roles_from_sop',
    parseEscalateRoles('立即通知RC/BIT/Pricing').join('/') === 'RC/BIT/Pricing' &&
      parseEscalateRoles('立即通知RC/Finance').includes('Finance') &&
      parseEscalateRoles('继续升级').includes('RC'),
    parseEscalateRoles('立即通知RC/BIT/Pricing').join('/'),
  )
  record(
    'escalate.roles_for_notify_rc_skill',
    escalateRolesForStep(
      {
        id: 'x',
        skillId: 'L1-01',
        label: '【L1】核对',
        raw: '核对',
        required: true,
        status: 'pending',
      },
      '立即通知RC',
    ).includes('RC'),
    'skill action 立即通知RC → escalate roles',
  )
  // Fresh case so pathSteps exist for escalate card action.
  clearSession('smoke_chat', 'esc_user')
  const escSeed = await turn(
    'escalate-seed',
    'investigate IDX-01 excluded, Mark deviation 48bps, no valid source',
    'esc_user',
  )
  const escSeedBlob =
    escSeed.blob +
    (escSeed.reply?.followUpCards || []).map((c) => JSON.stringify(c)).join('')
  record(
    'turn.investigate_escalate_button_when_roles',
    escSeedBlob.includes('guide_step_escalate') ||
      escSeedBlob.includes('"action":"guide_step_escalate"'),
    escSeedBlob.includes('guide_step_escalate')
      ? 'escalate button on step card'
      : escSeedBlob.slice(0, 160),
  )
  const escStepId =
    (escSeedBlob.match(/"stepId":"([^"]+)"/) || [])[1] || ''
  const escAction = await handleCardAction({
    openId: 'esc_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_escalate',
    value: {
      action: 'guide_step_escalate',
      stepId: escStepId,
      incidentId: '',
      roles: 'RC/BIT',
    },
  })
  const escBlob =
    escAction?.text || (escAction?.card ? JSON.stringify(escAction.card) : '') || ''
  record(
    'turn.investigate_escalate_waiting',
    Boolean(escAction?.card) &&
      (escBlob.includes('已升级等待反馈') ||
        escBlob.includes('已升級等待反饋') ||
        escBlob.includes('Escalated — awaiting feedback')) &&
      escBlob.includes('guide_step_cancel_await') &&
      escBlob.includes('end_investigation') &&
      escBlob.includes('Yan Haixiang') &&
      !/升级给 \*\*RC\*\*|升级给 \*\*BIT\*\*/.test(escBlob),
    escBlob.slice(0, 160),
  )
  record(
    'turn.investigate_path_once_and_step_guide',
    Boolean(inv.reply?.followUpCards?.length) &&
      (inv.blob.includes('排查总览') ||
        inv.blob.includes('排查總覽') ||
        inv.blob.includes('Investigation overview') ||
        inv.blob.includes('排查路径与决策') ||
        inv.blob.includes('排查路徑與決策') ||
        inv.blob.includes('Path & decisions') ||
        inv.blob.includes('完整排查链路') ||
        inv.blob.includes('Full investigation path')) &&
      (inv.blob.includes('guide_step_done') || inv.blob.includes('已完成')) &&
      !/证据分级|證據分級|Evidence grades/.test(inv.blob) &&
      (
        inv.blob.match(
          /排查总览|排查總覽|Investigation overview|排查路径与决策|排查路徑與決策|Path & decisions|完整排查链路|完整排查鏈路|Full investigation path/g,
        ) || []
      ).length >= 1,
    `fu=${inv.reply?.followUpCards?.length || 0}`,
  )
  record(
    'turn.investigate_no_midflow_verdict',
    !inv.blob.includes('set_risk_verdict') &&
      !inv.blob.includes('助手推荐判定') &&
      !inv.blob.includes('助手推薦判定') &&
      !inv.blob.includes('Assistant recommends'),
    'verdict deferred until path complete',
  )
  // Path complete → assistant recommends; user still rules.
  clearSession('smoke_chat', 'verdict_complete_zh')
  await turn(
    'verdict-complete-seed',
    'investigate Alert: XAUUSD index source IDX-01 excluded, Mark deviation 48bps',
    'verdict_complete_zh',
  )
  {
    const s = getSession('smoke_chat', 'verdict_complete_zh')
    for (const st of s.pathSteps || []) st.status = 'done'
    s.pathStepIndex = -1
    saveSession('smoke_chat', 'verdict_complete_zh', s)
  }
  const pathDone = await turn(
    'verdict-after-path-complete',
    '前端核对 Index/Mark 与告警一致，偏差已回落',
    'verdict_complete_zh',
  )
  record(
    'turn.path_complete_recommends_verdict',
    (pathDone.blob.includes('排查链路已走完') ||
      pathDone.blob.includes('排查鏈路已走完') ||
      pathDone.blob.includes('path complete')) &&
      pathDone.blob.includes('set_risk_verdict') &&
      pathDone.blob.includes('at_risk') &&
      pathDone.blob.includes('no_risk') &&
      (pathDone.blob.includes('助手推荐判定') ||
        pathDone.blob.includes('助手推薦判定') ||
        pathDone.blob.includes('Assistant recommends')) &&
      (pathDone.blob.includes('最终由你裁定') ||
        pathDone.blob.includes('最終由你裁定') ||
        pathDone.blob.includes('you decide') ||
        pathDone.blob.includes('裁定')),
    pathDone.blob.slice(0, 220),
  )
  const verdictSet = await handleCardAction({
    openId: 'smoke_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_verdict',
    value: {
      action: 'set_risk_verdict',
      verdict: 'at_risk',
      incidentId: (await listIncidentsDurable({ limit: 1 }))[0]?.id || '',
    },
  })
  const verdictBlob =
    verdictSet?.text || (verdictSet?.card ? JSON.stringify(verdictSet.card) : '')
  record(
    'turn.set_risk_verdict_persists',
    Boolean(verdictSet?.card) &&
      (verdictBlob.includes('有风险') ||
        verdictBlob.includes('有風險') ||
        verdictBlob.includes('At risk') ||
        verdictBlob.includes('at_risk') ||
        verdictBlob.includes('最终判定') ||
        verdictBlob.includes('Final verdict')),
    verdictBlob.slice(0, 120),
  )
  const weeklyRisk = buildWeeklyReport(await listIncidentsDurable({ limit: 50 }), Date.now(), 'zh-Hans')
  record(
    'weekly.risk_verdict_stats_line',
    weeklyRisk.markdown.includes('最终判定') &&
      typeof weeklyRisk.byRiskVerdict?.at_risk === 'number' &&
      weeklyRisk.byRiskVerdict.at_risk +
        weeklyRisk.byRiskVerdict.no_risk +
        weeklyRisk.byRiskVerdict.unclear +
        weeklyRisk.byRiskVerdict.unset >=
        1,
    JSON.stringify(weeklyRisk.byRiskVerdict),
  )
  clearSession('smoke_chat', 'card_user')
  const cardSeed = await turn(
    'investigate-for-card',
    'investigate Mark vs Index 55bps Funding spike',
    'card_user',
  )
  const guideStepId =
    (cardSeed.blob.match(/"stepId":"([^"]+)"/) || [])[1] ||
    getSession('smoke_chat', 'card_user').pathSteps?.[0]?.id ||
    ''
  const cardReply = await handleCardAction({
    openId: 'card_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_card',
    value: { action: 'guide_step_done', stepId: guideStepId, incidentId: '' },
  })
  const cardBlob = cardReply?.text || (cardReply?.card ? JSON.stringify(cardReply.card) : '')
  const afterDoneSession = getSession('smoke_chat', 'card_user')
  const doneStep = afterDoneSession.pathSteps?.find((s) => s.id === guideStepId)
  record(
    'turn.card_action_human_gate',
    Boolean(cardReply?.text || cardReply?.card),
    cardBlob.slice(0, 100),
  )
  const remainingAfterDone = (afterDoneSession.pathSteps || []).filter(
    (s) => s.status === 'pending',
  ).length
  // 已完成此步 must advance to the next pending step — never jump to path-complete
  // while other steps remain (alert keywords used to auto-cover the rest).
  record(
    'turn.guide_step_done_advances_next',
    doneStep?.status === 'done' &&
      Boolean(cardReply?.card) &&
      (remainingAfterDone === 0
        ? /排查链路已走完|排查鏈路已走完|path complete|最终判定|Final risk/i.test(cardBlob)
        : /排查步骤|Investigation step/i.test(cardBlob) &&
          !/排查链路已走完|排查鏈路已走完|path complete/i.test(cardBlob) &&
          (afterDoneSession.pathStepIndex ?? -1) >= 1),
    `status=${doneStep?.status} idx=${afterDoneSession.pathStepIndex} pending=${remainingAfterDone} blob=${cardBlob.slice(0, 120)}`,
  )
  // Mid-case evidence paste still advances / refreshes the guide.
  const evidenceAfterDone = await turn(
    'guide-evidence-after-done',
    '前端核对 Index/Mark 与告警一致，偏差已回落',
    'card_user',
  )
  // Free text that reads like an alert is confirmed (replace / supplement / cancel) instead of
  // silently closing the open case; otherwise it advances / refreshes the guide.
  const evidenceSess = getSession('smoke_chat', 'card_user')
  record(
    'turn.guide_evidence_advances_step',
    Boolean(evidenceAfterDone.reply?.card) &&
      (evidenceAfterDone.blob.includes('排查步骤') ||
        evidenceAfterDone.blob.includes('Investigation step') ||
        evidenceAfterDone.blob.includes('排查链路已走完') ||
        evidenceAfterDone.blob.includes('path complete') ||
        evidenceAfterDone.blob.includes('最终判定') ||
        (evidenceAfterDone.blob.includes('new_alert_as_supplement') &&
          evidenceSess.mode === 'investigate' &&
          (evidenceSess.pathSteps || []).length > 0)),
    evidenceAfterDone.blob.slice(0, 120),
  )
  const pendingSkipId =
    (evidenceAfterDone.blob.match(/"stepId":"([^"]+)"/) || [])[1] ||
    getSession('smoke_chat', 'card_user').pathSteps?.find((s) => s.status === 'pending')?.id ||
    ''
  const skipReq = await handleCardAction({
    openId: 'card_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_card_skip',
    value: {
      action: 'guide_step_skip',
      stepId: pendingSkipId,
      incidentId: '',
    },
  })
  const skipBlob = skipReq?.text || (skipReq?.card ? JSON.stringify(skipReq.card) : '')
  record(
    'turn.guide_skip_required_prompts_reply',
    /必做|required|说明|說明|reply needed|不能直接跳过|cannot skip/i.test(skipBlob) ||
      Boolean(skipReq?.card && /guide_step|已完成|Done|跳过|Skip/i.test(skipBlob)),
    skipBlob.slice(0, 120),
  )
  clearSession('smoke_chat', 'supplement_user')
  const suppSeed = await turn(
    'supplement-seed',
    'investigate Mark vs Index 46bps for supplement',
    'supplement_user',
  )
  const suppStepId =
    (suppSeed.blob.match(/"stepId":"([^"]+)"/) || [])[1] ||
    getSession('smoke_chat', 'supplement_user').pathSteps?.[0]?.id ||
    ''
  const suppPrompt = await handleCardAction({
    openId: 'supplement_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_supplement_prompt',
    value: { action: 'guide_step_supplement', stepId: suppStepId, incidentId: '' },
  })
  const suppPromptBlob =
    suppPrompt?.text || (suppPrompt?.card ? JSON.stringify(suppPrompt.card) : '')
  record(
    'turn.guide_step_supplement_prompts',
    Boolean(suppPrompt?.card) &&
      (suppPromptBlob.includes('补充信息') ||
        suppPromptBlob.includes('補充資訊') ||
        suppPromptBlob.includes('supplementary') ||
        suppPromptBlob.includes('请补充') ||
        suppPromptBlob.includes('請補充')) &&
      !suppPromptBlob.includes('guide_step_supplement_done') &&
      getSession('smoke_chat', 'supplement_user').stepAwaiting === 'supplement',
    suppPromptBlob.slice(0, 160),
  )
  const suppAck = await turn(
    'supplement-evidence',
    '前端核对 Index/Mark 偏差 12bps，截图已对齐告警时间戳',
    'supplement_user',
  )
  record(
    'turn.guide_step_supplement_ack',
    Boolean(suppAck.reply?.card) &&
      (suppAck.blob.includes('本条已收集') ||
        suppAck.blob.includes('本條已收集') ||
        suppAck.blob.includes('Just collected') ||
        suppAck.blob.includes('已收集补充') ||
        suppAck.blob.includes('收到补充信息') ||
        suppAck.blob.includes('收到補充資訊') ||
        suppAck.blob.includes('Supplement received') ||
        suppAck.blob.includes('Supplement collected')) &&
      (suppAck.blob.includes('还有更多补充信息吗') ||
        suppAck.blob.includes('還有更多補充資訊嗎') ||
        suppAck.blob.includes('Any more supplements')) &&
      suppAck.blob.includes('12bps') &&
      suppAck.blob.includes('guide_step_supplement_done') &&
      // Stay in collect loop until 补充完成.
      getSession('smoke_chat', 'supplement_user').stepAwaiting === 'supplement' &&
      (getSession('smoke_chat', 'supplement_user').pathSteps || []).some(
        (s) => s.status === 'pending',
      ),
    suppAck.blob.slice(0, 220),
  )
  const suppMore = await turn(
    'supplement-evidence-2',
    '友商 OKX 同期未出现同类告警',
    'supplement_user',
  )
  record(
    'turn.guide_step_supplement_collect_more',
    Boolean(suppMore.reply?.card) &&
      suppMore.blob.includes('OKX') &&
      (suppMore.blob.includes('本轮已收集（2') ||
        suppMore.blob.includes('本輪已收集（2') ||
        suppMore.blob.includes('This round (2)')) &&
      getSession('smoke_chat', 'supplement_user').stepAwaiting === 'supplement',
    suppMore.blob.slice(0, 220),
  )
  const suppDone = await handleCardAction({
    openId: 'supplement_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_supplement_done',
    value: { action: 'guide_step_supplement_done', stepId: suppStepId, incidentId: '' },
  })
  const suppDoneBlob =
    suppDone?.text || (suppDone?.card ? JSON.stringify(suppDone.card) : '')
  record(
    'turn.guide_step_supplement_done',
    Boolean(suppDone?.card) &&
      (suppDoneBlob.includes('收集完成') ||
        suppDoneBlob.includes('Collection complete') ||
        suppDoneBlob.includes('collection done')) &&
      suppDoneBlob.includes('guide_step_done') &&
      suppDoneBlob.includes('guide_step_skip') &&
      suppDoneBlob.includes('guide_step_supplement') &&
      getSession('smoke_chat', 'supplement_user').stepAwaiting !== 'supplement',
    suppDoneBlob.slice(0, 220),
  )

  clearSession('smoke_chat', 'end_no_report_user')
  await turn(
    'end-without-report-seed',
    'investigate Mark vs Index 42bps for end-without-report',
    'end_no_report_user',
  )
  const endNoCaseId = getSession('smoke_chat', 'end_no_report_user').lastReportId || ''
  const endNoReport = await handleCardAction({
    openId: 'end_no_report_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_end_no_report',
    value: { action: 'end_without_report', incidentId: endNoCaseId },
  })
  const endNoBlob =
    endNoReport?.text || (endNoReport?.card ? JSON.stringify(endNoReport.card) : '')
  const endNoInc = endNoCaseId ? await getIncidentDurable(endNoCaseId) : undefined
  record(
    'turn.end_without_report',
    Boolean(endNoReport?.card) &&
      (endNoBlob.includes('未生成报告') ||
        endNoBlob.includes('未生成報告') ||
        endNoBlob.includes('without a report') ||
        endNoBlob.includes('Ended without') ||
        endNoBlob.includes('无风险') ||
        endNoBlob.includes('no risk')) &&
      getSession('smoke_chat', 'end_no_report_user').mode === 'idle' &&
      endNoInc?.status === 'archived' &&
      endNoInc?.riskVerdict === 'no_risk',
    `status=${endNoInc?.status} verdict=${endNoInc?.riskVerdict}`,
  )
  const reportBtnReply = await handleCardAction({
    openId: 'card_user',
    chatId: 'smoke_chat',
    messageId: 'smoke_card_report',
    value: { action: 'end_and_report', incidentId: '' },
  })
  const reportBtnBlob =
    reportBtnReply?.text || (reportBtnReply?.card ? JSON.stringify(reportBtnReply.card) : '')
  record(
    'turn.card_action_generate_report',
    Boolean(reportBtnReply?.card) &&
      (reportBtnBlob.includes('归档并完成复盘') ||
        reportBtnBlob.includes('歸檔並完成複盤') ||
        reportBtnBlob.includes('Archive & finish review') ||
        /排查过程报告|排查過程報告|Proceed-based investigation report|Investigation report/i.test(
          reportBtnBlob,
        ) ||
        reportBtnBlob.includes('报告草稿') ||
        reportBtnBlob.includes('report draft')),
    reportBtnBlob.slice(0, 120),
  )
  record(
    'turn.end_report_draft_has_archive_cta',
    reportBtnBlob.includes('archive') &&
      (reportBtnBlob.includes('归档并完成复盘') ||
        reportBtnBlob.includes('歸檔並完成複盤') ||
        reportBtnBlob.includes('Archive & finish review')),
    'draft card archive CTA',
  )
  clearSession('smoke_chat', 'step_user')
  await turn('investigate-for-step-cmd', 'investigate Mark vs Index 40bps', 'step_user')
  const stepCmd = await turn('step-done-cmd', 'step done', 'step_user')
  record(
    'turn.step_done_text_command',
    Boolean(stepCmd.reply?.card) &&
      (/Investigation|排查|步骤|步驟|path complete|链路已走完|最终判定/i.test(stepCmd.blob) ||
        stepCmd.blob.includes('可能原因') ||
        stepCmd.blob.includes('排查链路') ||
        stepCmd.blob.includes('排查路徑')),
    stepCmd.blob.slice(0, 120),
  )

  // Matrix: every investigation button returns a card with expected signal.
  {
    clearSession('smoke_chat', 'btn_matrix')
    await turn(
      'btn-matrix-seed',
      'investigate Mark vs Index 51bps Bid1 Ask1 Spread for button matrix',
      'btn_matrix',
    )
    const sess = getSession('smoke_chat', 'btn_matrix')
    const step0 = sess.pathSteps?.[0]
    const stepId = step0?.id || ''
    const caseId = sess.lastReportId || ''
    const blobOf = (r: Awaited<ReturnType<typeof handleCardAction>>) =>
      r?.text || (r?.card ? JSON.stringify(r.card) : '')

    // Layout: 补充/升级 · 已完成此步 | hr | 跳过/结束排查
    const layoutCard = (await import('../api/lark/_lib/cards')).investigationStepGuideCard({
      lang: 'zh-Hans',
      step: step0 || {
        id: 'x',
        skillId: '',
        label: 'L1',
        raw: '',
        required: true,
        status: 'pending',
      },
      stepIndex: 0,
      totalSteps: Math.max(1, sess.pathSteps?.length || 1),
      incidentId: caseId,
      escalateRoles: ['RC'],
    })
    const stepCardBlob = JSON.stringify(layoutCard)
    const layoutEls = (
      layoutCard.elements as {
        tag?: string
        actions?: { value?: { action?: string }; text?: { content?: string } }[]
      }[]
    )
    const actionEls = layoutEls.filter((e) => e.tag === 'action')
    const hasHrBeforeExit = layoutEls.some((e, i) => {
      if (e.tag !== 'hr') return false
      const next = layoutEls[i + 1]
      const acts = (next?.actions || []).map((a) => a.value?.action || '')
      return acts.join(',') === 'guide_step_skip,end_investigation'
    })
    const rowPrimary = (actionEls[0]?.actions || []).map((a) => a.value?.action || '')
    const rowDone = (actionEls[1]?.actions || []).map((a) => a.value?.action || '')
    const rowExit = (actionEls[2]?.actions || []).map((a) => a.value?.action || '')
    const doneTypes = (actionEls[1]?.actions || []).map(
      (a) => (a as { type?: string }).type || '',
    )
    record(
      'turn.investigate_buttons_layout_end_then_done',
      actionEls.length === 3 &&
        hasHrBeforeExit &&
        rowPrimary.join(',') === 'guide_step_supplement,guide_step_escalate' &&
        rowDone.join(',') === 'guide_step_done' &&
        rowExit.join(',') === 'guide_step_skip,end_investigation' &&
        stepCardBlob.includes('结束排查') &&
        !stepCardBlob.includes('结束排查并生成报告') &&
        doneTypes.join(',') === 'default',
      `primary=${rowPrimary.join('|')} done=${rowDone.join('|')} exit=${rowExit.join('|')} hr=${hasHrBeforeExit} doneType=${doneTypes.join(',')}`,
    )

    const doneR = await handleCardAction({
      openId: 'btn_matrix',
      chatId: 'smoke_chat',
      messageId: 'mx_done',
      value: { action: 'guide_step_done', stepId, incidentId: caseId },
    })
    record(
      'turn.btn_done_responds',
      Boolean(doneR?.card) &&
        /排查步骤|Investigation step|链路已走完|path complete|最终判定/.test(blobOf(doneR)),
      blobOf(doneR).slice(0, 100),
    )

    // Fresh session for skip / escalate / supplement / ends (done advanced state).
    clearSession('smoke_chat', 'btn_matrix2')
    await turn(
      'btn-matrix2-seed',
      'investigate Mark vs Index 52bps for skip escalate supplement ends',
      'btn_matrix2',
    )
    const s2 = getSession('smoke_chat', 'btn_matrix2')
    const id2 = s2.pathSteps?.[0]?.id || ''
    const case2 = s2.lastReportId || ''

    // Force current step required so skip prompts for reason.
    if (s2.pathSteps?.[0]) s2.pathSteps[0].required = true
    saveSession('smoke_chat', 'btn_matrix2', s2)
    const skipR = await handleCardAction({
      openId: 'btn_matrix2',
      chatId: 'smoke_chat',
      messageId: 'mx_skip',
      value: { action: 'guide_step_skip', stepId: id2, incidentId: case2 },
    })
    record(
      'turn.btn_skip_responds',
      Boolean(skipR?.card) &&
        (/必做|required|说明|說明|不能直接跳过|cannot skip|guide_step_cancel_await/i.test(
          blobOf(skipR),
        ) ||
          /排查步骤|Investigation step|跳过|Skip/.test(blobOf(skipR))),
      blobOf(skipR).slice(0, 100),
    )

    const escR = await handleCardAction({
      openId: 'btn_matrix2',
      chatId: 'smoke_chat',
      messageId: 'mx_esc',
      value: {
        action: 'guide_step_escalate',
        stepId: id2,
        incidentId: case2,
        roles: 'RC',
      },
    })
    record(
      'turn.btn_escalate_responds',
      Boolean(escR?.card) &&
        /已升级|已升級|Escalated|等待反馈|awaiting feedback/i.test(blobOf(escR)),
      blobOf(escR).slice(0, 100),
    )

    const cancelR = await handleCardAction({
      openId: 'btn_matrix2',
      chatId: 'smoke_chat',
      messageId: 'mx_cancel',
      value: { action: 'guide_step_cancel_await', stepId: id2, incidentId: case2 },
    })
    record(
      'turn.btn_cancel_await_responds',
      Boolean(cancelR?.card) &&
        /guide_step_done|已完成|当前步骤|Current step|排查步骤/.test(blobOf(cancelR)),
      blobOf(cancelR).slice(0, 100),
    )

    const suppR = await handleCardAction({
      openId: 'btn_matrix2',
      chatId: 'smoke_chat',
      messageId: 'mx_supp',
      value: { action: 'guide_step_supplement', stepId: id2, incidentId: case2 },
    })
    record(
      'turn.btn_supplement_responds',
      Boolean(suppR?.card) &&
        getSession('smoke_chat', 'btn_matrix2').stepAwaiting === 'supplement' &&
        /补充|補充|Add info|supplement|请补充|請補充/i.test(blobOf(suppR)),
      blobOf(suppR).slice(0, 100),
    )

    const endAskR = await handleCardAction({
      openId: 'btn_matrix2',
      chatId: 'smoke_chat',
      messageId: 'mx_end_ask',
      value: { action: 'end_investigation', incidentId: case2, stepId: id2 },
    })
    record(
      'turn.btn_end_investigation_asks_report',
      Boolean(endAskR?.card) &&
        /是否需要生成|Generate an investigation report|生成报告|生成報告/.test(
          blobOf(endAskR),
        ) &&
        blobOf(endAskR).includes('end_and_report') &&
        blobOf(endAskR).includes('end_without_report'),
      blobOf(endAskR).slice(0, 120),
    )

    const endReportR = await handleCardAction({
      openId: 'btn_matrix2',
      chatId: 'smoke_chat',
      messageId: 'mx_end_report',
      value: { action: 'end_and_report', incidentId: case2 },
    })
    record(
      'turn.btn_end_and_report_responds',
      Boolean(endReportR?.card) &&
        /报告|報告|report|归档|歸檔|archive/i.test(blobOf(endReportR)),
      blobOf(endReportR).slice(0, 100),
    )

    clearSession('smoke_chat', 'btn_matrix3')
    await turn(
      'btn-matrix3-seed',
      'investigate Mark vs Index 53bps for end without report',
      'btn_matrix3',
    )
    const case3 = getSession('smoke_chat', 'btn_matrix3').lastReportId || ''
    const endNoR = await handleCardAction({
      openId: 'btn_matrix3',
      chatId: 'smoke_chat',
      messageId: 'mx_end_no',
      value: { action: 'end_without_report', incidentId: case3 },
    })
    record(
      'turn.btn_end_without_report_responds',
      Boolean(endNoR?.card) &&
        getSession('smoke_chat', 'btn_matrix3').mode === 'idle' &&
        /结束|結束|Ended|无报告|無報告|without a report|无风险/i.test(blobOf(endNoR)),
      blobOf(endNoR).slice(0, 100),
    )

    // Toast map covers every investigation action.
    const eventSrc = await import('node:fs').then((fs) =>
      fs.readFileSync(new URL('../api/lark/event.ts', import.meta.url), 'utf8'),
    )
    record(
      'turn.investigate_action_toasts_covered',
      [
        'guide_step_done',
        'guide_step_skip',
        'guide_step_escalate',
        'guide_step_supplement',
        'guide_step_cancel_await',
        'end_investigation',
        'end_and_report',
        'end_without_report',
        'start_analysis',
        'set_risk_verdict',
        'archive',
      ].every((a) => eventSrc.includes(`case '${a}'`)),
      'investigationActionToast cases',
    )
  }

  // 13) Investigate Chinese language mirror
  clearSession('smoke_chat', 'inv_zh')
  const invZh = await turn(
    'investigate-zh',
    '排查 IDX-01 被剔除，Mark 偏离 48bps，无有效源告警',
    'inv_zh',
  )
  record(
    'turn.investigate_zh_mirror',
    Boolean(invZh.reply?.card) &&
      (/排查|结论|下一步|建议|嚴重|严重/i.test(invZh.blob) || invZh.blob.includes('📋')),
    '',
  )
  record(
    'turn.investigate_exposes_skills_kb',
    /L1-|L2-|排查/i.test(invZh.blob) &&
      !/参考（文末）|參考（文末）|References \(end\)/i.test(invZh.blob) &&
      // Investigate body must not list 知识库 / 证据分级 / 指引
      !/• \*\*知识库|• \*\*知識庫|• \*\*Knowledge|证据分级|證據分級|Evidence grades|• \*\*指引|• \*\*Guidance/i.test(
        invZh.blob,
      ) &&
      !(invZh.blob.includes('知识库／Skills 检索结果') || invZh.blob.includes('Knowledge / Skills retrieval')),
    invZh.blob.slice(0, 160),
  )
  record(
    'turn.investigate_body_causes_path',
    /可能原因|Possible causes/i.test(invZh.blob) &&
      /排查路径与决策|排查路徑與決策|Path & decisions|完整排查链路|完整排查鏈路|Full investigation path/i.test(
        invZh.blob,
      ) &&
      /决策（随本链路|決策（隨本鏈路|Decisions \(with this path\)|本链路决策|本鏈路決策|Path decisions/i.test(
        invZh.blob,
      ) &&
      !/命中场景|matched \*\*L1-|决策分支（Skill\.action|Decision branches \(Skill\.action/i.test(
        invZh.blob,
      ) &&
      (/假设|待核实|观察：|Observation:|流动性|價差|价差|偏离|Funding|行情源|To verify/i.test(
        invZh.blob,
      ) ||
        /• .+/.test(invZh.blob)),
    invZh.blob.match(/可能原因[\s\S]{0,220}/)?.[0] || invZh.blob.slice(0, 160),
  )
  record(
    'turn.investigate_body_no_kb_grades_guide',
    !/证据分级|證據分級|Evidence grades|• \*\*指引|• \*\*Guidance|知识库仅作参考|Knowledge for reference/i.test(
      invZh.blob,
    ),
    'no kb / evidence-grades / guidance lines in body',
  )
  record(
    'turn.investigate_skills_path_no_free_reason',
    invZh.blob.includes('Skills 路径协助') ||
      invZh.blob.includes('Skills-guided path') ||
      invZh.blob.includes('未启用自由推理'),
    invZh.blob.match(/📌[\s\S]{0,80}/)?.[0] || invZh.blob.slice(0, 120),
  )

  // Mid-case question unlocks reasoning mode (not treated as evidence).
  const invQ = await turn('inv-question-mode', '为什么要看后管指数价格管理？我看不太懂', 'inv_zh')
  record(
    'turn.investigate_question_unlocks_reason',
    Boolean(invQ.reply?.card) &&
      (/排查解答|Investigation answer|解答|解题|question mode|Skill\.check|Skill\.action/i.test(
        invQ.blob,
      ) ||
        invQ.blob.includes('💬')),
    invQ.blob.slice(0, 200),
  )
  record(
    'scope.investigation_question_detect',
    looksLikeInvestigationQuestion('为什么要看后管？') &&
      looksLikeInvestigationQuestion('看不懂这一步') &&
      !looksLikeInvestigationQuestion('告警：IDX-01 被剔除，Mark 偏离 48bps'),
    '',
  )

  // Knowledge / skill Q&A (general_risk) must surface retrieval even without LLM
  clearSession('smoke_chat', 'kb_user')
  const kbQ = await turn(
    'kb-qa',
    '请说明 V Exchange 永续里 Index Premium Funding Mark 怎么算，知识库怎么说？',
    'kb_user',
  )
  record(
    'turn.kb_qa_uses_knowledge',
    /ve-doc-pricing|Index|Premium|Funding|Mark|知识库|📖|🧩/i.test(kbQ.blob),
    kbQ.blob.slice(0, 160),
  )
  record(
    'turn.kb_qa_uses_skills',
    /L1-|L2-|PRICE-|MARK-|FUND-|Skills|🧩|知识/i.test(kbQ.blob),
    '',
  )

  clearSession('smoke_chat', 'sop_user')
  const sopQ = await turn(
    'sop-qa',
    '接仓失败 Funding 异常应该用哪条 SOP skill？',
    'sop_user',
  )
  record(
    'turn.sop_qa_hits_ve_skill',
    /L1-1[6-7]|L1-20|L1-24|FUND-|接仓|🧩|Skills/i.test(sopQ.blob),
    sopQ.blob.slice(0, 160),
  )

  // formatRagAnswer unit-level
  const sample = retrieveRag('无有效源告警 Mark 偏离')
  const formatted = formatRagAnswer({
    lang: 'zh-Hans',
    question: '无有效源告警 Mark 偏离',
    hits: sample.hits,
    kb: sample.kb,
    severity: sample.severity,
  })
  record(
    'format.rag_answer_has_sections',
    formatted.includes('🧩') && formatted.includes('📚') && sample.hits.length > 0,
    `hits=${sample.hits.length} kb=${sample.kb.length}`,
  )
  record(
    'format.rag_answer_keeps_bold',
    formatted.includes('**') && formatted.includes('🧩'),
    formatted.slice(0, 120),
  )

  const { toPlainText, plainCard } = await import('../api/lark/_lib/plain')
  record(
    'plain.strip_markdown_text_only',
    toPlainText('🔎 **Judgement**\n• **Cause:** x `y`\n[Open](https://example.com)') ===
      '🔎 Judgement\n• Cause: x y\nOpen (https://example.com)',
    toPlainText('🔎 **Judgement**\n• **Cause:** x `y`\n[Open](https://example.com)').slice(0, 120),
  )
  const cardSample = plainCard({
    elements: [{ tag: 'div', text: { tag: 'lark_md', content: '• **Severity:** **P1**' } }],
  }) as { elements: { text: { content: string; tag: string } }[] }
  record(
    'plain.card_keeps_lark_md_bold',
    cardSample.elements[0].text.content.includes('**Severity:**') &&
      cardSample.elements[0].text.tag === 'lark_md',
    JSON.stringify(cardSample.elements[0].text),
  )

  const failed = results.filter((r) => !r.ok)
  console.log('\n=== SUMMARY ===')
  console.log(`total=${results.length} pass=${results.length - failed.length} fail=${failed.length}`)
  if (failed.length) {
    console.log('FAILED:')
    for (const f of failed) console.log(` - ${f.name}: ${f.detail}`)
    throw new Error(`${failed.length} smoke checks failed`)
  }
  console.log('\nSMOKE_OK')
}

main().catch((e) => {
  console.error(e)
  process.exit(1)
})
