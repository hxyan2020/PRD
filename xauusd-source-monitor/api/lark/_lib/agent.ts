import {
  downloadMessageImage,
  fetchUserDisplayName,
  isLarkAdminUser,
  resolveAdminOpenId,
} from './client.js'
import {
  alertGatherCard,
  alertOptimizeCard,
  clearReviewConfirmCard,
  greetingCard,
  helpCard,
  incidentDetailCard,
  investigationEndAskReportCard,
  investigationEscalateBriefingCard,
  investigationEscalatedWaitingCard,
  investigationEvidencePromptCard,
  investigationGuideCompleteCard,
  investigationPathOverviewCard,
  investigationReportDraftCard,
  investigationRequiredSkipPromptCard,
  investigationStepGuideCard,
  investigationSupplementAckCard,
  investigationSupplementDoneCard,
  investigationSupplementPromptCard,
  knowledgeCatalogCard,
  nodeDetailCard,
  reviewCard,
  riskVerdictPromptCard,
  simpleCard,
  skillsCatalogCard,
} from './cards.js'
import {
  clearEscalationPending,
  clearEscalationsForCase,
  clearEscalationsForOperator,
  ESCALATE_TARGET_NAME,
  escalateRolesForStep,
  findEscalationForOperatorCase,
  getEscalationPending,
  patchEscalationPending,
  rememberEscalationPending,
  resolveEscalateOpenIds,
  type EscalationPending,
} from './escalate.js'
import {
  isUnattendedAlertCard,
  looksLikeGroupAutoAlert,
  looksLikeOurOutboundCard,
  alertReportTitle,
  reportDisplayTitle,
  sessionOpenIdFor,
} from './parse.js'
import {
  normalizeRiskVerdict,
  riskVerdictEmoji,
  riskVerdictLabel,
  hasOperatorStepEvidence,
  suggestRiskVerdict,
  scrubReportMarkdown,
  syncReportBodyWithVerdict,
} from './riskVerdict.js'
import { chatComplete, consumeRealLlmTurnFlag, describeImage } from './llm.js'
import {
  extractWikiQuery,
  fetchChatHistory,
  listWikiSpaces,
  readDocxRaw,
  readLarkDocByToken,
  searchLarkWiki,
  wikiAccessSetupHint,
} from './larkDocs.js'
import {
  buildMarketCard,
  fetchMarketSnapshot,
  formatMarketAnswer,
  hourlyMarketTitle,
  rememberChatMarketLang,
  resolveMarketLang,
} from './market.js'
import { fetchQuoteOpsRag } from './quoteOps.js'
import {
  buildWeeklyReport,
  shanghaiWeekKey,
  weeklyOptAcceptAckCard,
  weeklyOptAcceptLogCard,
  weeklyReportCard,
} from './weeklyReport.js'
import {
  acceptWeeklyOptsBatch,
  acceptedRecIdsForWeek,
  clearWeeklyOptSelection,
  getWeeklyOptSelection,
  listAcceptedWeeklyOpts,
  loadWeeklyOptCardSnapshot,
  rememberWeeklyOptCard,
  toggleWeeklyOptSelection,
} from './weeklyOptAccept.js'
import {
  evidenceCoversStep,
  planInvestigationPath,
  formatRagAnswer,
  loadKnowledge,
  loadSkills,
  looksLikeNodeIdReply,
  preferredActions,
  resolveNodeById,
  retrieveRag,
  splitSkillSteps,
  tokenize,
} from './skills.js'
import { detectSafetyViolation, safetyReply } from './safety.js'
import {
  accessUnavailableReply,
  botCapabilitiesReply,
  botMetaReply,
  botRuntimeMetaReply,
  casualChatReply,
  chatbotFallbackReply,
  adminOnlyDeniedReply,
  clearReviewDeniedReply,
  isStubMenuReply,
  classifyIntent,
  commandConfirmPrompt,
  detectLang,
  greetingReply,
  helpReply,
  isCasualBanter,
  isCasualChat,
  isClearReviewConfirmCommand,
  isLarkWikiQuestion,
  isExplicitCommand,
  isGatherInstructionOnly,
  looksLikeCommandCancel,
  looksLikeCommandConfirm,
  looksLikeIncidentEvidence,
  looksLikeInvestigationQuestion,
  looksLikeNowTimeQuestion,
  looksLikePureChat,
  looksLikeReportEditInstruction,
  looksLikeTimezoneQuestion,
  needsInaccessibleAccess,
  nowTimeReply,
  timezoneReply,
  COMMAND_AMBIGUOUS_COMPLETE,
  SOFT_ACK_RE,
  isBareBotMention,
  isInvReportCommand,
  isStepDoneCommand,
  looksLikeClearMarketAsk,
  looksLikeSemanticQuestion,
  pendingCommandLabel,
  resolveTurnDisposition,
  sharedDocReadReply,
  splitGatherAlerts,
  splitOwnTextAndRepliedAlert,
  stripInvestigateCommandPrefix,
} from './scope.js'
import { isZh, looksLikeShareOrFileMeta, stickSessionLangOnEvidence } from './lang.js'
import {
  attachmentLooksRiskRelated,
  extractDocUrlOrToken,
  formatAttachmentUnderstanding,
  harvestAttachmentText,
  isAttachmentMessage,
} from './attachment.js'
import {
  formatWebSearchAnswer,
  searchWeb,
  shouldAutoWebSearch,
  webSearchContext,
} from './webSearch.js'
import { logInbound } from './inboundLog.js'
import {
  clearAllIncidentsDurable,
  clearSessionDurable,
  overwriteSessionFlow,
  ensureSessionInteractions,
  findRecentGatherSession,
  findRecentInvestigateSession,
  getIncidentDurable,
  getSessionDurable,
  listIncidentsDurable,
  newIncidentId,
  saveSessionDurable,
  upsertIncidentDurable,
} from './store.js'
import type {
  BotReply,
  GuideStep,
  IncomingMessage,
  IncidentRecord,
  InvestigationInteraction,
  InvestigationState,
  Lang,
  PendingCommandIntent,
} from './types.js'

function titleFromFacts(facts: string[], lang: Lang, at = Date.now()): string {
  // Alert name + date — never “排查 @_user_” / raw chat-history blobs.
  return alertReportTitle(facts, { lang, fallbackMs: at })
}

/** Haixiang-only: prompt or execute wipe of all 复盘 historic cases. */
async function handleClearReviewCommand(args: {
  openId: string
  chatId: string
  lang: Lang
  /** true when user already confirmed (text or button). */
  confirmed: boolean
}): Promise<BotReply> {
  const gate = await isLarkAdminUser(args.openId, { preferChatId: args.chatId })
  if (!gate.ok) {
    const title =
      args.lang === 'zh-Hans'
        ? '清空复盘 · 权限不足'
        : args.lang === 'zh-Hant'
          ? '清空複盤 · 權限不足'
          : 'Clear review · denied'
    return { card: simpleCard(title, clearReviewDeniedReply(args.lang), 'orange') }
  }
  if (!args.confirmed) {
    const all = await listIncidentsDurable({ status: 'all', limit: 500 })
    return { card: clearReviewConfirmCard({ lang: args.lang, count: all.length }) }
  }
  const { cleared } = await clearAllIncidentsDurable()
  const title =
    args.lang === 'zh-Hans'
      ? '复盘已清空'
      : args.lang === 'zh-Hant'
        ? '複盤已清空'
        : 'Review cleared'
  const body =
    args.lang === 'zh-Hans'
      ? [
          '✅ **已清空复盘历史案件**（仅 Haixiang 可执行）',
          '',
          `• 删除条数：**${cleared}**`,
          '• 发送 **复盘** 可查看空列表。',
        ].join('\n')
      : args.lang === 'zh-Hant'
        ? [
            '✅ **已清空複盤歷史案件**（僅 Haixiang 可執行）',
            '',
            `• 刪除條數：**${cleared}**`,
            '• 發送 **複盤** 可查看空列表。',
          ].join('\n')
        : [
            '✅ **Review history cleared** (Haixiang only)',
            '',
            `• Removed: **${cleared}**`,
            '• Say **review** to open the empty list.',
          ].join('\n')
  return {
    card: reviewCard({
      lang: args.lang,
      incidents: [],
      doneBanner: body,
    }),
  }
}

/** User-pasted / OCR / forwarded alert bodies — exclude chat-history noise. */
function evidenceFacts(facts: string[]): string[] {
  return facts
    .map((f) => f.trim())
    .filter((f) => f && !f.startsWith('[chat-history]'))
}

/** Always show skill as `L1-xx · name` (never ids-only). */
function formatSkillHitLine(hits: { id: string; name: string }[], max = 3): string {
  return hits
    .slice(0, max)
    .map((h) => `**${h.id} · ${h.name}**`)
    .join('；')
}

/** Quote every user alert / screenshot / forward on the overview (no hard cap). */
function formatEvidenceBlock(lang: Lang, facts: string[]): string {
  const items = evidenceFacts(facts)
  if (!items.length) return ''
  const hans = lang === 'zh-Hans'
  const hant = lang === 'zh-Hant'
  const head = hans
    ? '📥 **用户告警／截图／转发**'
    : hant
      ? '📥 **使用者告警／截圖／轉發**'
      : '📥 **User alert / screenshot / forward**'
  // Keep Feishu overview readable: shorten each row as the batch grows, never drop rows.
  const n = items.length
  const rowMax = n <= 3 ? 420 : n <= 6 ? 220 : n <= 12 ? 140 : n <= 24 ? 96 : 72
  const lines = items.map((raw, i) => {
    const one = raw
      .replace(/\[(forwarded_card|merge_forward|replied_alert)\]\s*/gi, '')
      .replace(/\s+/g, ' ')
      .trim()
      .slice(0, rowMax)
    const more = raw.replace(/\s+/g, ' ').trim().length > rowMax ? '…' : ''
    return `${i + 1}. ${one || (hans ? '（附件已摄入，正文较短）' : hant ? '（附件已攝入，正文較短）' : '(attachment ingested)')}${more}`
  })
  return [head, '', ...lines].join('\n')
}

function buildSummary(args: {
  lang: Lang
  severity: string
  hits: { id: string; name: string; score?: number }[]
  kb: { title: string }[]
  facts: string[]
  adapted: boolean
  newlyCovered?: string[]
  reordered?: boolean
}): string {
  const hans = args.lang === 'zh-Hans'
  const hant = args.lang === 'zh-Hant'
  const byAlertName = args.hits.length > 0 && (args.hits[0]?.score ?? 0) >= 100
  const hitLine = args.hits.length
    ? formatSkillHitLine(args.hits, byAlertName ? 2 : 4)
    : hans
      ? '无自信匹配'
      : hant
        ? '無自信匹配'
        : 'no confident match'
  const skillLabel = byAlertName
    ? hans
      ? '命中 Skill'
      : hant
        ? '命中 Skill'
        : 'Matched Skill'
    : hans
      ? '候选 Skill'
      : hant
        ? '候選 Skill'
        : 'Candidate Skills'
  const coveredBits = (args.newlyCovered || [])
    .slice(0, 3)
    .map((s) => s.replace(/^(\[[^\]]+\]|【[^】]+】)\s*/, '').slice(0, 36))
  const coveredLine = coveredBits.length
    ? hans
      ? `• **本轮已覆盖：** ${coveredBits.join('；')}`
      : hant
        ? `• **本輪已覆蓋：** ${coveredBits.join('；')}`
        : `• **Covered this turn:** ${coveredBits.join('; ')}`
    : ''
  const evidence = formatEvidenceBlock(args.lang, args.facts)
  const evidenceCount = evidenceFacts(args.facts).length
  // Evidence body + skill name are required on 排查/investigate overview.
  if (hans) {
    return [
      '📋 **摘要**',
      '',
      `• **已摄入事实／证据：** **${evidenceCount}**`,
      `• **${skillLabel}：** ${hitLine}`,
      coveredLine,
      evidence ? `\n${evidence}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  }
  if (hant) {
    return [
      '📋 **摘要**',
      '',
      `• **已攝入事實／證據：** **${evidenceCount}**`,
      `• **${skillLabel}：** ${hitLine}`,
      coveredLine,
      evidence ? `\n${evidence}` : '',
    ]
      .filter(Boolean)
      .join('\n')
  }
  return [
    '📋 **Summary**',
    '',
    `• **Facts ingested:** **${evidenceCount}**`,
    `• **${skillLabel}:** ${hitLine}`,
    coveredLine,
    evidence ? `\n${evidence}` : '',
  ]
    .filter(Boolean)
    .join('\n')
}

/** Alert-specific cause hypotheses (not a repeat of the matched Skill id/name). */
function alertCauseHypotheses(args: {
  lang: Lang
  hit: { id: string; name: string; check: string }
  facts: string[]
}): string[] {
  const hans = args.lang === 'zh-Hans'
  const hant = args.lang === 'zh-Hant'
  const en = !hans && !hant
  const blob = args.facts.join('\n')
  const name = args.hit.name
  const cue: string[] = []
  const spreadM = blob.match(/spread\s*[:=]?\s*([0-9.]+)/i)
  const thrM = blob.match(/(?:阈值|threshold)\s*[:=]?\s*([0-9.]+)/i)
  if (spreadM && thrM) {
    cue.push(
      hans
        ? `告警显示 Spread **${spreadM[1]}** 对阈值 **${thrM[1]}**`
        : hant
          ? `告警顯示 Spread **${spreadM[1]}** 對閾值 **${thrM[1]}**`
          : `Alert shows Spread **${spreadM[1]}** vs threshold **${thrM[1]}**`,
    )
  }
  const bpsM = blob.match(/(\d+(?:\.\d+)?)\s*bps/i)
  if (bpsM) {
    cue.push(hans || hant ? `偏离约 **${bpsM[1]} bps**` : `deviation ~**${bpsM[1]} bps**`)
  }

  const family = ((): string[] => {
    if (/价差|價差|spread|盘口价差|盤口價差/i.test(name) || /L1-03/i.test(args.hit.id)) {
      return hans
        ? [
            '做市／流动性不足：买卖盘变薄或单边撤单，Bid–Ask 被动拉宽',
            '短时大额吃单冲击盘口，价差尖刺后尚未恢复',
            '局部盘口异常（Index／Mark 仍正常）— 非指数源问题的可能性',
            '异常挂单／错价委托把盘口价差撑开',
          ]
        : hant
          ? [
              '做市／流動性不足：買賣盤變薄或單邊撤單，Bid–Ask 被動拉寬',
              '短時大額吃單衝擊盤口，價差尖刺後尚未恢復',
              '局部盤口異常（Index／Mark 仍正常）— 非指數源問題的可能性',
              '異常掛單／錯價委託把盤口價差撐開',
            ]
          : [
              'Thin liquidity / one-sided cancels widened Bid–Ask',
              'Short burst of aggressive fills spiked spread before recovery',
              'Local book anomaly while Index/Mark still healthy',
              'Mispriced resting orders holding the spread open',
            ]
    }
    if (/偏离|偏離|deviation|盘口偏离/i.test(name) || /L1-04/i.test(args.hit.id)) {
      return hans
        ? [
            '盘口 Mid 相对 Index 短时偏离（流动性冲击或挂单失衡）',
            '行情源／指数更新滞后，盘口先动、Index 后跟上',
            'Price Band／合理价配置异常导致可成交价被推离 Index',
          ]
        : hant
          ? [
              '盤口 Mid 相對 Index 短時偏離（流動性衝擊或掛單失衡）',
              '行情源／指數更新滯後，盤口先動、Index 後跟上',
              'Price Band／合理價配置異常導致可成交價被推離 Index',
            ]
          : [
              'Book mid briefly diverged from Index (liquidity / imbalance)',
              'Index lag: book moved first, Index caught up later',
              'Price-band / fair-price config pushing tradable prices off Index',
            ]
    }
    if (/插针|插針|spike/i.test(name) || /L1-05/i.test(args.hit.id)) {
      return hans
        ? [
            '薄盘口被大单瞬间打穿，成交价尖刺',
            '条件单／止损连锁触发放大波动',
            '错价或异常订单造成的短暂插针（需核对委托与成交）',
          ]
        : hant
          ? [
              '薄盤口被大單瞬間打穿，成交價尖刺',
              '條件單／止損連鎖觸發放大波動',
              '錯價或異常訂單造成的短暫插針（需核對委託與成交）',
            ]
          : [
              'Thin book swept by a large order → trade-price spike',
              'Stop / conditional cascade amplifying the move',
              'Mispriced order causing a brief spike (check orders & fills)',
            ]
    }
    if (/funding|资金费率|資金費率/i.test(name)) {
      return hans
        ? [
            '本所 Premium／基础费率计算异常或结算窗口错位',
            '友商 Funding 短时偏离，价差监控触发',
            '指数／持仓名义变化带动 Funding 跳变',
          ]
        : hant
          ? [
              '本所 Premium／基礎費率計算異常或結算窗口錯位',
              '友商 Funding 短時偏離，價差監控觸發',
              '指數／持倉名義變化帶動 Funding 跳變',
            ]
          : [
              'Local premium / base-rate calc or settlement-window glitch',
              'Peer Funding briefly diverged and tripped the monitor',
              'Index / OI shift driving a Funding jump',
            ]
    }
    if (/源|剔除|恢复|恢復|超时|超時|降级|降級|mark/i.test(name)) {
      return hans
        ? [
            '行情源超时／抖动，触发剔除或降级',
            '权重／最小源数配置使剩余源不足',
            '切源或线性过渡期间 Index／Mark 短时不稳定',
          ]
        : hant
          ? [
              '行情源超時／抖動，觸發剔除或降級',
              '權重／最小源數配置使剩餘源不足',
              '切源或線性過渡期間 Index／Mark 短時不穩定',
            ]
          : [
              'Source timeout / flap → exclude or degrade',
              'Weight / min-source config left too few live sources',
              'Switchover / linear transition briefly destabilized Index/Mark',
            ]
    }
    if (/强平|爆仓|接仓|ADL/i.test(name)) {
      return hans
        ? [
            '剧烈行情下保证金不足触发强平／接仓',
            '标记价格短时偏离导致误触发风险',
            '接仓账户额度／风控阈值触及',
          ]
        : hant
          ? [
              '劇烈行情下保證金不足觸發強平／接倉',
              '標記價格短時偏離導致誤觸發風險',
              '接倉帳戶額度／風控閾值觸及',
            ]
          : [
              'Margin stress under a sharp move → liq / takeover',
              'Brief mark dislocation raising false-trigger risk',
              'Takeover-account limit / risk threshold hit',
            ]
    }
    // Generic fallback from Skill.check atoms — framed as causes, not “matched skill”.
    const atoms = splitSkillSteps(args.hit.check)
      .map((s) => s.replace(/^【?可选】?\s*|^【?可選】?\s*|\(optional\)/gi, '').trim())
      .filter(Boolean)
      .slice(0, 3)
    if (atoms.length) {
      return atoms.map((a) =>
        hans
          ? `待核实：${a.slice(0, 72)}${a.length > 72 ? '…' : ''} 异常是否导致本告警`
          : hant
            ? `待核實：${a.slice(0, 72)}${a.length > 72 ? '…' : ''} 異常是否導致本告警`
            : `To verify: whether anomaly in “${a.slice(0, 72)}” drove this alert`,
      )
    }
    return en
      ? ['Insufficient fields — hypotheses pending more alert detail']
      : hans
        ? ['字段不足，待补充告警细节后再收敛假设']
        : ['欄位不足，待補充告警細節後再收斂假設']
  })()

  const out: string[] = []
  if (cue.length) {
    out.push(
      hans
        ? `观察：${cue.join('；')}`
        : hant
          ? `觀察：${cue.join('；')}`
          : `Observation: ${cue.join('; ')}`,
    )
  }
  for (const h of family.slice(0, cue.length ? 3 : 4)) out.push(h)
  return out
}

/**
 * Skills-first investigate body (no free reasoning).
 * Causes = alert hypotheses; action = 决策分支 — Skill text + adaptive NEXT/COVERED.
 */
function formatInvestigateCore(args: {
  lang: Lang
  hits: { id: string; name: string; check: string; action: string }[]
  kb: { title: string }[]
  facts?: string[]
  nextSteps?: string[]
  covered?: string[]
  newlyCovered?: string[]
}): string {
  const hans = args.lang === 'zh-Hans'
  const hant = args.lang === 'zh-Hant'
  const lines: string[] = []
  lines.push(
    hans
      ? '📌 **模式：** Skills 路径协助（未启用自由推理）'
      : hant
        ? '📌 **模式：** Skills 路徑協助（未啟用自由推理）'
        : '📌 **Mode:** Skills-guided path (no free reasoning)',
  )
  lines.push('')
  lines.push(hans ? '🔎 **可能原因**' : hant ? '🔎 **可能原因**' : '🔎 **Possible causes**')
  if (args.hits.length) {
    const hyps = alertCauseHypotheses({
      lang: args.lang,
      hit: args.hits[0]!,
      facts: args.facts || [],
    })
    for (const h of hyps) lines.push(`• ${h}`)
  } else {
    lines.push(
      hans
        ? '• 暂无高置信场景命中 — 请补充告警字段（合约／指标／阈值／时间）'
        : hant
          ? '• 暫無高置信場景命中 — 請補充告警欄位（合約／指標／閾值／時間）'
          : '• No high-confidence scenario yet — add alert fields (contract / metric / threshold / time)',
    )
  }
  if (args.newlyCovered?.length) {
    lines.push('')
    lines.push(hans ? '✅ **本轮已覆盖**' : hant ? '✅ **本輪已覆蓋**' : '✅ **Covered this turn**')
    for (const c of args.newlyCovered.slice(0, 4)) lines.push(`• ${c}`)
  }
  // Path + decisions are one block on the overview / step cards — not repeated here.
  if (args.covered?.length && !args.newlyCovered?.length) {
    lines.push('')
    lines.push(
      hans
        ? `_已覆盖 ${args.covered.length} 步_`
        : hant
          ? `_已覆蓋 ${args.covered.length} 步_`
          : `_Covered ${args.covered.length} step(s)_`,
    )
  }
  return lines.join('\n')
}

/** Deterministic answer when user asks during investigate but LLM is unavailable. */
function formatInvestigateQuestionFallback(args: {
  lang: Lang
  question: string
  hits: { id: string; name: string; check: string; action: string }[]
  nextSteps: string[]
}): string {
  const hans = args.lang === 'zh-Hans'
  const hant = args.lang === 'zh-Hant'
  const skill = args.hits[0]
  const lines: string[] = []
  lines.push(
    hans
      ? '💬 **解答（解题模式）**'
      : hant
        ? '💬 **解答（解題模式）**'
        : '💬 **Answer (question mode)**',
  )
  lines.push('')
  lines.push(
    hans
      ? `你问：_「${args.question.replace(/\s+/g, ' ').trim().slice(0, 120)}」_`
      : hant
        ? `你問：_「${args.question.replace(/\s+/g, ' ').trim().slice(0, 120)}」_`
        : `You asked: _“${args.question.replace(/\s+/g, ' ').trim().slice(0, 120)}”_`,
  )
  if (skill) {
    lines.push(
      hans || hant
        ? `• 当前按 Skill **${skill.id} · ${skill.name}** 协助；下面仍只引用该 Skill 的检查／决策原文。`
        : `• Still assisting via Skill **${skill.id} · ${skill.name}**; check/action below stay Skill-verbatim.`,
    )
    lines.push('')
    lines.push(hans || hant ? '**Skill.check**' : '**Skill.check**')
    for (const s of splitSkillSteps(skill.check).slice(0, 5)) lines.push(`• ${s}`)
    lines.push('')
    lines.push(hans || hant ? '**Skill.action**' : '**Skill.action**')
    for (const s of splitSkillSteps(skill.action).slice(0, 4)) lines.push(`• ${s}`)
  }
  if (args.nextSteps.length) {
    lines.push('')
    lines.push(hans ? '**建议仍回到的下一步**' : hant ? '**建議仍回到的下一步**' : '**Suggested next steps**')
    for (const s of args.nextSteps.slice(0, 3)) lines.push(`• ${s}`)
  }
  lines.push('')
  lines.push(
    hans
      ? '_继续贴排查结果即可回到 Skills 路径模式。_'
      : hant
        ? '_繼續貼排查結果即可回到 Skills 路徑模式。_'
        : '_Paste the next finding to return to Skills-path mode._',
  )
  return lines.join('\n')
}

async function enrichWithLlm(args: {
  lang: Lang
  question: string
  context: string
  temperature?: number
}): Promise<string | null> {
  return chatComplete({
    lang: args.lang,
    user: args.question,
    systemExtra: args.context,
    temperature: args.temperature,
  })
}

/** Keep LLM text unless it collapsed into a rigid menu / stub. */
function usableLlmReply(text: string | null | undefined): string | null {
  const t = (text || '').trim()
  if (!t || isStubMenuReply(t)) return null
  return t
}

/**
 * Prefer a real answer: first LLM pass, then one sharper retry.
 * Avoids dropping into chatbotFallbackReply on a single soft miss.
 */
async function answerWithLlmRetry(args: {
  lang: Lang
  question: string
  context: string
  temperature?: number
}): Promise<string | null> {
  const first = usableLlmReply(
    await enrichWithLlm({
      lang: args.lang,
      question: args.question,
      context: args.context,
      temperature: args.temperature,
    }),
  )
  if (first) return first
  const retryCtx = [
    args.context,
    '',
    'RETRY — previous draft was empty or a rigid menu stub.',
    'Answer the user question DIRECTLY in 1–3 short beats.',
    'FORBIDDEN: “I received your message”, three-way menus (chat / market / alert), command checklists.',
    'If unsure, give a best-effort take on their topic, then ask ONE clarifying question about that topic.',
  ].join('\n')
  return usableLlmReply(
    await enrichWithLlm({
      lang: args.lang,
      question: args.question,
      context: retryCtx,
      temperature: Math.min(0.9, (args.temperature ?? 0.6) + 0.15),
    }),
  )
}

async function handleImage(msg: IncomingMessage, lang: Lang): Promise<string> {
  if (!msg.imageKey) {
    if (lang === 'zh-Hans') return '收到图片，但缺少 image_key，还无法解读内容。请再传一次，或贴上图中文字。'
    if (lang === 'zh-Hant') return '收到圖片，但缺少 image_key，還無法解讀內容。請再傳一次，或貼上圖中文字。'
    return 'Got an image, but image_key is missing so I can’t read it yet. Please resend or paste the text.'
  }
  try {
    const buf = await downloadMessageImage(msg.messageId, msg.imageKey)
    const b64 = buf.toString('base64')
    const desc = await describeImage({ lang, imageBase64: b64 })
    if (desc) return desc
    if (lang === 'zh-Hans') {
      return '图片已收到，但视觉解读暂不可用（未配置或无法访问视觉模型）。请补一句图中主题，或贴关键文字。'
    }
    if (lang === 'zh-Hant') {
      return '圖片已收到，但視覺解讀暫不可用（未配置或無法訪問視覺模型）。請補一句圖中主題，或貼關鍵文字。'
    }
    return 'Image received, but vision is unavailable. Add one line on what it shows, or paste key text.'
  } catch (e) {
    const err = e instanceof Error ? e.message : 'unknown'
    if (lang === 'zh-Hans') return `图片已收到，但下载／访问失败（${err}）。也可改贴文字／表格，我先按文字理解。`
    if (lang === 'zh-Hant') return `圖片已收到，但下載／訪問失敗（${err}）。也可改貼文字／表格，我先按文字理解。`
    return `Image received, but download/access failed (${err}). Paste text/table and I’ll work from that.`
  }
}

/** Best-effort read of shared file / doc / card preview — understand before judging relevance. */
async function ingestShareOrFile(msg: IncomingMessage, lang: Lang): Promise<string> {
  const harvested = harvestAttachmentText(msg.rawContent || '', msg.text || '')
  const { token, url, kind } = extractDocUrlOrToken(`${harvested}\n${msg.text || ''}`)
  const lines: string[] = []
  if (harvested) {
    lines.push(
      lang === 'zh-Hans'
        ? '**附件／分享里我能直接看到的信息：**'
        : lang === 'zh-Hant'
          ? '**附件／分享裡我能直接看到的資訊：**'
          : '**What I can see from the share/file card:**',
      harvested.slice(0, 1500),
    )
  }
  if (token && (kind === 'docx' || !kind || kind === 'wiki')) {
    const doc = await readLarkDocByToken({ token, kind })
    if (doc.ok && doc.content) {
      lines.push(
        '',
        lang === 'zh-Hans'
          ? `**文档正文摘要（只读）${doc.title ? ` · ${doc.title}` : ''}：**`
          : lang === 'zh-Hant'
            ? `**文檔正文摘要（唯讀）${doc.title ? ` · ${doc.title}` : ''}：**`
            : `**Document body excerpt (read-only)${doc.title ? ` · ${doc.title}` : ''}:**`,
        doc.content.replace(/\s+/g, ' ').trim().slice(0, 1200),
      )
    } else if (url || token) {
      lines.push(
        '',
        lang === 'zh-Hans'
          ? `文档链接／token 已识别${url ? `（${url}）` : ''}，但正文读取失败或未授权${doc.error ? `：${doc.error}` : '。'}可把要点贴出来；或按知识库「添加文档应用／群成员」给本机器人开通只读。`
          : lang === 'zh-Hant'
            ? `文檔連結／token 已識別${url ? `（${url}）` : ''}，但正文讀取失敗或未授權${doc.error ? `：${doc.error}` : '。'}可把要點貼出來；或依知識庫「新增文件應用／群成員」開通唯讀。`
            : `Doc link/token spotted${url ? ` (${url})` : ''}, but body read failed or unauthorized${doc.error ? `: ${doc.error}` : '.'} Paste key points, or grant this bot Wiki/Docs read (add app / bot group as collaborator).`,
      )
    }
  }
  if (!lines.length) {
    return lang === 'zh-Hans'
      ? '收到附件／分享，但当前消息里几乎没有可解析的预览正文。请发文档链接，或把关键段落贴出来。'
      : lang === 'zh-Hant'
        ? '收到附件／分享，但當前訊息裡幾乎沒有可解析的預覽正文。請發文檔連結，或把關鍵段落貼出來。'
        : 'Got a share/file, but almost no readable preview in this message. Send the doc link or paste key paragraphs.'
  }
  // Optional LLM tighten when key available
  const draft = lines.join('\n')
  const llm = await enrichWithLlm({
    lang,
    question:
      lang === 'zh-Hans'
        ? '请先复述这份附件／分享在讲什么，再简要说明是否像风控／报价／监控相关。不要一上来就说无关。'
        : lang === 'zh-Hant'
          ? '請先複述這份附件／分享在講什麼，再簡要說明是否像風控／報價／監控相關。不要一來就說無關。'
          : 'First restate what this attachment/share is about, then note if it looks risk/pricing/monitoring related. Do not dismiss it up front.',
    context: draft,
    temperature: 0.3,
  })
  return llm ? `${llm}\n\n---\n${draft}` : draft
}

function pushInteraction(
  session: InvestigationState,
  entry: Omit<InvestigationInteraction, 'at'> & { at?: number },
) {
  ensureSessionInteractions(session)
  const text = (entry.text || '').trim()
  if (!text) return
  session.interactions.push({
    at: entry.at || Date.now(),
    role: entry.role,
    kind: entry.kind || 'other',
    text: text.slice(0, 4000),
    messageId: entry.messageId,
  })
  // Cap log size for ephemeral session store
  if (session.interactions.length > 80) {
    session.interactions = session.interactions.slice(-80)
  }
}

function classifyUserInteractionKind(text: string): string {
  const t = text.trim()
  if (isInvReportCommand(t)) return 'report_request'
  if (isStepDoneCommand(t)) return 'step_done'
  if (/^(done|reset|完成|结束排查|結束排查|重置)\b/i.test(t)) return 'command'
  if (looksLikeIncidentEvidence(t) || /\[(forwarded_card|merge_forward|replied_alert)\]/i.test(t)) {
    return 'alert'
  }
  if (looksLikeInvestigationQuestion(t)) return 'question'
  return 'note'
}

function formatInteractionLog(interactions: InvestigationInteraction[], lang: Lang): string {
  // Saved reports are logged as kind `report`; quoting them back repeats their timeline.
  const events = interactions.filter((it) => it.kind !== 'report' && it.kind !== 'report_request')
  if (!events.length) {
    return lang === 'en' ? '(no interactions recorded)' : '（尚无互动记录）'
  }
  return events
    .map((it, i) => {
      const who =
        it.role === 'user'
          ? lang === 'en'
            ? 'User'
            : '用户'
          : it.role === 'bot'
            ? lang === 'en'
              ? 'Bot'
              : '助手'
            : 'System'
      const when = new Date(it.at).toISOString().replace('T', ' ').slice(0, 19)
      return `${i + 1}. [${when}] ${who}/${it.kind}: ${it.text.replace(/\s+/g, ' ').trim().slice(0, 500)}`
    })
    .join('\n')
}

async function buildProceedInvestigationReport(args: {
  lang: Lang
  session: InvestigationState
  incident?: IncidentRecord
}): Promise<string> {
  const hans = args.lang === 'zh-Hans'
  const hant = args.lang === 'zh-Hant'
  const interactions = ensureSessionInteractions(args.session).interactions
  const facts = args.session.facts.length
    ? args.session.facts
    : args.incident?.facts || []
  const checked = args.session.checkedSteps
  const severity = args.session.lastSeverity || args.incident?.severity || '待判定'
  const skills =
    args.session.lastHits.map((h) => h.id).join(', ') ||
    (args.incident?.skills || []).join(', ') ||
    (hans || hant ? '尚未匹配' : 'none')
  const log = formatInteractionLog(interactions, args.lang)
  const factBlock = facts
    .filter((f) => !f.startsWith('[chat-history]'))
    .map((f, i) => `${i + 1}. ${f.replace(/\s+/g, ' ').trim().slice(0, 400)}`)
    .join('\n')
  const stepBlock = checked.length
    ? checked.map((s, i) => `${i + 1}. ${s}`).join('\n')
    : hans || hant
      ? '（尚未标记完成步骤）'
      : '(no steps marked done)'

  const lockedVerdict = args.incident?.riskVerdict
  const verdictLine =
    lockedVerdict != null
      ? `${riskVerdictEmoji(lockedVerdict)} ${riskVerdictLabel(lockedVerdict, args.lang)}`
      : hans || hant
        ? '⚪ 未判定（请在排查卡点「有风险／无风险」）'
        : '⚪ Unset (tap At risk / No risk on the investigation card)'
  const llm = await enrichWithLlm({
    lang: args.lang,
    question: hans
      ? '根据完整互动日志写一份「排查过程报告」。必须含：1) 时间线摘要 2) 摄入告警／证据 3) 已完成步骤 4) 当前判断与未决问题 5) 建议下一步。只依据给定日志，勿编造未出现的菜单／字段／结论。最终判定必须与 RISK_VERDICT 完全一致，禁止另写尚不明确／未判定。用简体中文，emoji 小标题；各 section 之间空一行。只输出报告正文 markdown，禁止开场白（禁止 Sure!／这是改写后的报告／根据您的要求 等）。'
      : hant
        ? '根據完整互動日誌寫一份「排查過程報告」。必須含：時間線摘要、攝入告警／證據、已完成步驟、當前判斷與未決問題、建議下一步。只依據日誌，勿編造。最終判定必須與 RISK_VERDICT 完全一致。用繁體中文；各 section 之間空一行。只輸出報告正文，禁止開場白。'
        : 'Write a proceed-based investigation report from the interaction log. Include: timeline, alerts/evidence, completed steps, current judgment & open questions, recommended next steps. Use only the log — do not invent. Final verdict MUST match RISK_VERDICT exactly. English, emoji section headers, blank line between sections. Output ONLY the report markdown — no preamble (no “Sure!” / “Here’s the revised report”).',
    context: [
      `SEVERITY=${severity}`,
      `RISK_VERDICT=${verdictLine}`,
      `SKILLS=${skills}`,
      `FACTS:\n${factBlock || '(none)'}`,
      `CHECKED_STEPS:\n${stepBlock}`,
      `INTERACTION_LOG:\n${log}`,
      'OUTPUT: report body only. No draft-tip UI copy. Blank line between sections.',
    ].join('\n\n'),
    temperature: 0.2,
  })

  if (llm) {
    return syncReportBodyWithVerdict(llm, lockedVerdict, args.lang)
  }

  // Deterministic fallback when LLM unavailable — label clearly (not an AI draft).
  const fallback = hans
    ? [
        '📋 **排查过程报告**（规则底稿 · LLM 不可用）',
        '',
        `🟠 **当前严重度：** **${severity}**`,
        `⚖️ **最终判定：** **${verdictLine}**`,
        `• **命中 Skills：** ${skills}`,
        '',
        '🕒 **互动时间线**',
        log,
        '',
        '📥 **摄入告警／证据**',
        factBlock || '（无）',
        '',
        '✅ **已完成步骤**',
        stepBlock,
        '',
        '🧭 **说明：** 完整过程已按上方日志归档；继续贴告警或发 **step done** 可刷新排查卡。归档前请完成最终判定，计入复盘与周报。',
      ].join('\n')
    : hant
      ? [
          '📋 **排查過程報告**（規則底稿 · LLM 不可用）',
          '',
          `🟠 **當前嚴重度：** **${severity}**`,
          `⚖️ **最終判定：** **${verdictLine}**`,
          `• **命中 Skills：** ${skills}`,
          '',
          '🕒 **互動時間線**',
          log,
          '',
          '📥 **攝入告警／證據**',
          factBlock || '（無）',
          '',
          '✅ **已完成步驟**',
          stepBlock,
        ].join('\n')
      : [
          '📋 **Proceed-based investigation report** (rules draft · LLM unavailable)',
          '',
          `🟠 **Severity:** **${severity}**`,
          `⚖️ **Final verdict:** **${verdictLine}**`,
          `• **Skills:** ${skills}`,
          '',
          '🕒 **Interaction timeline**',
          log,
          '',
          '📥 **Alerts / evidence**',
          factBlock || '(none)',
          '',
          '✅ **Completed steps**',
          stepBlock,
        ].join('\n')
  return syncReportBodyWithVerdict(fallback, lockedVerdict, args.lang)
}

async function replyProceedInvestigationReport(args: {
  session: InvestigationState
  lang: Lang
  chatId: string
  openId: string
  messageId: string
}): Promise<BotReply> {
  const { session, lang } = args
  const priorInteractions = ensureSessionInteractions(session).interactions.filter(
    (i) => i.kind !== 'report_request' && i.kind !== 'report',
  )
  const hasCase =
    session.mode === 'investigate' ||
    Boolean(session.lastReportId) ||
    session.facts.some((f) => !f.startsWith('[chat-history]')) ||
    priorInteractions.length > 0
  if (!hasCase) {
    const title =
      lang === 'zh-Hans' ? '排查过程报告' : lang === 'zh-Hant' ? '排查過程報告' : 'Investigation report'
    const body =
      lang === 'zh-Hans'
        ? '当前没有进行中的排查会话。请先贴告警或发 **investigate**，互动会被记录；完成几轮后再发 **生成排查报告**。'
        : lang === 'zh-Hant'
          ? '當前沒有進行中的排查會話。請先貼告警或發 **investigate**，互動會被記錄；完成幾輪後再發 **生成排查報告**。'
          : 'No active investigation case yet. Paste an alert or send **investigate** first — turns are logged; then send **generate investigation report**.'
    return { card: simpleCard(title, body, 'wathet') }
  }
  const incident = session.lastReportId ? await getIncidentDurable(session.lastReportId) : undefined
  const reportMd = await buildProceedInvestigationReport({ lang, session, incident })
  pushInteraction(session, {
    role: 'bot',
    kind: 'report',
    text: reportMd.slice(0, 2000),
    messageId: args.messageId,
  })
  if (session.lastReportId && incident) {
    incident.interactions = ensureSessionInteractions(session).interactions.slice(-80)
    incident.summary = reportMd.slice(0, 1200)
    incident.updatedAt = Date.now()
    await upsertIncidentDurable(incident)
  }
  session.mode = 'report_draft'
  session.lastReportMarkdown = reportMd
  await saveSessionDurable(args.chatId, args.openId, session)
  const title =
    lang === 'zh-Hans'
      ? '排查过程报告'
      : lang === 'zh-Hant'
        ? '排查過程報告'
        : 'Proceed-based investigation report'
  return {
    card: investigationReportDraftCard({
      lang,
      title,
      body: reportMd,
      incidentId: session.lastReportId || '',
      riskVerdict: incident?.riskVerdict,
    }),
  }
}

function reviewDoneBanner(lang: Lang): string {
  if (lang === 'zh-Hans') {
    return [
      '✅ **已归档并完成复盘**',
      '本案件已写入复盘（含最终风险判定统计）。下方是当前复盘；也可随时发 **复盘** 再看。',
    ].join('\n')
  }
  if (lang === 'zh-Hant') {
    return [
      '✅ **已歸檔並完成複盤**',
      '本案件已寫入複盤（含最終風險判定統計）。下方是當前複盤；也可隨時發 **複盤** 再看。',
    ].join('\n')
  }
  return [
    '✅ **Archived — review complete**',
    'This case is in review (incl. risk-verdict stats). Review below; send **review** anytime.',
  ].join('\n')
}

/**
 * Mid-exit / no formal archive after report → still record as investigated,
 * classified 无风险 (no_risk). Idempotent if already archived.
 */
async function closeIncidentAsInvestigatedNoRisk(args: {
  incidentId?: string
  openId?: string
  reason?: string
}): Promise<boolean> {
  const id = (args.incidentId || '').trim()
  if (!id) return false
  const inc = await getIncidentDurable(id)
  if (!inc || inc.status === 'archived') return false
  inc.status = 'archived'
  inc.riskVerdict = 'no_risk'
  inc.riskVerdictAt = Date.now()
  inc.riskVerdictBy = args.openId ? `${args.openId}:auto_exit` : 'auto_exit'
  const note = (args.reason || 'mid-exit / no archive → investigated · no_risk').slice(0, 200)
  const marker =
    inc.lang === 'zh-Hans'
      ? `\n\n_[系统] 未正式归档（${note}）→ 记为排查过 · **无风险**_`
      : inc.lang === 'zh-Hant'
        ? `\n\n_[系統] 未正式歸檔（${note}）→ 記為排查過 · **無風險**_`
        : `\n\n_[system] No formal archive (${note}) → investigated · **no risk**_`
  inc.summary = `${(inc.summary || '').trim()}${marker}`.slice(0, 1400)
  inc.updatedAt = Date.now()
  await upsertIncidentDurable(inc)
  return true
}

/** Report + Archive: keep user ruling (有风险 / 无风险). Prompt if missing. */
/**
 * Admin-only results in a shared group go to the admin's DM; the group sees only a notice,
 * so ops data (cron, token spend, approval queues) is not visible to other members.
 */
async function routeAdminOnlyReply(args: {
  card: Record<string, unknown>
  chatType: string
  openId: string
  lang: Lang
}): Promise<BotReply> {
  if (args.chatType !== 'group') return { card: args.card }
  const hans = args.lang === 'zh-Hans'
  const hant = args.lang === 'zh-Hant'
  let sent = false
  if (args.openId.startsWith('ou_')) {
    try {
      const { sendCardToOpenId } = await import('./client.js')
      await sendCardToOpenId(args.openId, args.card)
      sent = true
    } catch {
      sent = false
    }
  }
  const body = sent
    ? hans
      ? '结果已私信给管理员，不在群内展示。'
      : hant
        ? '結果已私信給管理員，不在群內展示。'
        : 'The result was sent to the admin by DM, not posted in the group.'
    : hans
      ? '管理员私信发送失败，结果未在群内展示，请稍后重试。'
      : hant
        ? '管理員私訊發送失敗，結果未在群內展示，請稍後重試。'
        : 'The DM to the admin failed; the result is not shown in the group. Try again shortly.'
  return {
    card: simpleCard(
      hans ? '管理员功能' : hant ? '管理員功能' : 'Admin-only',
      body,
      'wathet',
    ),
  }
}

async function archiveIncidentAndShowReview(args: {
  lang: Lang
  chatId: string
  openId: string
  incidentId: string
}): Promise<BotReply> {
  const inc = await getIncidentDurable(args.incidentId)
  // Formal archive after report must be classified 有风险 or 无风险 (not unclear/unset).
  if (inc && inc.riskVerdict !== 'at_risk' && inc.riskVerdict !== 'no_risk') {
    return {
      card: riskVerdictPromptCard({
        lang: args.lang,
        incidentId: args.incidentId,
        title: inc.title,
        thenArchive: true,
      }),
    }
  }
  if (inc) {
    inc.status = 'archived'
    inc.updatedAt = Date.now()
    await upsertIncidentDurable(inc)
  }
  await clearSessionDurable(args.chatId, args.openId)
  const incidents = await listIncidentsDurable({ limit: 50 })
  return {
    card: reviewCard({
      lang: args.lang,
      incidents,
      doneBanner: reviewDoneBanner(args.lang),
    }),
  }
}

async function reviseReportDraft(args: {
  session: InvestigationState
  lang: Lang
  chatId: string
  openId: string
  messageId: string
  instruction: string
}): Promise<BotReply> {
  const { session, lang } = args
  const current = (session.lastReportMarkdown || '').trim()
  if (!current) {
    return replyProceedInvestigationReport({
      session,
      lang,
      chatId: args.chatId,
      openId: args.openId,
      messageId: args.messageId,
    })
  }
  pushInteraction(session, {
    role: 'user',
    kind: 'note',
    text: args.instruction.slice(0, 800),
    messageId: args.messageId,
  })
  const incEarly = session.lastReportId ? await getIncidentDurable(session.lastReportId) : undefined
  const lockedVerdict = incEarly?.riskVerdict
  const verdictLock =
    lockedVerdict != null
      ? `${riskVerdictEmoji(lockedVerdict)} ${riskVerdictLabel(lockedVerdict, lang)}`
      : lang === 'en'
        ? 'Unset'
        : '未判定'
  const llmRevised = await enrichWithLlm({
    lang,
    question:
      lang === 'zh-Hans'
        ? '按用户修改意见改写排查报告全文。保留原有结构与事实，勿编造未出现的菜单／字段。最终判定必须与 RISK_VERDICT 完全一致（除非用户明确要求改判定）。各 section 之间空一行。只输出完整报告 markdown，禁止 Sure!／这是改写后的报告／开场白，禁止复述草稿提示文案。'
        : lang === 'zh-Hant'
          ? '按用戶修改意見改寫排查報告全文。保留結構與事實，勿編造。最終判定必須與 RISK_VERDICT 完全一致（除非用戶明確要求改判定）。各 section 之間空一行。只輸出完整報告 markdown，禁止開場白與草稿提示文案。'
          : 'Revise the full investigation report per the user instruction. Keep structure and facts; do not invent. Final verdict MUST match RISK_VERDICT unless the user explicitly changes it. Blank line between sections. Output ONLY the full report markdown — no “Sure!” / “Here’s the revised report” / draft-tip UI copy.',
    context: [
      `RISK_VERDICT=${verdictLock}`,
      `CURRENT_REPORT:\n${scrubReportMarkdown(current).slice(0, 8000)}`,
      `USER_EDIT:\n${args.instruction.slice(0, 1500)}`,
      'OUTPUT: report body only.',
    ].join('\n\n'),
    temperature: 0.2,
  })
  const revisedRaw =
    scrubReportMarkdown(llmRevised || '') ||
    `${scrubReportMarkdown(current)}\n\n---\n\n✏️ **${
      lang === 'en'
        ? 'Edit note (LLM unavailable — appended only)'
        : lang === 'zh-Hant'
          ? '修改說明（LLM 不可用 · 僅追加）'
          : '修改说明（LLM 不可用 · 仅追加）'
    }：** ${args.instruction.slice(0, 500)}`
  // If the user explicitly asked to change the verdict, update durable ruling first.
  const askedVerdict = normalizeRiskVerdict(
    args.instruction.match(
      /(有风险|有風險|无风险|無風險|尚不明确|尚不明確|at\s*risk|no\s*risk|unclear|undetermined)/i,
    )?.[1] || '',
  )
  const wantsVerdictChange =
    askedVerdict &&
    /(判定|结论|結論|改成|改为|改為|换成|換成|verdict|conclusion|change.*risk|mark.*risk)/i.test(
      args.instruction,
    )
  if (wantsVerdictChange && askedVerdict && session.lastReportId) {
    const incSet = await getIncidentDurable(session.lastReportId)
    if (incSet) {
      incSet.riskVerdict = askedVerdict
      incSet.riskVerdictAt = Date.now()
      incSet.riskVerdictBy = args.openId || 'operator'
      await upsertIncidentDurable(incSet)
    }
  }
  const inc = session.lastReportId ? await getIncidentDurable(session.lastReportId) : undefined
  const revised = syncReportBodyWithVerdict(
    revisedRaw,
    inc?.riskVerdict ?? lockedVerdict,
    lang,
  )
  session.lastReportMarkdown = revised
  session.mode = 'report_draft'
  pushInteraction(session, {
    role: 'bot',
    kind: 'report',
    text: revised.slice(0, 2000),
    messageId: args.messageId,
  })
  if (session.lastReportId && inc) {
    inc.summary = revised.slice(0, 1200)
    inc.interactions = ensureSessionInteractions(session).interactions.slice(-80)
    inc.updatedAt = Date.now()
    await upsertIncidentDurable(inc)
  }
  await saveSessionDurable(args.chatId, args.openId, session)
  const title =
    lang === 'zh-Hans'
      ? '排查过程报告（已按你的意见更新）'
      : lang === 'zh-Hant'
        ? '排查過程報告（已按你的意見更新）'
        : 'Investigation report (updated)'
  return {
    card: investigationReportDraftCard({
      lang,
      title,
      body: revised,
      incidentId: session.lastReportId || '',
      riskVerdict: inc?.riskVerdict,
    }),
  }
}

function resolveIncidentOwnerOpenId(args: {
  openId: string
  ownerOpenId?: string
  prevOpenId?: string
}): string {
  const owner = (args.ownerOpenId || '').trim()
  if (owner.startsWith('ou_')) return owner
  const cur = (args.openId || '').trim()
  if (cur.startsWith('ou_') && cur !== '__group__') return cur
  const prev = (args.prevOpenId || '').trim()
  if (prev.startsWith('ou_') && prev !== '__group__') return prev
  return cur || prev || ''
}

async function persistOpenIncident(args: {
  chatId: string
  openId: string
  /** Real investigator when openId is the shared `__group__` session key. */
  ownerOpenId?: string
  lang: Lang
  facts: string[]
  severity: string
  hits: { id: string; name: string }[]
  kb: { title: string }[]
  summary: string
  recommendations: string[]
  interactions?: InvestigationInteraction[]
  existingId?: string
}): IncidentRecord {
  const id = args.existingId || newIncidentId()
  const prev = args.existingId ? await getIncidentDurable(args.existingId) : undefined
  const createdAt = prev?.createdAt || Date.now()
  const nextTitle = titleFromFacts(args.facts, args.lang, createdAt)
  // Keep a stable alert name once set; always pin 排查日期 = investigation createdAt.
  const title = reportDisplayTitle({
    title:
      /未命名告警|Untitled alert/i.test(nextTitle) && prev?.title ? prev.title : nextTitle,
    facts: args.facts,
    createdAt,
    lang: args.lang,
  })
  const ownerOpenId = resolveIncidentOwnerOpenId({
    openId: args.openId,
    ownerOpenId: args.ownerOpenId,
    prevOpenId: prev?.openId,
  })
  const rec: IncidentRecord = {
    id,
    chatId: args.chatId,
    openId: ownerOpenId,
    title,
    facts: args.facts,
    severity: args.severity,
    skills: args.hits.map((h) => `${h.id} · ${h.name}`),
    knowledge: args.kb.map((k) => k.title),
    summary: args.summary,
    recommendations: args.recommendations,
    interactions: args.interactions?.length
      ? args.interactions.slice(-80)
      : prev?.interactions,
    riskVerdict: prev?.riskVerdict,
    riskVerdictAt: prev?.riskVerdictAt,
    riskVerdictBy: prev?.riskVerdictBy,
    status: prev?.status === 'archived' ? 'archived' : 'open',
    createdAt,
    updatedAt: Date.now(),
    lang: args.lang,
  }
  await upsertIncidentDurable(rec)
  return rec
}

async function handleWikiAsk(lang: Lang, text: string, openId: string): Promise<BotReply> {
  const extracted = extractWikiQuery(text)
  const bareDocsCmd = /^(文档|文檔|wiki|飞书文档|飛書文檔|百科)$/i.test(text.trim())
  const query = (extracted || (bareDocsCmd ? '' : text.trim())).slice(0, 120)
  const title =
    lang === 'zh-Hans' ? '飞书 Wiki / 文档' : lang === 'zh-Hant' ? '飛書 Wiki / 文檔' : 'Lark Wiki / Docs'

  // Bare「文档」— show accessible spaces + how to search / paste links (no fake hits).
  if (!query) {
    const listed = await listWikiSpaces(20)
    logInbound({
      at: new Date().toISOString(),
      kind: 'wiki_list',
      openId,
      result: listed.ok ? `spaces:${listed.spaces.length}` : `fail:${listed.error || 'unknown'}`,
    })
    const setup = wikiAccessSetupHint(lang)
    if (!listed.ok || !listed.spaces.length) {
      return {
        card: simpleCard(
          title,
          accessUnavailableReply(
            lang,
            lang === 'zh-Hans'
              ? `当前机器人还看不到任何知识空间（${listed.error || 'spaces empty'}）。\n\n${setup}`
              : lang === 'zh-Hant'
                ? `目前機器人還看不到任何知識空間（${listed.error || 'spaces empty'}）。\n\n${setup}`
                : `This bot cannot see any Wiki spaces yet (${listed.error || 'spaces empty'}).\n\n${setup}`,
          ),
          'orange',
        ),
      }
    }
    const lines =
      lang === 'zh-Hans'
        ? [
            '📚 **已授权知识空间（只读）**',
            '',
            ...listed.spaces.slice(0, 12).map((s) => `• **${s.name}** · \`${s.spaceId}\``),
            '',
            '发送关键词继续检索，例如：`文档 Mark Price`；或直接贴文档链接。',
          ]
        : lang === 'zh-Hant'
          ? [
              '📚 **已授權知識空間（唯讀）**',
              '',
              ...listed.spaces.slice(0, 12).map((s) => `• **${s.name}** · \`${s.spaceId}\``),
              '',
              '傳送關鍵詞繼續檢索，例如：`文檔 Mark Price`；或直接貼文件連結。',
            ]
          : [
              '📚 **Authorized Wiki spaces (read-only)**',
              '',
              ...listed.spaces.slice(0, 12).map((s) => `• **${s.name}** · \`${s.spaceId}\``),
              '',
              'Send a keyword next (e.g. `wiki Mark Price`), or paste a doc link.',
            ]
    return { card: simpleCard(title, lines.join('\n'), 'blue') }
  }

  const searched = await searchLarkWiki(query, 5)
  logInbound({
    at: new Date().toISOString(),
    kind: 'wiki_search',
    openId,
    textPreview: query.slice(0, 80),
    result: searched.ok ? `hits:${searched.hits.length}` : `fail:${searched.error || 'unknown'}`,
  })

  if (!searched.ok) {
    const setup = wikiAccessSetupHint(lang)
    return {
      card: simpleCard(
        title,
        accessUnavailableReply(
          lang,
          lang === 'zh-Hans'
            ? `飞书 Wiki／文档读取未授权或不可用（${searched.error || 'scope/凭证'}）。\n\n${setup}`
            : lang === 'zh-Hant'
              ? `飛書 Wiki／文檔讀取未授權或不可用（${searched.error || 'scope/憑證'}）。\n\n${setup}`
              : `Lark Wiki/Docs read is unauthorized or unavailable (${searched.error || 'scope/credentials'}).\n\n${setup}`,
        ),
        'orange',
      ),
    }
  }

  if (!searched.hits.length) {
    const setup =
      searched.hint === 'wiki_membership' || !(searched.spaceIds || []).length
        ? `\n\n${wikiAccessSetupHint(lang)}`
        : ''
    const empty =
      lang === 'zh-Hans'
        ? [
            '📚 **Wiki 检索**',
            '',
            `• **查询：** ${query}`,
            '• **结果：** 未找到授权范围内的页面',
            '• **提示：** 换关键词再试，或直接贴文档链接',
            setup,
          ]
            .filter(Boolean)
            .join('\n')
        : lang === 'zh-Hant'
          ? [
              '📚 **Wiki 檢索**',
              '',
              `• **查詢：** ${query}`,
              '• **結果：** 未找到授權範圍內的頁面',
              '• **提示：** 換關鍵詞再試，或直接貼文件連結',
              setup,
            ]
              .filter(Boolean)
              .join('\n')
          : [
              '📚 **Wiki search**',
              '',
              `• **Query:** ${query}`,
              '• **Result:** no pages in the authorized scope',
              '• **Tip:** try other keywords, or paste a doc link',
              setup,
            ]
              .filter(Boolean)
              .join('\n')
    return { card: simpleCard(title, empty, 'blue') }
  }

  const lines: string[] = []
  if (lang === 'zh-Hans') {
    lines.push('📚 **授权 Wiki／文档（只读）**', '', `• **查询：** ${query}`, '')
  } else if (lang === 'zh-Hant') {
    lines.push('📚 **授權 Wiki／文檔（唯讀）**', '', `• **查詢：** ${query}`, '')
  } else {
    lines.push('📚 **Authorized Wiki/Docs (read-only)**', '', `• **Query:** ${query}`, '')
  }

  for (const hit of searched.hits.slice(0, 5)) {
    lines.push(`• **${hit.title}**`)
    if (hit.snippet) lines.push(`  ${hit.snippet.replace(/\s+/g, ' ').slice(0, 180)}`)
    if (hit.url) lines.push(`  ${hit.url}`)
  }

  // Best-effort: expand first docx body (still read-only)
  const first = searched.hits[0]
  if (first?.objToken) {
    const raw = await readDocxRaw(first.objToken)
    logInbound({
      at: new Date().toISOString(),
      kind: 'wiki_docx',
      openId,
      textPreview: first.objToken.slice(0, 40),
      result: raw.ok ? `chars:${raw.content.length}` : `fail:${raw.error || 'unknown'}`,
    })
    if (raw.ok && raw.content) {
      const excerpt = raw.content.replace(/\s+/g, ' ').trim().slice(0, 900)
      if (lang === 'zh-Hans') lines.push('', '---', '', `📄 **摘录（${first.title}）**`, '', excerpt)
      else if (lang === 'zh-Hant') lines.push('', '---', '', `📄 **摘錄（${first.title}）**`, '', excerpt)
      else lines.push('', '---', '', `📄 **Excerpt (${first.title})**`, '', excerpt)
    }
  }

  lines.push(
    '',
    lang === 'zh-Hans'
      ? '_未授权的 Wiki／群组不会被访问；凭证与操作可审计。_'
      : lang === 'zh-Hant'
        ? '_未授權的 Wiki／群組不會被訪問；憑證與操作可審計。_'
        : '_Unauthorized Wiki/chats are not accessed; credentials and actions are auditable._',
  )
  return { card: simpleCard(title, lines.join('\n'), 'blue') }
}

function mergeGuideSteps(
  planned: ReturnType<typeof planInvestigationPath>['fullSteps'],
  previous?: GuideStep[],
  opts?: { freezePath?: boolean },
): GuideStep[] {
  // Mid-case: keep the case-open step list length/order. Re-planning from a
  // growing RAG hit set (extra L1/L2 atoms) used to inflate 排查步骤 N/M
  // (e.g. 4 → 8 → 15) while the operator was still on the same case.
  if (opts?.freezePath && previous?.length) {
    const byId = new Map(planned.map((p) => [p.id, p]))
    const bySkillLabel = new Map(planned.map((p) => [`${p.skillId}\0${p.label}`, p]))
    const byLabel = new Map(planned.map((p) => [p.label.toLowerCase(), p]))
    return previous.map((prev) => {
      const p =
        byId.get(prev.id) ||
        bySkillLabel.get(`${prev.skillId}\0${prev.label}`) ||
        byLabel.get(prev.label.toLowerCase())
      let status: GuideStep['status'] = prev.status
      if (p?.covered && status === 'pending') status = 'done'
      return { ...prev, status }
    })
  }
  const prevById = new Map((previous || []).map((s) => [s.id, s]))
  return planned.map((p) => {
    const prev = prevById.get(p.id)
    let status: GuideStep['status'] = prev?.status || 'pending'
    if (p.covered && status === 'pending') status = 'done'
    return {
      id: p.id,
      skillId: p.skillId,
      label: p.label,
      raw: p.raw,
      required: p.required,
      status,
    }
  })
}

function firstPendingGuideIndex(steps: GuideStep[], preferIds?: string[]): number {
  if (preferIds?.length) {
    for (const id of preferIds) {
      const i = steps.findIndex((s) => s.id === id && s.status === 'pending')
      if (i >= 0) return i
    }
  }
  const i = steps.findIndex((s) => s.status === 'pending')
  return i
}

/**
 * Resolve which guide step a card button refers to.
 * Never treat pathStepIndex=-1 (no pending) as a valid fallback via `??` —
 * that used to make Skip/Done return「无当前步骤」while pathSteps still existed.
 */
export function resolveGuideStepIndex(
  session: InvestigationState,
  stepId: string,
): number {
  const steps = session.pathSteps || []
  if (!steps.length) return -1
  const id = (stepId || '').trim()
  if (id) {
    const byId = steps.findIndex((s) => s.id === id)
    if (byId >= 0) return byId
  }
  const cur = session.pathStepIndex
  if (typeof cur === 'number' && cur >= 0 && cur < steps.length) return cur
  const pending = firstPendingGuideIndex(steps)
  if (pending >= 0) return pending
  // Stale card after path finished — last step is the least-bad target.
  return steps.length - 1
}

/** Why a step card option is locked (already chosen / awaiting follow-up). */
export type GuideStepOptionLock =
  | { locked: true; reason: 'resolved' | 'awaiting' }
  | { locked: false }

/**
 * After the operator picks Done / Skip / 补充 / 升级 on a step, further option
 * taps on that same step (including the stale card still in chat) are forbidden.
 * `guide_step_cancel_await` is the unlock while awaiting.
 */
export function guideStepOptionLock(
  session: InvestigationState,
  stepId: string,
  action = '',
): GuideStepOptionLock {
  const steps = session.pathSteps || []
  const id = (stepId || '').trim()
  const byId = id ? steps.find((s) => s.id === id) : undefined
  if (byId && (byId.status === 'done' || byId.status === 'skipped')) {
    return { locked: true, reason: 'resolved' }
  }
  const idx = resolveGuideStepIndex(session, id)
  const step = idx >= 0 ? steps[idx] : undefined
  if (step && (step.status === 'done' || step.status === 'skipped')) {
    return { locked: true, reason: 'resolved' }
  }
  const awaiting = session.stepAwaiting || 'none'
  // 补充信息 while a supplement round is already open on this step re-shows the prompt.
  if (action === 'guide_step_supplement' && awaiting === 'supplement') {
    return { locked: false }
  }
  if (awaiting !== 'none') {
    const awaitId =
      session.escalation?.stepId ||
      (typeof session.pathStepIndex === 'number'
        ? steps[session.pathStepIndex]?.id
        : undefined)
    const targetId = id || step?.id || ''
    if (awaitId && targetId && awaitId === targetId) {
      return { locked: true, reason: 'awaiting' }
    }
  }
  return { locked: false }
}

function forbiddenGuideStepOptionReply(
  lang: Lang,
  lock: Extract<GuideStepOptionLock, { locked: true }>,
): BotReply {
  const title =
    lang === 'zh-Hans'
      ? '本步已选过操作'
      : lang === 'zh-Hant'
        ? '本步已選過操作'
        : 'Step option already used'
  const body =
    lock.reason === 'awaiting'
      ? lang === 'zh-Hans'
        ? '本步已选择操作，正在等待你的回复。请按当前提示继续，或点 **返回步骤选项** 后再选；请勿在旧卡片上改点其他按钮。'
        : lang === 'zh-Hant'
          ? '本步已選擇操作，正在等待你的回覆。請按當前提示繼續，或點 **返回步驟選項** 後再選；請勿在舊卡片上改點其他按鈕。'
          : 'This step already has an option in progress. Follow the current prompt, or tap **Back to step options** — don’t pick another button on the old card.'
      : lang === 'zh-Hans'
        ? '本步已处理完毕。请使用最新的排查步骤卡片继续，勿再点旧卡片上的按钮。'
        : lang === 'zh-Hant'
          ? '本步已處理完畢。請使用最新的排查步驟卡片繼續，勿再點舊卡片上的按鈕。'
          : 'This step is already finished. Use the latest step card — don’t tap buttons on the old one.'
  return { card: simpleCard(title, body, 'orange') }
}

/** Fast pre-check for card.action toast (Feishu 3s) before waitUntil work. */
export type EndAskOptionLock =
  | { locked: false }
  | { locked: true; reason: 'resolved'; choice: 'end_and_report' | 'end_without_report' }

/** After one choice on the「结束排查」ask card, other / repeat taps are forbidden. */
export function endAskOptionLock(
  session: InvestigationState,
): EndAskOptionLock {
  const choice = session.endAskChoice
  if (choice === 'end_and_report' || choice === 'end_without_report') {
    return { locked: true, reason: 'resolved', choice }
  }
  return { locked: false }
}

function forbiddenEndAskOptionReply(
  lang: Lang,
  lock: Extract<EndAskOptionLock, { locked: true }>,
): BotReply {
  const title =
    lang === 'zh-Hans'
      ? '结束选项已选过'
      : lang === 'zh-Hant'
        ? '結束選項已選過'
        : 'End option already used'
  const picked =
    lock.choice === 'end_and_report'
      ? lang === 'zh-Hans'
        ? '生成报告'
        : lang === 'zh-Hant'
          ? '生成報告'
          : 'Generate report'
      : lang === 'zh-Hans'
        ? '不生成报告'
        : lang === 'zh-Hant'
          ? '不生成報告'
          : 'No report'
  const body =
    lang === 'zh-Hans'
      ? `已选择 **${picked}**。请使用最新卡片继续，勿再点旧「结束排查」卡片上的其他选项。`
      : lang === 'zh-Hant'
        ? `已選擇 **${picked}**。請使用最新卡片繼續，勿再點舊「結束排查」卡片上的其他選項。`
        : `Already chose **${picked}**. Use the latest card — don’t tap another option on the old end-investigation card.`
  return { card: simpleCard(title, body, 'orange') }
}

export async function peekEndAskOptionLock(args: {
  openId: string
  chatId: string
  chatType?: string
  value: Record<string, unknown>
}): Promise<
  | { locked: true; lang: Lang; reply: BotReply }
  | { locked: false; lang: Lang }
> {
  const chatType =
    args.chatType === 'group' || args.chatType === 'p2p'
      ? args.chatType
      : String(args.value.chatType || '') === 'group'
        ? 'group'
        : String(args.value.chatType || '') === 'p2p'
          ? 'p2p'
          : 'p2p'
  const stashedChatId = String(args.value.chatId || args.value.openChatId || '').trim()
  let chatId = stashedChatId || String(args.chatId || '').trim()
  let sessionUser = sessionOpenIdFor(chatType, args.openId)
  let session = await getSessionDurable(chatId, sessionUser)
  const sessionHasWork = (s: InvestigationState) =>
    s.mode !== 'idle' ||
    s.facts.some((f) => !f.startsWith('[chat-history]')) ||
    Boolean(s.endAskChoice && s.endAskChoice !== 'pending')
  if (!sessionHasWork(session) && args.openId.startsWith('ou_') && chatId) {
    const altUser = sessionUser === '__group__' ? args.openId : '__group__'
    const alt = await getSessionDurable(chatId, altUser)
    if (sessionHasWork(alt)) {
      sessionUser = altUser
      session = alt
    }
  }
  const langFromValue = String(args.value.lang || '').trim()
  const lang: Lang =
    langFromValue === 'zh-Hans' || langFromValue === 'zh-Hant' || langFromValue === 'en'
      ? (langFromValue as Lang)
      : session.preferredLang || 'zh-Hans'
  const lock = endAskOptionLock(session)
  if (!lock.locked) return { locked: false, lang }
  return { locked: true, lang, reply: forbiddenEndAskOptionReply(lang, lock) }
}

export async function peekGuideStepOptionLock(args: {
  openId: string
  chatId: string
  chatType?: string
  value: Record<string, unknown>
}): Promise<
  | { locked: true; lang: Lang; reason: 'resolved' | 'awaiting'; reply: BotReply }
  | { locked: false; lang: Lang }
> {
  const chatType =
    args.chatType === 'group' || args.chatType === 'p2p'
      ? args.chatType
      : String(args.value.chatType || '') === 'group'
        ? 'group'
        : String(args.value.chatType || '') === 'p2p'
          ? 'p2p'
          : 'p2p'
  // Prefer button-stashed chatId — Feishu open_chat_id may be Yan-only DM.
  const stashedChatId = String(args.value.chatId || args.value.openChatId || '').trim()
  let chatId = stashedChatId || String(args.chatId || '').trim()
  let sessionUser = sessionOpenIdFor(chatType, args.openId)
  let session = await getSessionDurable(chatId, sessionUser)
  const sessionHasWork = (s: InvestigationState) =>
    s.mode !== 'idle' || s.facts.some((f) => !f.startsWith('[chat-history]'))
  if (!sessionHasWork(session) && args.openId.startsWith('ou_') && chatId) {
    const altUser = sessionUser === '__group__' ? args.openId : '__group__'
    const alt = await getSessionDurable(chatId, altUser)
    if (sessionHasWork(alt)) {
      sessionUser = altUser
      session = alt
    }
  }
  const langFromValue = String(args.value.lang || '').trim()
  const lang: Lang =
    langFromValue === 'zh-Hans' || langFromValue === 'zh-Hant' || langFromValue === 'en'
      ? (langFromValue as Lang)
      : session.preferredLang || 'zh-Hans'
  const peekInvLive = Array.isArray(session.pathSteps) && session.pathSteps.length > 0
  if (!peekInvLive && args.openId.startsWith('ou_')) {
    const found = await findRecentInvestigateSession(args.openId, {
      preferPathSteps: true,
    })
    if (found) {
      chatId = found.chatId
      sessionUser = found.sessionUser
      session = found.state
    }
  }
  const lock = guideStepOptionLock(
    session,
    String(args.value.stepId || ''),
    String(args.value.action || ''),
  )
  if (!lock.locked) return { locked: false, lang }
  return {
    locked: true,
    lang,
    reason: lock.reason,
    reply: forbiddenGuideStepOptionReply(lang, lock),
  }
}

function decisionBranchesForStep(
  session: InvestigationState,
  skillId?: string,
): string[] {
  const hit =
    (skillId && session.lastHits.find((h) => h.id === skillId)) || session.lastHits[0]
  const action =
    hit?.action ||
    (skillId ? loadSkills().find((s) => s.id === skillId)?.action : '') ||
    ''
  const atoms = splitSkillSteps(action)
  return (atoms.length ? atoms : action ? [action] : []).map((s) => s.trim()).filter(Boolean)
}

function guideStepReply(args: {
  lang: Lang
  session: InvestigationState
  incidentId?: string
  includeOverview: boolean
  title: string
  severity: string
  summary: string
  actions: string[]
  skills: string[]
  knowledge: string[]
  riskVerdict?: IncidentRecord['riskVerdict']
  showAddAlertHint?: boolean
  chatId?: string
  chatType?: string
}): BotReply {
  const steps = args.session.pathSteps || []
  const idx = args.session.pathStepIndex ?? firstPendingGuideIndex(steps)
  const overviewBranches = decisionBranchesForStep(
    args.session,
    steps[idx >= 0 ? idx : 0]?.skillId || args.session.lastHits[0]?.id,
  )
  // Clear “总览” header (not the mid-case step title) — analysis first, then step card.
  const overviewTitle =
    args.lang === 'zh-Hans'
      ? `排查总览 · ${args.title.replace(/^排查进行中\s*·\s*/i, '')}`
      : args.lang === 'zh-Hant'
        ? `排查總覽 · ${args.title.replace(/^排查進行中\s*·\s*/i, '')}`
        : `Investigation overview · ${args.title.replace(/^Investigation\s*·\s*/i, '')}`
  const overview = investigationPathOverviewCard({
    lang: args.lang,
    title: overviewTitle,
    severity: args.severity,
    summary: args.summary,
    steps,
    actions: args.actions,
    decisionBranches: overviewBranches,
    skills: args.skills,
    knowledge: args.knowledge,
    incidentId: args.incidentId,
    riskVerdict: args.riskVerdict,
    showAddAlertHint: args.showAddAlertHint,
    nextStepNumber: idx >= 0 ? idx + 1 : 1,
  })

  if (!steps.length || idx < 0) {
    const hasEvidence = hasOperatorStepEvidence(args.session)
    const recommended = suggestRiskVerdict(args.severity, {
      hasOperatorEvidence: hasEvidence,
    })
    const complete = investigationGuideCompleteCard({
      lang: args.lang,
      incidentId: args.incidentId,
      recommendedVerdict: recommended,
      recommendReason: hasEvidence
        ? args.lang === 'zh-Hans'
          ? `综合已收集告警／步骤证据与严重度 **${args.severity}**`
          : args.lang === 'zh-Hant'
            ? `綜合已收集告警／步驟證據與嚴重度 **${args.severity}**`
            : `From collected alerts / step evidence and severity **${args.severity}**`
        : args.lang === 'zh-Hans'
          ? `仅点击完成步骤、未补充证据（严重度 **${args.severity}**）— 建议 **尚不明确**`
          : args.lang === 'zh-Hant'
            ? `僅點擊完成步驟、未補充證據（嚴重度 **${args.severity}**）— 建議 **尚不明確**`
            : `Steps marked done with no evidence (severity **${args.severity}**) — suggest **Unclear**`,
      chatId: args.chatId,
      chatType: args.chatType,
    })
    if (args.includeOverview) {
      return { card: overview, followUpCards: [complete] }
    }
    return { card: complete }
  }

  const step = steps[idx]!
  const skillAction =
    args.session.lastHits.find((h) => h.id === step.skillId)?.action ||
    loadSkills().find((s) => s.id === step.skillId)?.action ||
    ''
  const escalateRoles = escalateRolesForStep(step, skillAction)
  const stepCard = investigationStepGuideCard({
    lang: args.lang,
    step,
    stepIndex: idx,
    totalSteps: steps.length,
    incidentId: args.incidentId,
    escalateRoles,
    decisionBranches: decisionBranchesForStep(args.session, step.skillId),
    chatId: args.chatId,
    chatType: args.chatType,
  })
  if (args.includeOverview) {
    return { card: overview, followUpCards: [stepCard] }
  }
  return { card: stepCard }
}

/** Summarize what the operator pasted and how it helps the current step. */
function describeSupplementHelp(args: {
  lang: Lang
  step: GuideStep
  text: string
  facts: string[]
}): { submittedSummary: string; helpSummary: string } {
  const raw = args.text.trim().replace(/\s+/g, ' ')
  const preview = raw.length > 280 ? `${raw.slice(0, 277)}…` : raw
  const submittedSummary = preview ? `> ${preview}` : '_(empty)_'
  const covers = evidenceCoversStep(args.step.label, args.text)
  const hasNum = /\d+(\.\d+)?\s*(bps|bp|%|ms|s|秒)?/i.test(args.text)
  const hasShot = /截图|截圖|screenshot|image|图示|圖示/i.test(args.text)
  const hasPeer = /友商|binance|okx|bybit|peer/i.test(args.text)
  const hasFront = /前端|index|mark|k线|k線/i.test(args.text)
  const helps: string[] = []
  if (args.lang === 'zh-Hans') {
    if (covers) helps.push(`• 与当前步骤「${args.step.label}」高度相关，可直接支撑本步核对。`)
    else helps.push(`• 已记入本案证据池，供后续步骤与报告引用（尚未完整覆盖「${args.step.label}」）。`)
    if (hasNum) helps.push('• 含具体数值／阈值类线索，便于对照告警阈值与偏差幅度。')
    if (hasShot) helps.push('• 含截图／画面说明，便于复盘时核对当时盘口或系统状态。')
    if (hasPeer) helps.push('• 含友商／外部源线索，有助于交叉验证是否为单源异常。')
    if (hasFront) helps.push('• 含前端 Index/Mark／K 线线索，有助于判断展示层与计价源是否一致。')
    helps.push(`• 本案现有证据条数：**${args.facts.length + 1}**（含本条）。`)
  } else if (args.lang === 'zh-Hant') {
    if (covers) helps.push(`• 與當前步驟「${args.step.label}」高度相關，可直接支撐本步核對。`)
    else helps.push(`• 已記入本案證據池，供後續步驟與報告引用（尚未完整覆蓋「${args.step.label}」）。`)
    if (hasNum) helps.push('• 含具體數值／閾值類線索，便於對照告警閾值與偏差幅度。')
    if (hasShot) helps.push('• 含截圖／畫面說明，便於複盤時核對當時盤口或系統狀態。')
    if (hasPeer) helps.push('• 含友商／外部源線索，有助於交叉驗證是否為單源異常。')
    if (hasFront) helps.push('• 含前端 Index/Mark／K 線線索，有助於判斷展示層與計價源是否一致。')
    helps.push(`• 本案現有證據條數：**${args.facts.length + 1}**（含本條）。`)
  } else {
    if (covers) helps.push(`• Strongly matches current step “${args.step.label}” — can support this check.`)
    else
      helps.push(
        `• Logged into the case evidence pool for later steps/report (doesn’t fully cover “${args.step.label}” yet).`,
      )
    if (hasNum) helps.push('• Includes numeric / threshold cues for comparing alert levels and deviation size.')
    if (hasShot) helps.push('• Includes screenshot / visual notes for reconstructing desk state.')
    if (hasPeer) helps.push('• Mentions peer / external sources — useful to check single-source failure.')
    if (hasFront) helps.push('• Mentions frontend Index/Mark/K-line — useful for display vs pricing checks.')
    helps.push(`• Case evidence count now: **${args.facts.length + 1}** (including this).`)
  }
  return { submittedSummary, helpSummary: helps.join('\n') }
}

/** Evidence texts collected since the latest 补充信息 command. */
function supplementRoundItems(session: InvestigationState): string[] {
  const interactions = session.interactions || []
  let start = 0
  for (let i = interactions.length - 1; i >= 0; i--) {
    const it = interactions[i]
    if (it.kind === 'command' && String(it.text || '').startsWith('guide_step_supplement:')) {
      start = i + 1
      break
    }
  }
  const items: string[] = []
  for (let i = start; i < interactions.length; i++) {
    const it = interactions[i]
    if (it.kind !== 'evidence') continue
    const raw = String(it.text || '')
    const body = raw.startsWith('supplement:') ? raw.slice('supplement:'.length) : raw
    const trimmed = body.trim()
    if (trimmed) items.push(trimmed.length > 200 ? `${trimmed.slice(0, 197)}…` : trimmed)
  }
  return items
}

/** True when 补充信息 was opened and not closed by 补充完成 (even if awaiting was wiped). */
function isOpenSupplementRound(session: InvestigationState): boolean {
  if (session.stepAwaiting === 'supplement') return true
  const interactions = session.interactions || []
  for (let i = interactions.length - 1; i >= 0; i--) {
    const t = String(interactions[i]?.text || '')
    if (interactions[i]?.kind === 'command' && t.startsWith('guide_step_supplement_done:')) {
      return false
    }
    if (interactions[i]?.kind === 'command' && t.startsWith('guide_step_supplement:')) {
      return true
    }
  }
  return false
}

async function ingestSupplementEvidence(args: {
  msg: IncomingMessage
  lang: Lang
  session: InvestigationState
  text: string
}): Promise<BotReply> {
  const session = args.session
  const steps = session.pathSteps || []
  const idx = session.pathStepIndex ?? firstPendingGuideIndex(steps)
  const step = idx >= 0 ? steps[idx] : undefined
  const fact = args.text.trim()
  const caseId = session.lastReportId || ''
  if (!fact || !step) {
    return {
      card: investigationSupplementPromptCard({
        lang: args.lang,
        step: step || {
          id: 'unknown',
          skillId: '',
          label: session.pendingPrompt || '—',
          raw: '',
          required: true,
          status: 'pending',
        },
        stepIndex: Math.max(0, idx),
        totalSteps: Math.max(1, steps.length),
        incidentId: caseId,
        chatId: args.msg.chatId,
        chatType: args.msg.chatType,
      }),
    }
  }

  session.facts.push(fact)
  pushInteraction(session, {
    role: 'user',
    kind: 'evidence',
    text: `supplement:${fact.slice(0, 2000)}`,
    messageId: args.msg.messageId,
  })
  // Stay in supplement mode until operator taps 补充完成 / cancel.
  session.stepAwaiting = 'supplement'
  session.pendingPrompt = step.label
  await saveSessionDurable(args.msg.chatId, args.msg.openId, session)

  // Keep incident facts in sync when a case id exists.
  if (session.lastReportId) {
    const inc = await getIncidentDurable(session.lastReportId)
    if (inc) {
      inc.facts = [...session.facts]
      inc.interactions = session.interactions
      inc.updatedAt = Date.now()
      await upsertIncidentDurable(inc)
    }
  }

  const { submittedSummary, helpSummary } = describeSupplementHelp({
    lang: args.lang,
    step,
    text: fact,
    facts: session.facts.slice(0, -1),
  })
  return {
    card: investigationSupplementAckCard({
      lang: args.lang,
      step,
      stepIndex: idx,
      totalSteps: steps.length,
      submittedSummary,
      collectedItems: supplementRoundItems(session),
      helpSummary,
      incidentId: caseId,
      chatId: args.msg.chatId,
      chatType: args.msg.chatType,
    }),
  }
}

async function advanceGuideAfterUserInput(args: {
  msg: IncomingMessage
  lang: Lang
  session: InvestigationState
  text: string
  kind: 'evidence' | 'required_skip_reply' | 'escalate_feedback'
}): Promise<BotReply> {
  const session = args.session
  const steps = session.pathSteps || []
  const idx = session.pathStepIndex ?? firstPendingGuideIndex(steps)
  const step = idx >= 0 ? steps[idx] : undefined
  const fact = args.text.trim()
  if (!fact) {
    const caseId = session.lastReportId || ''
    if (args.kind === 'evidence' && step) {
      return {
        card: investigationEvidencePromptCard({
          lang: args.lang,
          step,
          stepIndex: idx,
          totalSteps: steps.length,
          incidentId: caseId,
        }),
      }
    }
    if (args.kind === 'escalate_feedback' && step) {
      return {
        card: investigationEscalatedWaitingCard({
          lang: args.lang,
          step,
          stepIndex: idx,
          totalSteps: steps.length,
          roles: session.escalation?.roles || [ESCALATE_TARGET_NAME],
          notifiedCount: session.escalation?.openIds?.length || 0,
          incidentId: caseId,
          targetOpenId: session.escalation?.openIds?.[0],
        }),
      }
    }
    if (step) {
      return {
        card: investigationRequiredSkipPromptCard({
          lang: args.lang,
          step,
          stepIndex: idx,
          totalSteps: steps.length,
          incidentId: caseId,
        }),
      }
    }
  }

  if (step) {
    step.status =
      args.kind === 'required_skip_reply' ? 'skipped' : 'done'
    if (!session.checkedSteps.some((s) => s.toLowerCase() === step.label.toLowerCase())) {
      session.checkedSteps.push(step.label)
    }
  }
  session.stepAwaiting = 'none'
  session.escalation = undefined
  pushInteraction(session, {
    role: 'user',
    kind:
      args.kind === 'evidence'
        ? 'evidence'
        : args.kind === 'escalate_feedback'
          ? 'escalate_feedback'
          : 'step_skip',
    text:
      args.kind === 'escalate_feedback'
        ? `escalate_feedback:${fact}`
        : fact,
    messageId: args.msg.messageId,
  })
  await saveSessionDurable(args.msg.chatId, args.msg.openId, session)

  const newFact =
    args.kind === 'escalate_feedback'
      ? args.lang === 'zh-Hans'
        ? `升级反馈：${fact}`
        : args.lang === 'zh-Hant'
          ? `升級反饋：${fact}`
          : `Escalate feedback: ${fact}`
      : fact

  // Re-run investigation with the evidence/reply so coverage + incident stay in sync.
  return runInvestigation({
    msg: args.msg,
    lang: args.lang,
    newFact,
    markStepDone: args.kind !== 'required_skip_reply',
    guideAdvanceOnly: true,
  })
}

function operatorSessionKeys(pending: EscalationPending): {
  opSessionUser: string
  opChatType: string
} {
  const opSessionUser = pending.operatorSessionUser || pending.operatorOpenId
  const opChatType =
    pending.operatorChatType ||
    (opSessionUser === '__group__' ? 'group' : 'p2p')
  return { opSessionUser, opChatType }
}

async function deliverCardsToOperator(
  pending: EscalationPending,
  cards: Record<string, unknown>[],
): Promise<void> {
  const { sendCardToOpenId, sendCardToChat } = await import('./client.js')
  for (const card of cards) {
    try {
      if (pending.operatorOpenId.startsWith('ou_')) {
        await sendCardToOpenId(pending.operatorOpenId, card)
      } else if (pending.operatorChatId.startsWith('oc_')) {
        await sendCardToChat(pending.operatorChatId, card)
      }
    } catch {
      /* best-effort */
    }
  }
}

function escalationStepKey(session: InvestigationState): string | null {
  const steps = session.pathSteps || []
  const idx = session.pathStepIndex ?? -1
  const step = idx >= 0 ? steps[idx] : undefined
  if (!step) return null
  return `${idx}:${steps.length}:${step.id}`
}

/**
 * Operator moved to a new step on an escalated case: tell the escalatee which step
 * is current and ask for their feedback on it. Without this the escalatee only ever
 * saw the first briefing.
 */
async function mirrorEscalationStepToEscalatee(args: {
  operatorChatId: string
  operatorOpenId: string
  force?: boolean
}): Promise<void> {
  if (!args.operatorChatId) return
  const found = await findEscalationForOperatorCase(args.operatorChatId, args.operatorOpenId)
  if (!found) return
  const { escalateeOpenId, pending } = found
  const { opSessionUser } = operatorSessionKeys(pending)
  const opSession = await getSessionDurable(pending.operatorChatId, opSessionUser)
  if (opSession.mode !== 'investigate' && opSession.mode !== 'report_draft') return
  const key = escalationStepKey(opSession)
  if (!key) return
  if (!args.force && pending.mirroredStepKey === key) return
  const steps = opSession.pathSteps || []
  const idx = opSession.pathStepIndex ?? 0
  const step = steps[idx]!
  const lang = pending.lang || 'zh-Hans'
  const card = escalateeStepUpdateCard({
    lang,
    stepLabel: step.label,
    stepIndex: idx,
    totalSteps: steps.length,
  })
  const { sendCardToOpenId } = await import('./client.js')
  try {
    await sendCardToOpenId(escalateeOpenId, card)
  } catch {
    return
  }
  await patchEscalationPending(escalateeOpenId, {
    awaitingFeedback: true,
    mirroredStepKey: key,
  })
}

function escalateeStepUpdateCard(args: {
  lang: Lang
  stepLabel: string
  stepIndex: number
  totalSteps: number
}): Record<string, unknown> {
  const hans = args.lang === 'zh-Hans'
  const zh = isZh(args.lang)
  const pos = `${args.stepIndex + 1}/${args.totalSteps}`
  const title = hans ? '升级案件进展' : zh ? '升級案件進展' : 'Escalated case update'
  const body = hans
    ? `当前第 **${pos}** 步：${args.stepLabel}\n\n请直接回复你对本步的结论／反馈，我会记入排查并推进。`
    : zh
      ? `當前第 **${pos}** 步：${args.stepLabel}\n\n請直接回覆你對本步的結論／反饋，我會記入排查並推進。`
      : `Current step **${pos}**: ${args.stepLabel}\n\nReply with your conclusion or feedback for this step; I’ll log it on the case and advance.`
  return simpleCard(title, body, 'wathet')
}

/** Operator's reply carries a current-step card → keep the escalatee on the same step. */
async function mirrorIfStepCardReply(
  reply: BotReply | null,
  chatId: string,
  openId: string,
): Promise<void> {
  if (!reply || !chatId || !openId) return
  const blob = JSON.stringify([reply.card || null, reply.followUpCards || []])
  if (!blob.includes('"guide_step_done"')) return
  try {
    await mirrorEscalationStepToEscalatee({ operatorChatId: chatId, operatorOpenId: openId })
  } catch {
    /* mirroring is best-effort; the operator's reply already went out */
  }
}

/** Senior「补充证据」— log evidence on operator case without advancing the step. */
async function ingestEscalateeEvidenceOnly(args: {
  escalateeOpenId: string
  messageId: string
  text: string
}): Promise<BotReply | null> {
  const pending = await getEscalationPending(args.escalateeOpenId)
  if (!pending?.awaitingEvidence) return null
  const fact = args.text.trim()
  const lang = pending.lang || 'zh-Hans'
  if (!fact) {
    return {
      card: simpleCard(
        lang === 'en' ? 'Need evidence' : '请补充证据',
        lang === 'en'
          ? 'Paste evidence / findings for this escalated step.'
          : '请直接回复本步要补充的证据／结论。',
        'wathet',
      ),
    }
  }
  const { opSessionUser } = operatorSessionKeys(pending)
  const opSession = await getSessionDurable(pending.operatorChatId, opSessionUser)
  let escalateeName = ''
  try {
    escalateeName = (await fetchUserDisplayName(args.escalateeOpenId)) || ''
  } catch {
    escalateeName = ''
  }
  const labeled =
    lang === 'zh-Hans'
      ? `【升级补充证据 · ${escalateeName || '同事'}】${fact}`
      : lang === 'zh-Hant'
        ? `【升級補充證據 · ${escalateeName || '同事'}】${fact}`
        : `[escalate evidence · ${escalateeName || 'peer'}] ${fact}`
  opSession.facts.push(labeled)
  pushInteraction(opSession, {
    role: 'user',
    kind: 'evidence',
    text: `escalate_evidence:${fact.slice(0, 2000)}`,
    messageId: args.messageId,
  })
  // Keep escalate_feedback awaiting on operator until next/close/revert/feedback.
  if (opSession.mode === 'investigate') {
    opSession.stepAwaiting = 'escalate_feedback'
  }
  await saveSessionDurable(pending.operatorChatId, opSessionUser, opSession)
  if (opSession.lastReportId) {
    const inc = await getIncidentDurable(opSession.lastReportId)
    if (inc) {
      inc.facts = [...opSession.facts]
      inc.interactions = opSession.interactions
      inc.updatedAt = Date.now()
      await upsertIncidentDurable(inc)
    }
  }
  await patchEscalationPending(args.escalateeOpenId, { awaitingEvidence: false })
  await deliverCardsToOperator(pending, [
    simpleCard(
      lang === 'zh-Hans'
        ? '升级方补充了证据'
        : lang === 'zh-Hant'
          ? '升級方補充了證據'
          : 'Escalatee added evidence',
      labeled.slice(0, 1800),
      'blue',
    ),
  ])
  return {
    card: simpleCard(
      lang === 'en' ? 'Evidence logged' : '证据已记入',
      lang === 'en'
        ? 'Evidence was added to the case. You can add more, go next step, close, or hand back.'
        : '已写入排查时间线并通知升级方。可继续补充、进入下一步、结束排查，或交回升级方。',
      'green',
    ),
  }
}

/** Escalatee replied in their own DM — fold feedback into the operator's case. */
async function ingestEscalateeFeedback(args: {
  escalateeOpenId: string
  escalateeChatId: string
  messageId: string
  text: string
}): Promise<BotReply | null> {
  const pending = await getEscalationPending(args.escalateeOpenId)
  if (!pending) return null
  if (pending.awaitingEvidence) {
    return ingestEscalateeEvidenceOnly({
      escalateeOpenId: args.escalateeOpenId,
      messageId: args.messageId,
      text: args.text,
    })
  }
  const fact = args.text.trim()
  if (!fact) {
    return {
      card: simpleCard(
        pending.lang === 'en' ? 'Need feedback' : '请补充反馈',
        pending.lang === 'en'
          ? 'Reply with your conclusion for the escalated step.'
          : '请直接回复你对本步的结论／反馈。',
        'wathet',
      ),
    }
  }
  const { opSessionUser, opChatType } = operatorSessionKeys(pending)
  const opSession = await getSessionDurable(
    pending.operatorChatId,
    opSessionUser,
  )
  const lang = opSession.preferredLang || pending.lang || 'zh-Hans'
  let escalateeName = ''
  try {
    escalateeName = (await fetchUserDisplayName(args.escalateeOpenId)) || ''
  } catch {
    escalateeName = ''
  }
  const labeled =
    lang === 'zh-Hans'
      ? `【${pending.roles.join('/') || '升级'}反馈 · ${escalateeName || '同事'}】${fact}`
      : lang === 'zh-Hant'
        ? `【${pending.roles.join('/') || '升級'}反饋 · ${escalateeName || '同事'}】${fact}`
        : `[${pending.roles.join('/') || 'escalate'} feedback · ${escalateeName || 'peer'}] ${fact}`

  // Advance operator case as if they pasted the feedback.
  const fakeMsg: IncomingMessage = {
    messageId: args.messageId,
    chatId: pending.operatorChatId,
    chatType: opChatType,
    openId: opSessionUser === '__group__' ? pending.operatorOpenId : opSessionUser,
    messageType: 'text',
    text: labeled,
    mentionedBot: true,
    rawContent: labeled,
  }
  if (opSession.mode === 'investigate') {
    opSession.pathStepIndex =
      opSession.pathSteps?.findIndex((s) => s.id === pending.stepId) ??
      opSession.pathStepIndex
    opSession.stepAwaiting = 'escalate_feedback'
    await saveSessionDurable(pending.operatorChatId, opSessionUser, opSession)
    const advanced = await advanceGuideAfterUserInput({
      msg: { ...fakeMsg, openId: opSessionUser },
      lang,
      session: opSession,
      text: labeled,
      kind: 'escalate_feedback',
    })
    const note = simpleCard(
      lang === 'zh-Hans'
        ? '收到升级反馈'
        : lang === 'zh-Hant'
          ? '收到升級反饋'
          : 'Escalate feedback received',
      labeled.slice(0, 1800),
      'green',
    )
    const cards: Record<string, unknown>[] = [note]
    if (advanced.card) cards.push(advanced.card)
    for (const c of advanced.followUpCards || []) cards.push(c)
    await deliverCardsToOperator(pending, cards)
    await mirrorEscalationStepToEscalatee({
      operatorChatId: pending.operatorChatId,
      operatorOpenId: opSessionUser,
    })
  } else {
    pushInteraction(opSession, {
      role: 'user',
      kind: 'escalate_feedback',
      text: labeled,
      messageId: args.messageId,
    })
    await saveSessionDurable(pending.operatorChatId, opSessionUser, opSession)
  }

  // Keep the row: the case is still open, and the next step will be mirrored to them.
  await patchEscalationPending(args.escalateeOpenId, { awaitingFeedback: false })
  return {
    card: simpleCard(
      pending.lang === 'en' ? 'Feedback sent' : '反馈已回传',
      pending.lang === 'en'
        ? 'Thanks — your reply was logged on the investigation timeline and sent to the operator.'
        : '已记入排查时间线并通知升级方。谢谢。',
      'green',
    ),
  }
}

/** Normalize alert text for gather dedupe (same paste / webhook retry). */
function normalizeGatherFact(text: string): string {
  return text.trim().replace(/\s+/g, ' ')
}

/**
 * True when durable facts already cover a (possibly truncated) button-stash clip.
 * Full session text must win — never treat a shorter stash as a second alert.
 */
function factCoversStashClip(fact: string, stash: string): boolean {
  const f = normalizeGatherFact(fact)
  const s = normalizeGatherFact(stash)
  if (!s) return true
  if (!f || f.startsWith('[chat-history]')) return false
  if (f === s) return true
  if (f.startsWith(s)) return true
  const titleRe = /【([^】]{2,80})】/
  const ft = f.match(titleRe)?.[1]
  const st = s.match(titleRe)?.[1]
  if (ft && st && ft === st) return true
  return false
}

/** Merge button-stashed clips into session without duplicating durable full alerts. */
function mergeStashedAlertsIntoSession(
  session: InvestigationState,
  stashedAlerts: string[],
): number {
  let added = 0
  for (const a of stashedAlerts) {
    const clip = a.trim()
    if (!clip) continue
    const covered = session.facts.some((f) => factCoversStashClip(f, clip))
    if (covered) continue
    session.facts.push(clip)
    added += 1
  }
  return added
}

/** True alert rows for gather cards — exclude chat-history and [补充] notes. */
function gatherAlertFacts(facts: string[]): string[] {
  return facts.filter((f) => {
    const t = f.trim()
    if (!t || t.startsWith('[chat-history]')) return false
    if (/^\[补充\]|^\[補充\]/i.test(t)) return false
    return true
  })
}

/** Close an open 补充信息 round so archaeology cannot re-trap chat after cancel/end. */
function closeOpenSupplementRound(
  session: InvestigationState,
  reason: string,
  messageId?: string,
) {
  if (session.stepAwaiting === 'supplement' || isOpenSupplementRound(session)) {
    pushInteraction(session, {
      role: 'user',
      kind: 'command',
      text: `guide_step_supplement_done:closed:${reason}`,
      messageId,
    })
  }
  if (session.stepAwaiting === 'supplement') session.stepAwaiting = 'none'
}

/** Wipe case evidence so the next paste cannot show prior alerts. */
function clearCaseEvidence(session: InvestigationState) {
  closeOpenSupplementRound(session, 'clear_case')
  session.facts = session.facts.filter((f) => f.startsWith('[chat-history]'))
  session.interactions = []
  session.checkedSteps = []
  session.lastHits = []
  session.lastKb = []
  session.lastSeverity = undefined
  session.pathSteps = undefined
  session.pathStepIndex = undefined
  session.stepAwaiting = 'none'
  session.pendingPrompt = undefined
  session.escalation = undefined
  session.endAskChoice = undefined
}

/** Full mid-case reset used by end / forgo / new-alert replace (keeps chat-history facts). */
function resetInvestigationSession(
  session: InvestigationState,
  opts?: { reason?: string; messageId?: string },
) {
  session.facts = session.facts.filter((f) => f.startsWith('[chat-history]'))
  session.interactions = []
  session.checkedSteps = []
  session.lastHits = []
  session.lastKb = []
  session.lastSeverity = undefined
  session.pathSteps = undefined
  session.pathStepIndex = undefined
  session.stepAwaiting = 'none'
  session.pendingPrompt = undefined
  session.escalation = undefined
  session.endAskChoice = undefined
  session.lastReportMarkdown = undefined
  session.mode = 'idle'
  if (opts?.reason) {
    pushInteraction(session, {
      role: 'user',
      kind: 'command',
      text: `closeIncident:${opts.reason}`,
      messageId: opts.messageId,
    })
  }
}

/**
 * After 排查已结束 / 排查 forgo, leftover gather rows must not concatenate with the
 * next alert. Idle always fresh; also fresh when the latest command closed the case
 * (durable race may leave mode=gather_alerts with old facts).
 */
function gatherNeedsFreshCase(session: InvestigationState): boolean {
  if (session.mode === 'idle') return true
  if (session.mode !== 'gather_alerts') return false
  if (session.pathSteps?.length) return false
  const interactions = session.interactions || []
  for (let i = interactions.length - 1; i >= 0; i--) {
    const it = interactions[i]
    const t = String(it?.text || '')
    if (it?.kind === 'command') {
      if (
        t === 'end_without_report' ||
        t.startsWith('end_and_report') ||
        t.startsWith('explicit_new_investigate') ||
        t === 'archive' ||
        t.startsWith('closeIncident')
      ) {
        return true
      }
      // Other commands (start_analysis etc.) — continue accumulate.
      return false
    }
    if (it?.kind === 'evidence') return false
  }
  return false
}

async function replyAlertGather(args: {
  msg: IncomingMessage
  lang: Lang
  session: InvestigationState
  newFact: string
  /** Starting a brand-new case — close any abandoned open incident as 无风险. */
  freshCase?: boolean
}): Promise<BotReply | null> {
  // Always wipe leftover facts on a fresh case (idle after 排查 / abandoned session),
  // even when lastReportId was already cleared — otherwise durable races reintroduce
  // old 价差/补充 rows and 「已收集 3 条」after the operator pasted only one new alert.
  if (args.freshCase) {
    if (args.session.lastReportId) {
      await closeIncidentAsInvestigatedNoRisk({
        incidentId: args.session.lastReportId,
        openId: args.msg.openId,
        reason: 'new_alert_gather',
      })
      args.session.lastReportId = undefined
    }
    args.session.lastReportMarkdown = undefined
    args.session.facts = args.session.facts.filter((f) => f.startsWith('[chat-history]'))
    args.session.interactions = []
    args.session.checkedSteps = []
  }
  const fact = args.newFact.trim()
  const mid = (args.msg.messageId || '').trim()
  if (fact) {
    ensureSessionInteractions(args.session)
    // Same Feishu message redelivered → do not append or send another gather card.
    if (mid && args.session.interactions.some((i) => i.messageId === mid && i.kind === 'evidence')) {
      return null
    }
    // One paste may contain several Lark alerts (group history / multi-card dump).
    const chunks = splitGatherAlerts(fact)
    let added = 0
    for (const chunk of chunks) {
      const norm = normalizeGatherFact(chunk)
      const already = args.session.facts.some(
        (f) => !f.startsWith('[chat-history]') && normalizeGatherFact(f) === norm,
      )
      if (already) continue
      args.session.facts.push(chunk)
      added += 1
    }
    // Identical alert body already gathered (retry / double paste) → silent skip.
    if (!added) return null
    pushInteraction(args.session, {
      role: 'user',
      kind: 'evidence',
      text: chunks.join('\n---\n').slice(0, 2000),
      messageId: args.msg.messageId,
    })
  }
  args.session.mode = 'gather_alerts'
  args.session.preferredLang = args.lang
  args.session.pathSteps = undefined
  args.session.pathStepIndex = undefined
  args.session.checkedSteps = []
  args.session.stepAwaiting = 'none'
  args.session.pendingPrompt = undefined
  args.session.escalation = undefined
  await saveSessionDurable(args.msg.chatId, args.msg.openId, args.session)
  const alerts = gatherAlertFacts(args.session.facts)
  return {
    card: alertGatherCard({
      lang: args.lang,
      alerts,
      chatId: args.msg.chatId,
      chatType: args.msg.chatType,
    }),
  }
}

async function runInvestigation(args: {
  msg: IncomingMessage
  lang: Lang
  newFact: string
  markStepDone?: boolean
  /** After Done/Skip evidence — send only the next step card (path already shown). */
  guideAdvanceOnly?: boolean
  /** Start analysis from gather_alerts (facts already stashed; open guide at step 1). */
  fromGather?: boolean
}): Promise<BotReply> {
  const session = await getSessionDurable(args.msg.chatId, args.msg.openId)
  session.mode = 'investigate'
  const prevPathStepIndex = session.pathStepIndex
  // Questions / confusion unlock reasoning; evidence pastes stay Skills-path only.
  const questionMode =
    !args.markStepDone &&
    !args.fromGather &&
    looksLikeInvestigationQuestion(args.newFact) &&
    !looksLikeIncidentEvidence(args.newFact)
  const userFactCountBefore = session.facts.filter((f) => !f.startsWith('[chat-history]')).length
  // Do not treat clarifying questions as investigation evidence / coverage.
  if (args.newFact.trim() && !questionMode && !args.fromGather) {
    session.facts.push(args.newFact.trim())
  }
  // First generation of a case — open guided step 1 (gather phase already collected alerts).
  const showAddAlertHint =
    Boolean(args.fromGather) ||
    (Boolean(args.newFact.trim()) &&
      !questionMode &&
      userFactCountBefore === 0 &&
      !args.markStepDone)
  if (args.markStepDone && session.pendingPrompt) {
    session.checkedSteps.push(session.pendingPrompt)
  }

  // AIPO: enrich with authorized chat history when available (group / thread context)
  if (
    args.msg.chatType === 'group' &&
    !session.facts.some((f) => f.startsWith('[chat-history]'))
  ) {
    const hist = await fetchChatHistory(args.msg.chatId, 12)
    logInbound({
      at: new Date().toISOString(),
      kind: 'chat_history',
      chatId: args.msg.chatId,
      openId: args.msg.openId,
      result: hist.ok ? `lines:${hist.lines.length}` : `fail:${hist.error || 'unknown'}`,
    })
    if (hist.ok && hist.lines.length) {
      session.facts.push(`[chat-history]\n${hist.lines.join('\n')}`)
    }
  }

  const blob = session.facts.join('\n\n')
  const { hits, kb, severity } = retrieveRag(blob)
  session.lastHits = hits
  session.lastKb = kb
  session.lastSeverity = severity

  // Case open: never infer coverage / never re-rank away from Skill.check step 1.
  // Opening alerts often echo Bid1/Ask1/Spread (or operator paraphrase) and would
  // otherwise mark early atoms done → tip says「第 1 步」while push is 4/4.
  // Also drop stale checkedSteps from a previous case so we never resume at step 7/13.
  //
  // Done/Skip (guideAdvanceOnly): also disable inference + re-rank. The opening
  // alert paste already contains 剔除/恢复/线性过渡 keywords that would mark the
  // rest of the Skill.check chain covered and jump to「排查链路已走完」or skip
  // ahead — operators expect 已完成此步 to mean “show the next step only”.
  const openCaseGuide = showAddAlertHint
  const advanceOneStep = Boolean(args.guideAdvanceOnly)
  if (openCaseGuide || args.fromGather) {
    session.checkedSteps = []
  }
  const pathPlan = planInvestigationPath({
    facts: session.facts,
    hits,
    checkedSteps: session.checkedSteps,
    lang: args.lang,
    max: 3,
    latestFact: args.newFact,
    inferCoverage: !openCaseGuide && !advanceOneStep,
  })
  const hadPath = Boolean(session.pathSteps?.length)
  // Case open ignores prior step statuses (stale durable sessions / cleared facts).
  // Once a guide path exists, freeze it so mid-case replan cannot grow N/M.
  const freezePath = hadPath && !openCaseGuide
  const frozenLabels = freezePath
    ? new Set((session.pathSteps || []).map((s) => s.label.toLowerCase()))
    : null
  // Persist evidence-inferred coverage so out-of-order pastes stick across turns.
  // When the path is frozen, ignore coverage for skills outside this case's steps.
  if (!openCaseGuide && !advanceOneStep) {
    for (const c of pathPlan.newlyCovered) {
      if (frozenLabels && !frozenLabels.has(c.toLowerCase())) continue
      if (!session.checkedSteps.some((s) => s.toLowerCase() === c.toLowerCase())) {
        session.checkedSteps.push(c)
      }
    }
  }
  session.pathSteps = mergeGuideSteps(
    pathPlan.fullSteps,
    openCaseGuide ? undefined : session.pathSteps,
    { freezePath },
  )
  // Prefer re-ranked remaining steps when latest evidence points elsewhere (mid-case only).
  // Done/Skip stays in Skill.check author order so the next pending step is next.
  const preferIds =
    openCaseGuide || advanceOneStep
      ? undefined
      : pathPlan.fullSteps
          .filter((s) => !s.covered)
          .sort((a, b) => {
            if (b.latestScore !== a.latestScore) return b.latestScore - a.latestScore
            return a.authorIdx - b.authorIdx
          })
          .map((s) => s.id)
  session.pathStepIndex = firstPendingGuideIndex(session.pathSteps, preferIds)
  // A question must not move the operator's current step (card still says 第 N 步).
  if (
    questionMode &&
    typeof prevPathStepIndex === 'number' &&
    prevPathStepIndex >= 0 &&
    prevPathStepIndex < session.pathSteps.length
  ) {
    session.pathStepIndex = prevPathStepIndex
  }
  session.stepAwaiting = session.stepAwaiting || 'none'
  if (session.pathStepIndex < 0) {
    session.pendingPrompt = undefined
  } else {
    session.pendingPrompt = session.pathSteps[session.pathStepIndex]?.label
  }
  const nextSteps =
    session.pathStepIndex >= 0 && session.pathSteps[session.pathStepIndex]
      ? [session.pathSteps[session.pathStepIndex]!.label]
      : pathPlan.nextSteps
  const actions = preferredActions(hits, args.lang, 2)
  // Path overview (= 总分析) once at case open / start_analysis; Done/Skip advances step-only.
  const includeOverview =
    Boolean(args.fromGather) ||
    (!args.guideAdvanceOnly && (!hadPath || Boolean(showAddAlertHint)))
  const summary = buildSummary({
    lang: args.lang,
    severity,
    hits,
    kb,
    facts: session.facts,
    adapted:
      session.facts.length > 1 ||
      session.checkedSteps.length > 0 ||
      pathPlan.reordered ||
      pathPlan.newlyCovered.length > 0,
    newlyCovered: pathPlan.newlyCovered,
    reordered: pathPlan.reordered,
  })

  const primaryByAlertName = hits.length > 0 && hits[0]!.score >= 100
  let bodyExtra: string
  let assistTag = ''
  if (questionMode) {
    // Unlock reasoning + business knowledge only when the duty officer is stuck / asking.
    const quoteOps = await fetchQuoteOpsRag(blob.slice(0, 1500))
    const reasonPrompt =
      args.lang === 'zh-Hans'
        ? '用户在排查中提问或不解。先简短直接回答其问题（可用业务常识／推理），再引用当前 Skill.check／action 原文说明「按 Skill 应怎么做」。不要脱离命中 Skill 另开场景。末尾给出仍建议的下一步。简体中文、emoji 小标题。'
        : args.lang === 'zh-Hant'
          ? '使用者在排查中提問或不解。先簡短回答問題（可用業務常識／推理），再引用當前 Skill.check／action 原文。勿脫離命中 Skill。繁體中文。'
          : 'User is asking or confused mid-investigation. Answer briefly with business reasoning, then tie back to the hit Skill.check/action verbatim. Do not invent another scenario. English.'
    const llm = await enrichWithLlm({
      lang: args.lang,
      question: reasonPrompt,
      context: [
        `USER_QUESTION:\n${args.newFact.slice(0, 1500)}`,
        // Keep every gathered alert when possible — large multi-alert pastes must not drop the last ones.
        `FACTS:\n${blob.slice(0, 14000)}`,
        `SKILLS:\n${hits
          .map((h) => `${h.id} ${h.name}\nCHECK: ${h.check}\nACTION: ${h.action}`)
          .join('\n\n')}`,
        `NEXT:\n${nextSteps.join('\n')}`,
        `KB:\n${kb.map((k) => `${k.title}: ${k.body.slice(0, 1200)}`).join('\n')}`,
        quoteOps ? `QUOTE_OPS_RAG:\n${quoteOps}` : '',
      ]
        .filter(Boolean)
        .join('\n\n'),
      temperature: 0.3,
    })
    bodyExtra = llm
      ? `\n\n${llm}`
      : `\n\n${formatInvestigateQuestionFallback({
          lang: args.lang,
          question: args.newFact,
          hits,
          nextSteps,
        })}`
    assistTag = llm ? ' (question+LLM)' : ' (question)'
  } else {
    // Skills-first: no free-form reasoning — only Skill.check / action + adaptive path.
    bodyExtra = `\n\n${formatInvestigateCore({
      lang: args.lang,
      hits,
      kb,
      facts: session.facts,
      nextSteps,
      covered: pathPlan.covered,
      newlyCovered: pathPlan.newlyCovered,
    })}`
    assistTag = primaryByAlertName ? ' (skills-path)' : ' (skills-path·soft)'
  }

  const rec = await persistOpenIncident({
    chatId: args.msg.chatId,
    openId: args.msg.openId,
    ownerOpenId: args.msg.ownerOpenId || args.msg.openId,
    lang: args.lang,
    facts: session.facts,
    severity,
    hits,
    kb,
    summary: summary + assistTag,
    recommendations: [...nextSteps, ...actions],
    interactions: ensureSessionInteractions(session).interactions,
    existingId: session.lastReportId,
  })
  session.lastReportId = rec.id
  session.preferredLang = args.lang
  await saveSessionDurable(args.msg.chatId, args.msg.openId, session)

  logInbound({
    at: new Date().toISOString(),
    kind: 'investigate',
    chatId: args.msg.chatId,
    openId: args.msg.openId,
    messageId: args.msg.messageId,
    textPreview: args.newFact.slice(0, 80),
    result: `incident:${rec.id};sev:${severity};skills:${hits.map((h) => `${h.id} · ${h.name}`).join(',')}`,
  })

  const invTitle =
    args.lang === 'zh-Hans' || args.lang === 'zh-Hant'
      ? `排查进行中 · ${rec.title}`
      : `Investigation · ${rec.title}`
  // Traditional title variant
  const invTitleFinal =
    args.lang === 'zh-Hant' ? `排查進行中 · ${rec.title}` : invTitle
  const skillLabels = hits.map((h) => `${h.id} · ${h.name}`)

  // Mid-case questions must surface the answer — overview is often skipped after the first path push.
  if (questionMode) {
    const qTitle =
      args.lang === 'zh-Hans'
        ? '排查解答'
        : args.lang === 'zh-Hant'
          ? '排查解答'
          : 'Investigation answer'
    const stepFollow = guideStepReply({
      lang: args.lang,
      session,
      incidentId: rec.id,
      includeOverview: false,
      title: invTitleFinal,
      severity,
      summary: summary + bodyExtra,
      actions,
      skills: skillLabels,
      knowledge: kb.map((k) => k.title),
      riskVerdict: rec.riskVerdict,
      chatId: args.msg.chatId,
      chatType: args.msg.chatType,
    })
    return {
      card: simpleCard(qTitle, (summary + bodyExtra).trim(), 'blue'),
      followUpCards: [
        ...(stepFollow.card ? [stepFollow.card] : []),
        ...(stepFollow.followUpCards || []),
      ],
    }
  }

  return guideStepReply({
    lang: args.lang,
    session,
    incidentId: rec.id,
    includeOverview,
    title: invTitleFinal,
    severity,
    summary: summary + bodyExtra,
    actions,
    skills: skillLabels,
    knowledge: kb.map((k) => k.title),
    riskVerdict: rec.riskVerdict,
    showAddAlertHint,
    chatId: args.msg.chatId,
    chatType: args.msg.chatType,
  })
}

function parseStashedAlerts(value: Record<string, unknown>): string[] {
  const raw = value.alerts
  if (Array.isArray(raw)) {
    return raw.map((a) => String(a || '').trim()).filter(Boolean)
  }
  if (typeof raw === 'string' && raw.trim()) {
    try {
      const parsed = JSON.parse(raw) as unknown
      if (Array.isArray(parsed)) {
        return parsed.map((a) => String(a || '').trim()).filter(Boolean)
      }
    } catch {
      /* ignore */
    }
    return [raw.trim()]
  }
  return []
}

/**
 * Fast durable hydrate for 「开始分析」: stash button alerts into the session
 * and flush before Feishu's 3s card-callback window. Heavy runInvestigation
 * must run after the toast ack (see event.ts) — otherwise error 200341.
 */
async function hydrateStartAnalysisSession(args: {
  openId: string
  chatId: string
  messageId: string
  value: Record<string, unknown>
  chatType: string
  session: InvestigationState
  sessionUser: string
  lang: Lang
  langFromValue: boolean
}): Promise<{
  chatId: string
  sessionUser: string
  session: InvestigationState
  lang: Lang
  hasAlerts: boolean
}> {
  let { chatId, sessionUser, session, lang } = args
  const stashedAlerts = parseStashedAlerts(args.value)
  let hasAlerts = session.facts.some((f) => !f.startsWith('[chat-history]'))
  if (!hasAlerts) {
    const found = await findRecentGatherSession(args.openId)
    if (found) {
      chatId = found.chatId
      sessionUser = found.sessionUser
      session = found.state
      hasAlerts = session.facts.some((f) => !f.startsWith('[chat-history]'))
      if (!args.langFromValue) lang = session.preferredLang || lang
    }
  }
  // Always merge button clips that durable session is missing (empty session or
  // partial recover) — never leave the Nth alert behind when stash still has it.
  if (stashedAlerts.length) {
    const added = mergeStashedAlertsIntoSession(session, stashedAlerts)
    if (added > 0 || session.facts.some((f) => !f.startsWith('[chat-history]'))) {
      session.mode = session.mode === 'investigate' ? session.mode : 'gather_alerts'
      session.preferredLang = lang
      hasAlerts = true
      if (!chatId) chatId = String(args.value.chatId || args.chatId || '').trim()
    }
  }
  if (!hasAlerts) {
    return { chatId, sessionUser, session, lang, hasAlerts: false }
  }
  if (session.mode !== 'gather_alerts' && session.mode !== 'investigate') {
    session.mode = 'gather_alerts'
  }
  session.preferredLang = lang
  const saveChatId = chatId || String(args.value.chatId || '').trim() || `p2p_${args.openId}`
  pushInteraction(session, {
    role: 'user',
    kind: 'command',
    text:
      lang === 'zh-Hans'
        ? '开始分析'
        : lang === 'zh-Hant'
          ? '開始分析'
          : 'Start analysis',
    messageId: args.messageId,
  })
  await saveSessionDurable(saveChatId, sessionUser, session)
  return { chatId: saveChatId, sessionUser, session, lang, hasAlerts: true }
}

/**
 * Card callback hot path: persist stashed alerts / recover gather session
 * without running investigation or logging the tap. Call before returning
 * the Feishu toast so waitUntil handleCardAction sees durable facts.
 */
export async function persistStartAnalysisStash(args: {
  openId: string
  chatId: string
  messageId: string
  value: Record<string, unknown>
  chatType?: string
}): Promise<{ hasAlerts: boolean; chatId: string }> {
  const chatTypeFromValue = String(args.value.chatType || '').trim()
  const chatType =
    args.chatType ||
    (chatTypeFromValue === 'group' || chatTypeFromValue === 'p2p'
      ? chatTypeFromValue
      : 'p2p')
  let chatId =
    String(args.chatId || '').trim() ||
    String(args.value.chatId || args.value.openChatId || '').trim()
  let sessionUser = sessionOpenIdFor(chatType, args.openId)
  let session = await getSessionDurable(chatId, sessionUser)
  const sessionHasWork = (s: InvestigationState) =>
    s.mode !== 'idle' || s.facts.some((f) => !f.startsWith('[chat-history]'))
  if (!sessionHasWork(session) && args.openId.startsWith('ou_') && chatId) {
    const altUser = sessionUser === '__group__' ? args.openId : '__group__'
    const alt = await getSessionDurable(chatId, altUser)
    if (sessionHasWork(alt)) {
      sessionUser = altUser
      session = alt
    }
  }
  const langFromValue = String(args.value.lang || '').trim()
  const lang: Lang =
    langFromValue === 'zh-Hans' || langFromValue === 'zh-Hant' || langFromValue === 'en'
      ? (langFromValue as Lang)
      : session.preferredLang || 'zh-Hans'
  const stashedAlerts = parseStashedAlerts(args.value)
  let hasAlerts = session.facts.some((f) => !f.startsWith('[chat-history]'))
  if (!hasAlerts) {
    const found = await findRecentGatherSession(args.openId)
    if (found) {
      chatId = found.chatId
      sessionUser = found.sessionUser
      session = found.state
      hasAlerts = session.facts.some((f) => !f.startsWith('[chat-history]'))
    }
  }
  if (stashedAlerts.length) {
    const added = mergeStashedAlertsIntoSession(session, stashedAlerts)
    if (added > 0 || session.facts.some((f) => !f.startsWith('[chat-history]'))) {
      session.mode = session.mode === 'investigate' ? session.mode : 'gather_alerts'
      session.preferredLang = lang
      hasAlerts = true
      if (!chatId) chatId = String(args.value.chatId || '').trim()
    }
  }
  if (!hasAlerts) return { hasAlerts: false, chatId }
  if (session.mode !== 'gather_alerts' && session.mode !== 'investigate') {
    session.mode = 'gather_alerts'
  }
  session.preferredLang = lang
  const saveChatId = chatId || String(args.value.chatId || '').trim() || `p2p_${args.openId}`
  await saveSessionDurable(saveChatId, sessionUser, session)
  return { hasAlerts: true, chatId: saveChatId }
}

export async function handleCardAction(args: {
  openId: string
  chatId: string
  messageId: string
  value: Record<string, unknown>
  /** When set (group), session is shared across participants. */
  chatType?: string
}): Promise<BotReply> {
  const reply = await handleCardActionCore(args)
  await mirrorIfStepCardReply(
    reply,
    String(args.value.chatId || args.value.openChatId || args.chatId || ''),
    args.openId,
  )
  // Real OpenAI spend is already metered inside llm.ts — skip estimated double-count.
  if (!consumeRealLlmTurnFlag()) {
    const { recordAgentTurnUsage } = await import('./tokenUsage.js')
    await recordAgentTurnUsage({
      inboundText: `card:${String(args.value?.action || 'action')}`,
      reply,
      source: 'rules',
    })
  }
  return reply
}

async function handleCardActionCore(args: {
  openId: string
  chatId: string
  messageId: string
  value: Record<string, unknown>
  chatType?: string
}): Promise<BotReply> {
  const action = String(args.value.action || '')
  const incidentId = String(args.value.incidentId || '')
  // Do NOT infer group from oc_ prefix — Feishu p2p chats also use oc_ chat ids.
  const chatTypeFromValue = String(args.value.chatType || '').trim()
  const chatType =
    args.chatType ||
    (chatTypeFromValue === 'group' || chatTypeFromValue === 'p2p'
      ? chatTypeFromValue
      : 'p2p')
  // Prefer button-stashed chatId over callback open_chat_id. Yan-only delivery
  // often makes Feishu report the operator DM as open_chat_id while pathSteps
  // live on the original group/p2p key embedded in invButtonRoute.
  const stashedChatId = String(args.value.chatId || args.value.openChatId || '').trim()
  let chatId = stashedChatId || String(args.chatId || '').trim()
  let sessionUser = sessionOpenIdFor(chatType, args.openId)
  let session = await getSessionDurable(chatId, sessionUser)
  const sessionHasWork = (s: InvestigationState) =>
    s.mode !== 'idle' || s.facts.some((f) => !f.startsWith('[chat-history]'))
  // oc_→group heuristic (or missing chatType) often misses the real p2p/group key.
  if (!sessionHasWork(session) && args.openId.startsWith('ou_') && chatId) {
    const altUser = sessionUser === '__group__' ? args.openId : '__group__'
    const alt = await getSessionDurable(chatId, altUser)
    if (sessionHasWork(alt)) {
      sessionUser = altUser
      session = alt
    }
  }
  // Prefer lang stashed on the button (user's language), then session, then ZH desk default.
  const langFromValue = String(args.value.lang || '').trim()
  let lang: Lang =
    langFromValue === 'zh-Hans' || langFromValue === 'zh-Hant' || langFromValue === 'en'
      ? (langFromValue as Lang)
      : session.preferredLang || 'zh-Hans'

  // Guide / end / verdict cards: recover investigate session when chatId was lost
  // (Yan-only redirect, empty open_chat_id, group __group__ vs p2p miss).
  const invActions = new Set([
    'guide_step_done',
    'guide_step_skip',
    'guide_step_supplement',
    'guide_step_supplement_done',
    'guide_step_escalate',
    'escalatee_add_evidence',
    'escalatee_next_step',
    'escalatee_close',
    'escalatee_revert',
    'guide_step_cancel_await',
    'end_investigation',
    'end_and_report',
    'end_without_report',
    'generate_report',
    'set_risk_verdict',
    'archive',
    'step_done',
    'new_alert_replace_confirm',
    'new_alert_as_supplement',
    'new_alert_replace_cancel',
  ])
  // Guide buttons need pathSteps. Hollow mode=investigate (or a newer report_draft
  // without steps) must fall through to findRecent or Skip/Done →「无当前步骤」.
  const guideStepActions = new Set([
    'guide_step_done',
    'guide_step_skip',
    'guide_step_supplement',
    'guide_step_supplement_done',
    'guide_step_escalate',
    'guide_step_cancel_await',
    'step_done',
  ])
  const hasPathSteps = Array.isArray(session.pathSteps) && session.pathSteps.length > 0
  const invLive = session.mode === 'report_draft' || hasPathSteps
  const needGuidePath = guideStepActions.has(action) && !hasPathSteps
  const needAnyInv = invActions.has(action) && !invLive
  if ((needGuidePath || needAnyInv) && args.openId.startsWith('ou_')) {
    const found = await findRecentInvestigateSession(args.openId, {
      preferPathSteps: guideStepActions.has(action) || needGuidePath,
    })
    if (found) {
      chatId = found.chatId
      sessionUser = found.sessionUser
      session = found.state
      if (!langFromValue) lang = session.preferredLang || lang
    }
  }

  if (
    action === 'weekly_opt_toggle' ||
    action === 'weekly_opt_accept' ||
    action === 'weekly_opt_accept_selected' ||
    action === 'weekly_opt_accept_all'
  ) {
    const optGate = await isLarkAdminUser(args.openId, {
      preferChatId: chatId || args.chatId,
    })
    if (!optGate.ok) {
      return {
        card: simpleCard(
          lang === 'en' ? 'Permission denied' : '权限不足',
          adminOnlyDeniedReply(lang, '周报采纳'),
          'orange',
        ),
      }
    }
    const weekKey =
      String(args.value.weekKey || '').trim() || shanghaiWeekKey()
    const hans = lang === 'zh-Hans' || lang === 'zh-Hant'
    let displayName = ''
    try {
      displayName = (await fetchUserDisplayName(args.openId)) || ''
    } catch {
      /* ignore */
    }

    const rebuildWeeklyCard = async (selectedIds?: Iterable<string>) => {
      const snap = await loadWeeklyOptCardSnapshot(weekKey)
      const acceptedIds = await acceptedRecIdsForWeek(weekKey)
      const selected =
        selectedIds || (await getWeeklyOptSelection(weekKey, args.openId))
      if (!snap) return null
      const payload = {
        window: {
          sinceMs: 0,
          untilMs: 0,
          label: weekKey,
          weekKey,
        },
        incidents: [],
        open: 0,
        archived: 0,
        bySeverity: {},
        byRiskVerdict: { clear: 0, at_risk: 0, undetermined: 0 },
        topSkills: [],
        recommendations: snap.items.map((it) => it.text),
        recommendationItems: snap.items,
        markdown: snap.markdown,
        empty: snap.empty,
      }
      return weeklyReportCard(payload, {
        lang: snap.lang || lang,
        acceptedRecIds: acceptedIds,
        selectedRecIds: selected,
      })
    }

    if (action === 'weekly_opt_toggle') {
      const recId = String(args.value.recId || '').trim()
      const alreadyDone = args.value.done === true
      if (alreadyDone || !recId) {
        const card =
          (await rebuildWeeklyCard()) ||
          simpleCard(
            hans ? '周报优化项' : 'Weekly opts',
            hans
              ? '该项已采纳。继续勾选其它项，或点「采纳已选」。'
              : 'Already accepted. Select others, then Accept selected.',
            'grey',
          )
        return { card }
      }
      const { selected } = await toggleWeeklyOptSelection({
        weekKey,
        openId: args.openId,
        recId,
      })
      const card =
        (await rebuildWeeklyCard(selected)) ||
        simpleCard(
          hans ? '已勾选' : 'Selected',
          hans
            ? `已更新勾选（当前 **${selected.size}** 项）。点「采纳已选」写入日志。`
            : `Selection updated (**${selected.size}**). Tap Accept selected to log.`,
          'blue',
        )
      return { card }
    }

    const snap = await loadWeeklyOptCardSnapshot(weekKey)
    const acceptedIds = await acceptedRecIdsForWeek(weekKey)
    let targets: Array<{ text: string; recId: string }> = []

    if (action === 'weekly_opt_accept') {
      // Legacy single-button cards still in chat history.
      const text = String(args.value.text || '').trim()
      const recId = String(args.value.recId || '').trim()
      if (!text && !recId) {
        return {
          card: simpleCard(
            hans ? '无法采纳' : 'Cannot accept',
            hans
              ? '缺少优化项内容，请从周报卡片重新勾选。'
              : 'Missing optimisation text — tick again from the weekly card.',
            'orange',
          ),
        }
      }
      targets = [{ text: text || recId, recId: recId || '' }]
    } else if (action === 'weekly_opt_accept_selected') {
      const selected = await getWeeklyOptSelection(weekKey, args.openId)
      const items = snap?.items || []
      targets = items
        .filter((it) => selected.has(it.id) && !acceptedIds.has(it.id))
        .map((it) => ({ text: it.text, recId: it.id }))
      if (targets.length === 0) {
        const card =
          (await rebuildWeeklyCard(selected)) ||
          simpleCard(
            hans ? '未勾选' : 'Nothing selected',
            hans
              ? '请先点 ☐ 勾选一项或多项，再点「采纳已选」。'
              : 'Select one or more ☐ items, then Accept selected.',
            'orange',
          )
        return { card }
      }
    } else {
      // weekly_opt_accept_all
      const items = snap?.items || []
      targets = items
        .filter((it) => !acceptedIds.has(it.id))
        .map((it) => ({ text: it.text, recId: it.id }))
      if (targets.length === 0 && String(args.value.text || '').trim()) {
        targets = [
          {
            text: String(args.value.text || '').trim(),
            recId: String(args.value.recId || '').trim(),
          },
        ]
      }
      if (targets.length === 0) {
        const card =
          (await rebuildWeeklyCard()) ||
          simpleCard(
            hans ? '无需采纳' : 'Nothing pending',
            hans ? '本周优化项已全部采纳。' : 'All weekly opts already accepted.',
            'grey',
          )
        return { card }
      }
    }

    const batch = await acceptWeeklyOptsBatch({
      weekKey,
      items: targets,
      acceptedBy: args.openId,
      acceptedByName: displayName || undefined,
      source: 'weekly_card',
    })
    const touchedIds = [
      ...batch.accepted.map((e) => e.recId),
      ...batch.already.map((e) => e.recId),
    ]
    await clearWeeklyOptSelection(weekKey, args.openId, touchedIds)
    const weekAccepted = await listAcceptedWeeklyOpts({ weekKey, limit: 200 })
    const refreshed = await rebuildWeeklyCard([])
    const ackEntries =
      batch.accepted.length > 0 ? batch.accepted : batch.already
    const ack = weeklyOptAcceptAckCard(
      lang,
      ackEntries.length === 1 ? ackEntries[0]! : ackEntries,
      batch.accepted.length === 0,
      weekAccepted.length,
    )
    if (refreshed) {
      return { card: refreshed, followUpCards: [ack] }
    }
    return { card: ack }
  }

  if (action === 'weekly_opt_log') {
    const weekKey =
      String(args.value.weekKey || '').trim() || shanghaiWeekKey()
    const entries = await listAcceptedWeeklyOpts({ weekKey, limit: 50 })
    const all =
      entries.length > 0
        ? entries
        : await listAcceptedWeeklyOpts({ limit: 40 })
    return {
      card: weeklyOptAcceptLogCard(
        lang,
        all,
        entries.length > 0 ? weekKey : undefined,
      ),
    }
  }

  if (
    action === 'admin_console_refresh' ||
    action === 'admin_console_cron' ||
    action === 'admin_console_token' ||
    action === 'admin_console_queue'
  ) {
    const gate = await isLarkAdminUser(args.openId, {
      preferChatId: chatId || args.chatId,
    })
    if (!gate.ok) {
      return {
        card: simpleCard(
          lang === 'en' ? 'Permission denied' : '权限不足',
          adminOnlyDeniedReply(lang, '私有控制台'),
          'orange',
        ),
      }
    }
    if (action === 'admin_console_refresh') {
      const { buildAdminConsoleCard } = await import('./adminConsole.js')
      return {
        card: await buildAdminConsoleCard({ lang, openId: args.openId }),
      }
    }
    if (action === 'admin_console_cron') {
      const { buildCronHealthReport } = await import('./cronHealth.js')
      const report = await buildCronHealthReport({ adminOpenId: args.openId })
      return { card: report.card }
    }
    if (action === 'admin_console_token') {
      const { buildTokenUsageCard } = await import('./tokenUsage.js')
      return { card: await buildTokenUsageCard(lang) }
    }
    const { buildSubmissionQueueCard } = await import('./adminConsole.js')
    return { card: await buildSubmissionQueueCard(lang) }
  }

  if (action === 'start_analysis') {
    const hydrated = await hydrateStartAnalysisSession({
      openId: args.openId,
      chatId,
      messageId: args.messageId,
      value: args.value,
      chatType,
      session,
      sessionUser,
      lang,
      langFromValue: Boolean(langFromValue),
    })
    chatId = hydrated.chatId
    sessionUser = hydrated.sessionUser
    session = hydrated.session
    lang = hydrated.lang
    if (!hydrated.hasAlerts) {
      const title =
        lang === 'zh-Hans' ? '还没有告警' : lang === 'zh-Hant' ? '還沒有告警' : 'No alerts yet'
      const body =
        lang === 'zh-Hans'
          ? '请先粘贴一条告警，再点 **开始分析**。'
          : lang === 'zh-Hant'
            ? '請先貼上一條告警，再點 **開始分析**。'
            : 'Paste an alert first, then tap **Start analysis**.'
      return { card: simpleCard(title, body, 'orange') }
    }
    const ownerOpenId =
      args.openId.startsWith('ou_') && args.openId !== '__group__' ? args.openId : undefined
    const fakeMsg: IncomingMessage = {
      messageId: args.messageId,
      chatId: chatId || args.chatId || `p2p_${args.openId}`,
      chatType,
      // Shared group session key for durable state; ownerOpenId is the investigator.
      openId: sessionUser,
      ownerOpenId,
      messageType: 'interactive',
      text: '',
      mentionedBot: true,
      rawContent: '',
    }
    return runInvestigation({
      msg: fakeMsg,
      lang,
      newFact: '',
      fromGather: true,
    })
  }

  const fakeMsg: IncomingMessage = {
    messageId: args.messageId,
    chatId: chatId || args.chatId,
    chatType,
    openId: sessionUser,
    messageType: 'interactive',
    text: '',
    mentionedBot: true,
    rawContent: '',
  }

  if (action === 'review') {
    const incidents = await listIncidentsDurable({ limit: 50 })
    return { card: reviewCard({ lang, incidents }) }
  }

  if (action === 'review_expand') {
    const incidents = await listIncidentsDurable({ limit: 50 })
    const charts = String(args.value.charts || '') === '1'
    return { card: reviewCard({ lang, incidents, expand: { charts } }) }
  }

  if (action === 'incident_expand') {
    const id = incidentId || String(args.value.incidentId || '')
    const inc = id ? await getIncidentDurable(id) : undefined
    if (!inc) {
      const title =
        lang === 'zh-Hans' ? '报告未找到' : lang === 'zh-Hant' ? '報告未找到' : 'Report not found'
      const body =
        lang === 'zh-Hans'
          ? `找不到事故 \`${id || '—'}\`。请返回复盘刷新后重试。`
          : lang === 'zh-Hant'
            ? `找不到事故 \`${id || '—'}\`。請返回複盤刷新後重試。`
            : `Incident \`${id || '—'}\` was not found. Go back to review and refresh.`
      return { card: simpleCard(title, body, 'orange') }
    }
    return {
      card: incidentDetailCard({
        lang,
        incident: inc,
        expand: {
          summary: String(args.value.summary || '') === '1',
          facts: String(args.value.facts || '') === '1',
          timeline: String(args.value.timeline || '') === '1',
        },
      }),
    }
  }

  if (action === 'clear_review_confirm') {
    return handleClearReviewCommand({
      openId: args.openId,
      chatId,
      lang,
      confirmed: true,
    })
  }

  if (action === 'clear_review_cancel') {
    const title =
      lang === 'zh-Hans'
        ? '已取消清空'
        : lang === 'zh-Hant'
          ? '已取消清空'
          : 'Clear cancelled'
    const body =
      lang === 'zh-Hans'
        ? '已取消。复盘历史未改动。发送 **复盘** 可继续查看。'
        : lang === 'zh-Hant'
          ? '已取消。複盤歷史未改動。發送 **複盤** 可繼續查看。'
          : 'Cancelled. Review history unchanged. Say **review** to browse.'
    return { card: simpleCard(title, body, 'turquoise') }
  }

  {
    const { handleMemorySubmitCardAction } = await import('./memorySubmitAgent.js')
    const mem = await handleMemorySubmitCardAction({
      action,
      submissionId: String(args.value.submissionId || ''),
      openId: args.openId,
      chatId,
      lang,
    })
    if (mem) return mem
  }

  if (action === 'open_incident') {
    const id = incidentId || String(args.value.incidentId || '')
    const inc = id ? await getIncidentDurable(id) : undefined
    if (!inc) {
      const title =
        lang === 'zh-Hans' ? '报告未找到' : lang === 'zh-Hant' ? '報告未找到' : 'Report not found'
      const body =
        lang === 'zh-Hans'
          ? `找不到事故 \`${id || '—'}\`。请返回复盘刷新后重试。`
          : lang === 'zh-Hant'
            ? `找不到事故 \`${id || '—'}\`。請返回複盤刷新後重試。`
            : `Incident \`${id || '—'}\` was not found. Go back to review and refresh.`
      return {
        card: {
          ...simpleCard(title, body, 'orange'),
          elements: [
            { tag: 'div', text: { tag: 'lark_md', content: body } },
            {
              tag: 'action',
              actions: [
                {
                  tag: 'button',
                  text: {
                    tag: 'plain_text',
                    content:
                      lang === 'zh-Hans'
                        ? '返回复盘'
                        : lang === 'zh-Hant'
                          ? '返回複盤'
                          : 'Back to review',
                  },
                  type: 'primary',
                  value: { action: 'review' },
                },
              ],
            },
          ],
        },
      }
    }
    return { card: incidentDetailCard({ lang, incident: inc }) }
  }

  if (action === 'set_risk_verdict') {
    const verdict = normalizeRiskVerdict(args.value.verdict)
    const id = incidentId || session.lastReportId || ''
    const thenArchive = String(args.value.then || '') === 'archive'
    if (!verdict || !id) {
      const title =
        lang === 'zh-Hans' ? '判定失败' : lang === 'zh-Hant' ? '判定失敗' : 'Verdict failed'
      const body =
        lang === 'zh-Hans'
          ? '请从排查卡选择：有风险／无风险／尚不明确。'
          : lang === 'zh-Hant'
            ? '請從排查卡選擇：有風險／無風險／尚不明確。'
            : 'Pick At risk / No risk / Unclear on the investigation card.'
      return { card: simpleCard(title, body, 'orange') }
    }
    const inc = await getIncidentDurable(id)
    if (!inc) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '事故未找到' : lang === 'zh-Hant' ? '事故未找到' : 'Not found',
          `ID \`${id}\``,
          'orange',
        ),
      }
    }
    inc.riskVerdict = verdict
    inc.riskVerdictAt = Date.now()
    inc.riskVerdictBy = args.openId || 'operator'
    if (
      args.openId.startsWith('ou_') &&
      (!inc.openId || inc.openId === '__group__' || !inc.openId.startsWith('ou_'))
    ) {
      inc.openId = args.openId
    }
    inc.updatedAt = Date.now()
    pushInteraction(session, {
      role: 'user',
      kind: 'command',
      text:
        lang === 'zh-Hans'
          ? `最终判定：${riskVerdictLabel(verdict, lang)}`
          : lang === 'zh-Hant'
            ? `最終判定：${riskVerdictLabel(verdict, lang)}`
            : `Final verdict: ${riskVerdictLabel(verdict, lang)}`,
      messageId: args.messageId,
    })
    if (thenArchive) {
      await upsertIncidentDurable(inc)
      await saveSessionDurable(chatId || args.chatId, sessionUser, session)
      return archiveIncidentAndShowReview({
        lang,
        chatId: chatId || args.chatId,
        openId: sessionUser,
        incidentId: id,
      })
    }
    if (session.mode === 'report_draft' && session.lastReportMarkdown) {
      session.lastReportMarkdown = syncReportBodyWithVerdict(
        session.lastReportMarkdown,
        inc.riskVerdict,
        lang,
      )
      inc.summary = session.lastReportMarkdown.slice(0, 1200)
    }
    await upsertIncidentDurable(inc)
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    if (session.mode === 'report_draft' && session.lastReportMarkdown) {
      const title =
        lang === 'zh-Hans'
          ? '排查过程报告'
          : lang === 'zh-Hant'
            ? '排查過程報告'
            : 'Investigation report'
      return {
        card: investigationReportDraftCard({
          lang,
          title,
          body: session.lastReportMarkdown,
          incidentId: id,
          riskVerdict: inc.riskVerdict,
        }),
      }
    }
    return { card: incidentDetailCard({ lang, incident: inc }) }
  }

  if (action === 'archive') {
    const id = incidentId || session.lastReportId
    await clearEscalationsForCase(chatId || args.chatId)
    if (!id) {
      // No case id — treat any leftover open case as mid-exit · 无风险, then clear.
      await closeIncidentAsInvestigatedNoRisk({
        incidentId: session.lastReportId,
        openId: args.openId,
        reason: 'archive_without_id',
      })
      await clearSessionDurable(chatId || args.chatId, sessionUser)
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '已结束' : lang === 'zh-Hant' ? '已結束' : 'Closed',
          lang === 'zh-Hans'
            ? '会话已清除。请贴上新告警开始排查。'
            : lang === 'zh-Hant'
              ? '會話已清除。請貼上新告警開始排查。'
              : 'Session cleared. Paste a new alert to start investigation.',
          'green',
        ),
      }
    }
    return archiveIncidentAndShowReview({
      lang,
      chatId: chatId || args.chatId,
      openId: sessionUser,
      incidentId: id,
    })
  }

  if (action === 'end_investigation') {
    // Already chose 生成报告 / 不生成报告 — don't reset to pending (that would unlock old buttons).
    const priorEnd = endAskOptionLock(session)
    if (priorEnd.locked) return forbiddenEndAskOptionReply(lang, priorEnd)
    closeOpenSupplementRound(session, 'end_investigation', args.messageId)
    session.stepAwaiting = 'none'
    session.endAskChoice = 'pending'
    pushInteraction(session, {
      role: 'user',
      kind: 'command',
      text: 'end_investigation',
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    return {
      card: investigationEndAskReportCard({
        lang,
        incidentId: incidentId || session.lastReportId || '',
        stepId: String(args.value.stepId || ''),
        chatId: chatId || args.chatId,
        chatType,
      }),
    }
  }

  if (action === 'end_and_report' || action === 'generate_report') {
    const endLock = endAskOptionLock(session)
    if (endLock.locked) return forbiddenEndAskOptionReply(lang, endLock)
    session.endAskChoice = 'end_and_report'
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    return replyProceedInvestigationReport({
      session,
      lang,
      chatId: args.chatId,
      openId: args.openId,
      messageId: args.messageId,
    })
  }

  if (
    action === 'new_alert_replace_confirm' ||
    action === 'new_alert_as_supplement' ||
    action === 'new_alert_replace_cancel'
  ) {
    // The button carries a copy of the alert: a stale / duplicate callback must not
    // lose the paste just because another instance already consumed the session stash.
    const stashed =
      String(session.pendingCommandText || '').trim() ||
      String(args.value.alertText || '').trim()
    session.pendingCommand = undefined
    session.pendingCommandText = undefined
    session.pendingCommandAt = undefined
    if (action === 'new_alert_replace_cancel') {
      await saveSessionDurable(chatId || args.chatId, sessionUser, session)
      return {
        card: simpleCard(
          lang === 'zh-Hans' || lang === 'zh-Hant' ? '已取消' : 'Cancelled',
          lang === 'zh-Hans'
            ? '已取消。继续当前排查即可。'
            : lang === 'zh-Hant'
              ? '已取消。繼續當前排查即可。'
              : 'Cancelled. Continue the current investigation.',
          'grey',
        ),
      }
    }
    if (!stashed) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' || lang === 'zh-Hant' ? '无新告警内容' : 'No alert text',
          lang === 'zh-Hans'
            ? '没有找到刚才粘贴的告警内容，请重新粘贴。'
            : 'Could not find the pasted alert — please paste again.',
          'orange',
        ),
      }
    }
    const alreadyGathered = (): boolean => {
      if (session.mode !== 'gather_alerts') return false
      const have = new Set(
        session.facts
          .filter((f) => !f.startsWith('[chat-history]'))
          .map((f) => normalizeGatherFact(f)),
      )
      const chunks = splitGatherAlerts(stashed)
      return chunks.length > 0 && chunks.every((c) => have.has(normalizeGatherFact(c)))
    }
    if (action === 'new_alert_replace_confirm' && alreadyGathered()) {
      // Duplicate tap: the first callback already replaced the case — show the same gather card.
      await saveSessionDurable(chatId || args.chatId, sessionUser, session)
      return {
        card: alertGatherCard({
          lang,
          alerts: gatherAlertFacts(session.facts),
          chatId: chatId || args.chatId,
          chatType: chatType === 'group' ? 'group' : 'p2p',
        }),
      }
    }
    if (action === 'new_alert_as_supplement') {
      const supplementKey = `supplement:${stashed.slice(0, 2000)}`
      const alreadySupplemented = (session.interactions || []).some(
        (i) => i.kind === 'evidence' && i.text === supplementKey,
      )
      session.stepAwaiting = 'supplement'
      await saveSessionDurable(chatId || args.chatId, sessionUser, session)
      if (alreadySupplemented) {
        // Duplicate tap: do not double-count the evidence; re-show the open supplement prompt.
        return ingestSupplementEvidence({
          msg: {
            messageId: args.messageId,
            chatId: chatId || args.chatId,
            chatType: chatType === 'group' ? 'group' : 'p2p',
            openId: args.openId,
            messageType: 'text',
            text: '',
            mentionedBot: true,
            rawContent: '',
          },
          lang,
          session,
          text: '',
        })
      }
      return ingestSupplementEvidence({
        msg: {
          messageId: args.messageId,
          chatId: chatId || args.chatId,
          chatType: chatType === 'group' ? 'group' : 'p2p',
          openId: args.openId,
          messageType: 'text',
          text: stashed,
          mentionedBot: true,
          rawContent: stashed,
        },
        lang,
        session,
        text: stashed,
      })
    }
    // Replace: close current as 无风险 and gather the new alert.
    await closeIncidentAsInvestigatedNoRisk({
      incidentId: incidentId || session.lastReportId,
      openId: args.openId,
      reason: 'new_alert_replaces_open_case',
    })
    session.lastReportId = undefined
    resetInvestigationSession(session, {
      reason: 'new_alert_replaces_open_case',
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    return replyAlertGather({
      msg: {
        messageId: args.messageId,
        chatId: chatId || args.chatId,
        chatType: chatType === 'group' ? 'group' : 'p2p',
        openId: args.openId,
        messageType: 'text',
        text: stashed,
        mentionedBot: true,
        rawContent: stashed,
      },
      lang,
      session,
      newFact: stashed,
      freshCase: true,
    })
  }

  if (action === 'end_without_report') {
    const endLock = endAskOptionLock(session)
    if (endLock.locked) return forbiddenEndAskOptionReply(lang, endLock)
    // Persist lock before slow I/O so a concurrent tap of the other option sees it.
    session.endAskChoice = 'end_without_report'
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    await clearEscalationsForCase(chatId || args.chatId)
    const endedId = incidentId || session.lastReportId || ''
    // Mid-exit: record as investigated · 无风险 (no formal archive-after-report).
    await closeIncidentAsInvestigatedNoRisk({
      incidentId: endedId,
      openId: args.openId,
      reason: 'end_without_report',
    })
    session.mode = 'idle'
    session.lastReportId = undefined
    session.lastReportMarkdown = undefined
    // Drop prior alerts so the next paste cannot show「已收集 2 条」with this case.
    clearCaseEvidence(session)
    // clearCaseEvidence wipes endAskChoice — restore so old ask-card buttons stay locked.
    session.endAskChoice = 'end_without_report'
    pushInteraction(session, {
      role: 'user',
      kind: 'command',
      text: 'end_without_report',
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    const title =
      lang === 'zh-Hans'
        ? '排查已结束'
        : lang === 'zh-Hant'
          ? '排查已結束'
          : 'Investigation ended'
    const body =
      lang === 'zh-Hans'
        ? '已结束排查（未生成报告）。本案已记为 **排查过 · 无风险**。**下一步：** 可贴新告警重新开始。'
        : lang === 'zh-Hant'
          ? '已結束排查（未生成報告）。本案已記為 **排查過 · 無風險**。**下一步：** 可貼新告警重新開始。'
          : 'Ended without a report. Recorded as **investigated · no risk**. **Next:** paste a new alert to restart.'
    return {
      card: {
        config: { wide_screen_mode: true },
        header: {
          template: 'grey',
          title: { tag: 'plain_text', content: title },
        },
        elements: [{ tag: 'div', text: { tag: 'lark_md', content: body } }],
      },
    }
  }

  if (action === 'guide_step_done') {
    const steps = session.pathSteps || []
    const stepId = String(args.value.stepId || '')
    const optionLock = guideStepOptionLock(session, stepId)
    if (optionLock.locked) return forbiddenGuideStepOptionReply(lang, optionLock)
    const idx = resolveGuideStepIndex(session, stepId)
    const step = idx >= 0 ? steps[idx] : undefined
    if (!step) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '无当前步骤' : lang === 'zh-Hant' ? '無當前步驟' : 'No current step',
          lang === 'zh-Hans'
            ? '请先贴告警开始排查。'
            : lang === 'zh-Hant'
              ? '請先貼告警開始排查。'
              : 'Paste an alert to start investigation.',
          'wathet',
        ),
      }
    }
    // Done → mark complete and push the next step card immediately.
    // (Evidence can still be added via 补充信息; requiring a paste here left
    // operators with only a toast when card.reply failed after the callback.)
    session.pathStepIndex = idx
    session.pendingPrompt = step.label
    step.status = 'done'
    session.stepAwaiting = 'none'
    if (!session.checkedSteps.some((s) => s.toLowerCase() === step.label.toLowerCase())) {
      session.checkedSteps.push(step.label)
    }
    pushInteraction(session, {
      role: 'user',
      kind: 'step_done',
      text: `guide_step_done:${step.id}`,
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    const doneFact =
      lang === 'zh-Hans'
        ? `值班人员已完成步骤：${step.label}`
        : lang === 'zh-Hant'
          ? `值班人員已完成步驟：${step.label}`
          : `Operator marked step done: ${step.label}`
    return runInvestigation({
      msg: fakeMsg,
      lang,
      newFact: doneFact,
      markStepDone: true,
      guideAdvanceOnly: true,
    })
  }

  if (action === 'guide_step_cancel_await') {
    const steps = session.pathSteps || []
    const stepId = String(args.value.stepId || '')
    const idx = resolveGuideStepIndex(session, stepId)
    const step = idx >= 0 ? steps[idx] : undefined
    if (!step) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '无当前步骤' : lang === 'zh-Hant' ? '無當前步驟' : 'No current step',
          lang === 'zh-Hans'
            ? '请先贴告警开始排查。'
            : lang === 'zh-Hant'
              ? '請先貼告警開始排查。'
              : 'Paste an alert to start investigation.',
          'wathet',
        ),
      }
    }
    session.pathStepIndex = idx
    closeOpenSupplementRound(session, 'cancel_await', args.messageId)
    session.stepAwaiting = 'none'
    session.pendingPrompt = step.label
    session.escalation = undefined
    pushInteraction(session, {
      role: 'user',
      kind: 'command',
      text: `guide_step_cancel_await:${step.id}`,
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    const skillAction =
      session.lastHits.find((h) => h.id === step.skillId)?.action ||
      loadSkills().find((s) => s.id === step.skillId)?.action ||
      ''
    return {
      card: investigationStepGuideCard({
        lang,
        step,
        stepIndex: idx,
        totalSteps: steps.length,
        incidentId: incidentId || session.lastReportId || '',
        escalateRoles: escalateRolesForStep(step, skillAction),
        decisionBranches: decisionBranchesForStep(session, step.skillId),
        chatId: chatId || args.chatId,
        chatType,
      }),
    }
  }

  if (action === 'guide_step_supplement') {
    const steps = session.pathSteps || []
    const stepId = String(args.value.stepId || '')
    const optionLock = guideStepOptionLock(session, stepId, action)
    if (optionLock.locked) return forbiddenGuideStepOptionReply(lang, optionLock)
    const idx = resolveGuideStepIndex(session, stepId)
    const step = idx >= 0 ? steps[idx] : undefined
    if (!step) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '无当前步骤' : lang === 'zh-Hant' ? '無當前步驟' : 'No current step',
          lang === 'zh-Hans'
            ? '请先贴告警开始排查。'
            : lang === 'zh-Hant'
              ? '請先貼告警開始排查。'
              : 'Paste an alert to start investigation.',
          'wathet',
        ),
      }
    }
    session.pathStepIndex = idx
    session.stepAwaiting = 'supplement'
    session.pendingPrompt = step.label
    pushInteraction(session, {
      role: 'user',
      kind: 'command',
      text: `guide_step_supplement:${step.id}`,
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    return {
      card: investigationSupplementPromptCard({
        lang,
        step,
        stepIndex: idx,
        totalSteps: steps.length,
        incidentId: incidentId || session.lastReportId || '',
        chatId: chatId || args.chatId,
        chatType,
      }),
    }
  }

  if (action === 'guide_step_supplement_done') {
    const steps = session.pathSteps || []
    const stepId = String(args.value.stepId || '')
    const idx = resolveGuideStepIndex(session, stepId)
    const step = idx >= 0 ? steps[idx] : undefined
    if (!step) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '无当前步骤' : lang === 'zh-Hant' ? '無當前步驟' : 'No current step',
          lang === 'zh-Hans'
            ? '请先贴告警开始排查。'
            : lang === 'zh-Hant'
              ? '請先貼告警開始排查。'
              : 'Paste an alert to start investigation.',
          'wathet',
        ),
      }
    }
    const collected = supplementRoundItems(session)
    session.pathStepIndex = idx
    session.stepAwaiting = 'none'
    session.pendingPrompt = step.label
    pushInteraction(session, {
      role: 'user',
      kind: 'command',
      text: `guide_step_supplement_done:${step.id}:${collected.length}`,
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    const skillAction =
      session.lastHits.find((h) => h.id === step.skillId)?.action ||
      loadSkills().find((s) => s.id === step.skillId)?.action ||
      ''
    return {
      card: investigationSupplementDoneCard({
        lang,
        step,
        stepIndex: idx,
        totalSteps: steps.length,
        collectedItems: collected,
        incidentId: incidentId || session.lastReportId || '',
        escalateRoles: escalateRolesForStep(step, skillAction),
        chatId: chatId || args.chatId,
        chatType,
      }),
    }
  }

  if (action === 'guide_step_skip') {
    const steps = session.pathSteps || []
    const stepId = String(args.value.stepId || '')
    const optionLock = guideStepOptionLock(session, stepId)
    if (optionLock.locked) return forbiddenGuideStepOptionReply(lang, optionLock)
    const idx = resolveGuideStepIndex(session, stepId)
    const step = idx >= 0 ? steps[idx] : undefined
    if (!step) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '无当前步骤' : lang === 'zh-Hant' ? '無當前步驟' : 'No current step',
          lang === 'zh-Hans'
            ? '请先贴告警开始排查。'
            : lang === 'zh-Hant'
              ? '請先貼告警開始排查。'
              : 'Paste an alert to start investigation.',
          'wathet',
        ),
      }
    }
    session.pathStepIndex = idx
    session.pendingPrompt = step.label
    if (step.required) {
      session.stepAwaiting = 'required_skip_reply'
      pushInteraction(session, {
        role: 'user',
        kind: 'step_skip',
        text: `guide_step_skip_required:${step.id}`,
        messageId: args.messageId,
      })
      await saveSessionDurable(chatId || args.chatId, sessionUser, session)
      return {
        card: investigationRequiredSkipPromptCard({
          lang,
          step,
          stepIndex: idx,
          totalSteps: steps.length,
          incidentId: incidentId || session.lastReportId || '',
          chatId: chatId || args.chatId,
          chatType,
        }),
      }
    }
    // Optional: skip immediately and advance.
    step.status = 'skipped'
    session.stepAwaiting = 'none'
    if (!session.checkedSteps.some((s) => s.toLowerCase() === step.label.toLowerCase())) {
      session.checkedSteps.push(step.label)
    }
    pushInteraction(session, {
      role: 'user',
      kind: 'step_skip',
      text: `guide_step_skip_optional:${step.id}`,
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    const skipFact =
      lang === 'zh-Hans'
        ? `值班人员跳过可选步骤：${step.label}`
        : lang === 'zh-Hant'
          ? `值班人員跳過可選步驟：${step.label}`
          : `Operator skipped optional step: ${step.label}`
    return runInvestigation({
      msg: fakeMsg,
      lang,
      newFact: skipFact,
      markStepDone: true,
      guideAdvanceOnly: true,
    })
  }

  // Senior (escalatee) actions on the escalate briefing card.
  if (
    action === 'escalatee_add_evidence' ||
    action === 'escalatee_next_step' ||
    action === 'escalatee_close' ||
    action === 'escalatee_revert'
  ) {
    const pending = await getEscalationPending(args.openId)
    if (!pending) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' || lang === 'zh-Hant' ? '升级已结束' : 'Escalation closed',
          lang === 'zh-Hans'
            ? '没有进行中的升级任务（可能已交回／结束）。'
            : lang === 'zh-Hant'
              ? '沒有進行中的升級任務（可能已交回／結束）。'
              : 'No active escalation (already handed back or closed).',
          'grey',
        ),
      }
    }
    const escLang = pending.lang || lang
    const { opSessionUser, opChatType } = operatorSessionKeys(pending)
    const opSession = await getSessionDurable(pending.operatorChatId, opSessionUser)

    if (action === 'escalatee_add_evidence') {
      await patchEscalationPending(args.openId, { awaitingEvidence: true })
      return {
        card: simpleCard(
          escLang === 'en' ? 'Add evidence' : escLang === 'zh-Hant' ? '補充證據' : '补充证据',
          escLang === 'en'
            ? 'Reply with evidence / findings for this step. It will be logged without advancing.'
            : escLang === 'zh-Hant'
              ? '請直接回覆本步要補充的證據／結論。會記入時間線，但不會自動進入下一步。'
              : '请直接回复本步要补充的证据／结论。会记入时间线，但不会自动进入下一步。',
          'wathet',
        ),
      }
    }

    if (action === 'escalatee_next_step') {
      const canned =
        escLang === 'en'
          ? 'Next step (senior)'
          : escLang === 'zh-Hant'
            ? '進入下一步（升級方）'
            : '进入下一步（升级方）'
      return (
        (await ingestEscalateeFeedback({
          escalateeOpenId: args.openId,
          escalateeChatId: args.chatId,
          messageId: args.messageId || `escalatee_next_${Date.now()}`,
          text: canned,
        })) || {
          card: simpleCard(
            escLang === 'en' ? 'Could not advance' : '无法进入下一步',
            escLang === 'en'
              ? 'Escalation session missing — ask the operator to escalate again.'
              : '升级会话已失效，请让升级方重新点升级。',
            'orange',
          ),
        }
      )
    }

    if (action === 'escalatee_close') {
      // End the operator case (ask-report flow).
      pushInteraction(opSession, {
        role: 'user',
        kind: 'command',
        text: `escalatee_close:${pending.stepId}`,
        messageId: args.messageId,
      })
      opSession.stepAwaiting = 'none'
      opSession.escalation = undefined
      await saveSessionDurable(pending.operatorChatId, opSessionUser, opSession)
      await clearEscalationPending(args.openId)
      const endReply = await handleCardAction({
        openId: pending.operatorOpenId,
        chatId: pending.operatorChatId,
        messageId: args.messageId || `escalatee_close_${Date.now()}`,
        value: {
          action: 'end_investigation',
          stepId: pending.stepId,
          incidentId: pending.incidentId || opSession.lastReportId || '',
        },
        chatType: opChatType,
      })
      const cards: Record<string, unknown>[] = []
      if (endReply?.card) cards.push(endReply.card)
      for (const c of endReply?.followUpCards || []) cards.push(c)
      if (cards.length) await deliverCardsToOperator(pending, cards)
      return {
        card: simpleCard(
          escLang === 'en' ? 'Case closing' : '已发起结束排查',
          escLang === 'en'
            ? 'Handed close to the operator — they will see the end-case prompt.'
            : '已通知升级方结束排查（对方会看到是否生成报告的选项）。',
          'green',
        ),
      }
    }

    // escalatee_revert — hand back without advancing.
    opSession.stepAwaiting = 'none'
    opSession.escalation = undefined
    opSession.pathStepIndex =
      opSession.pathSteps?.findIndex((s) => s.id === pending.stepId) ??
      opSession.pathStepIndex
    pushInteraction(opSession, {
      role: 'user',
      kind: 'command',
      text: `escalatee_revert:${pending.stepId}`,
      messageId: args.messageId,
    })
    await saveSessionDurable(pending.operatorChatId, opSessionUser, opSession)
    await clearEscalationPending(args.openId)
    const steps = opSession.pathSteps || []
    const idx =
      steps.findIndex((s) => s.id === pending.stepId) >= 0
        ? steps.findIndex((s) => s.id === pending.stepId)
        : opSession.pathStepIndex ?? 0
    const step = steps[idx]
    if (step && opSession.mode === 'investigate') {
      const skillAction =
        opSession.lastHits.find((h) => h.id === step.skillId)?.action ||
        loadSkills().find((s) => s.id === step.skillId)?.action ||
        ''
      await deliverCardsToOperator(pending, [
        simpleCard(
          escLang === 'zh-Hans'
            ? '升级已交回'
            : escLang === 'zh-Hant'
              ? '升級已交回'
              : 'Escalation handed back',
          escLang === 'en'
            ? 'Senior handed the case back — continue from the step options.'
            : '升级方已交回本案，请从当前步骤继续。',
          'blue',
        ),
        investigationStepGuideCard({
          lang: opSession.preferredLang || escLang,
          step,
          stepIndex: idx,
          totalSteps: steps.length,
          incidentId: pending.incidentId || opSession.lastReportId || '',
          escalateRoles: escalateRolesForStep(step, skillAction),
          decisionBranches: decisionBranchesForStep(opSession, step.skillId),
          chatId: pending.operatorChatId,
          chatType: opChatType,
        }),
      ])
    } else {
      await deliverCardsToOperator(pending, [
        simpleCard(
          escLang === 'en' ? 'Escalation handed back' : '升级已交回',
          escLang === 'en'
            ? 'Senior handed the case back.'
            : '升级方已交回本案。',
          'blue',
        ),
      ])
    }
    return {
      card: simpleCard(
        escLang === 'en' ? 'Handed back' : '已交回升级方',
        escLang === 'en'
          ? 'The operator can continue from the current step.'
          : '已交回升级方，对方可从当前步骤继续操作。',
        'green',
      ),
    }
  }

  if (action === 'guide_step_escalate') {
    const steps = session.pathSteps || []
    const stepId = String(args.value.stepId || '')
    const optionLock = guideStepOptionLock(session, stepId)
    if (optionLock.locked) return forbiddenGuideStepOptionReply(lang, optionLock)
    const idx = resolveGuideStepIndex(session, stepId)
    const step = idx >= 0 ? steps[idx] : undefined
    if (!step) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '无当前步骤' : lang === 'zh-Hant' ? '無當前步驟' : 'No current step',
          lang === 'zh-Hans'
            ? '请先贴告警开始排查。'
            : lang === 'zh-Hant'
              ? '請先貼告警開始排查。'
              : 'Paste an alert to start investigation.',
          'wathet',
        ),
      }
    }
    const skillAction =
      session.lastHits.find((h) => h.id === step.skillId)?.action ||
      loadSkills().find((s) => s.id === step.skillId)?.action ||
      ''
    // Delivery is ALWAYS Yan Haixiang by unique open_id — ignore button roles / SOP peers.
    void args.value.roles
    void args.value.targetName
    void escalateRolesForStep(step, skillAction)
    const resolved = await resolveEscalateOpenIds([])
    const rolesFinal = [ESCALATE_TARGET_NAME]
    if (!resolved.targetOpenId || !resolved.openIds.length) {
      return {
        card: simpleCard(
          lang === 'zh-Hans' || lang === 'zh-Hant' ? '无法升级' : 'Cannot escalate',
          lang === 'zh-Hans'
            ? `升级对象固定为 **${ESCALATE_TARGET_NAME}**（open_id），但未配置 \`LARK_ADMIN_OPEN_ID\`／\`LARK_YAN_OPEN_ID\`。`
            : lang === 'zh-Hant'
              ? `升級對象固定為 **${ESCALATE_TARGET_NAME}**（open_id），但未配置 \`LARK_ADMIN_OPEN_ID\`／\`LARK_YAN_OPEN_ID\`。`
              : `Escalate always targets **${ESCALATE_TARGET_NAME}** by open_id — set \`LARK_ADMIN_OPEN_ID\` / \`LARK_YAN_OPEN_ID\`.`,
          'orange',
        ),
      }
    }
    const caseId = incidentId || session.lastReportId || ''
    const timeline = formatInteractionLog(
      ensureSessionInteractions(session).interactions,
      lang,
    )
    const factsMd = (session.facts || [])
      .filter((f) => !f.startsWith('[chat-history]'))
      .map((f, i) => `${i + 1}. ${f.replace(/\s+/g, ' ').trim().slice(0, 400)}`)
      .join('\n')
    let operatorName = ''
    try {
      operatorName = (await fetchUserDisplayName(args.openId)) || ''
    } catch {
      operatorName = ''
    }
    const briefing = investigationEscalateBriefingCard({
      lang,
      roles: rolesFinal,
      stepId: step.id,
      stepLabel: step.label,
      stepIndex: idx,
      totalSteps: steps.length,
      incidentId: caseId || undefined,
      operatorName: operatorName || undefined,
      factsMarkdown: factsMd || (lang === 'en' ? '(none)' : '（暂无）'),
      timelineMarkdown: timeline,
      targetOpenId: resolved.targetOpenId,
    })
    const { sendCardToOpenId } = await import('./client.js')
    let notified = 0
    for (const oid of resolved.openIds) {
      if (oid === args.openId) continue
      try {
        await sendCardToOpenId(oid, briefing)
        await rememberEscalationPending(oid, {
          operatorChatId: chatId || args.chatId,
          operatorOpenId: args.openId,
          operatorSessionUser: sessionUser,
          operatorChatType: chatType,
          incidentId: caseId || undefined,
          stepId: step.id,
          stepLabel: step.label,
          stepIndex: idx,
          totalSteps: steps.length,
          roles: rolesFinal,
          lang,
          at: Date.now(),
          factsPreview: factsMd.slice(0, 2000),
          timelinePreview: timeline.slice(0, 3500),
          awaitingFeedback: true,
          mirroredStepKey: `${idx}:${steps.length}:${step.id}`,
        })
        notified += 1
      } catch {
        /* try next recipient */
      }
    }
    // If only self matched (UAT), still DM self so the briefing is visible.
    if (!notified && resolved.openIds[0]) {
      try {
        await sendCardToOpenId(resolved.openIds[0], briefing)
        await rememberEscalationPending(resolved.openIds[0], {
          operatorChatId: chatId || args.chatId,
          operatorOpenId: args.openId,
          operatorSessionUser: sessionUser,
          operatorChatType: chatType,
          incidentId: caseId || undefined,
          stepId: step.id,
          stepLabel: step.label,
          stepIndex: idx,
          totalSteps: steps.length,
          roles: rolesFinal,
          lang,
          at: Date.now(),
          factsPreview: factsMd.slice(0, 2000),
          timelinePreview: timeline.slice(0, 3500),
          awaitingFeedback: true,
          mirroredStepKey: `${idx}:${steps.length}:${step.id}`,
        })
        notified = 1
      } catch {
        /* ignore */
      }
    }

    session.pathStepIndex = idx
    session.pendingPrompt = step.label
    session.stepAwaiting = 'escalate_feedback'
    session.escalation = {
      stepId: step.id,
      stepLabel: step.label,
      stepIndex: idx,
      roles: rolesFinal,
      openIds: resolved.openIds,
      at: Date.now(),
    }
    pushInteraction(session, {
      role: 'user',
      kind: 'escalate',
      text: `guide_step_escalate:${step.id}→${rolesFinal.join('/')};notified=${notified}`,
      messageId: args.messageId,
    })
    await saveSessionDurable(chatId || args.chatId, sessionUser, session)
    return {
      card: investigationEscalatedWaitingCard({
        lang,
        step,
        stepIndex: idx,
        totalSteps: steps.length,
        roles: rolesFinal,
        notifiedCount: notified,
        incidentId: caseId || undefined,
        chatId: chatId || args.chatId,
        chatType,
        targetOpenId: resolved.targetOpenId || undefined,
      }),
    }
  }

  // Kept for older cards still in chat history
  if (action === 'step_done') {
    // Legacy button → same as guide Done (advance to next step).
    return handleCardAction({
      ...args,
      value: {
        ...args.value,
        action: 'guide_step_done',
        stepId: session.pathSteps?.[session.pathStepIndex ?? 0]?.id || '',
      },
    })
  }

  if (action === 'alert_nudge_ack') {
    const {
      ackAlertNudgeDurable,
      buildAlertNudgeAckCard,
      loadNudgeState,
    } = await import('./alertNudge.js')
    const { rememberAdminOpenId, resolveAdminOpenId, sendCardToOpenId } =
      await import('./client.js')
    rememberAdminOpenId(args.openId, 'nudge_ack')
    const before = await loadNudgeState()
    const st = await ackAlertNudgeDurable(args.openId)
    const openId = st?.openId || before?.openId || args.openId
    const ackCard = buildAlertNudgeAckCard({
      openId,
      alertAt: st?.alertAt || before?.alertAt || Date.now(),
      ackedAt: st?.ackedAt || Date.now(),
      sendCount: st?.sendCount ?? before?.sendCount ?? 0,
      alertPreview: st?.alertPreview || before?.alertPreview,
    })
    // Report TTR to the @mentioned person (Yan).
    try {
      const admin = await resolveAdminOpenId({ preferChatId: args.chatId })
      const target = admin.openId || openId
      if (target && target.startsWith('ou_') && target !== args.openId) {
        await sendCardToOpenId(target, ackCard)
      }
    } catch {
      /* best-effort DM */
    }
    return { card: ackCard }
  }

  // Market card: switch OKX K-line interval (15m / 1H / 4H / 1D) in place.
  if (action === 'market_kline_tf') {
    const { isKlineIntervalBar, rebuildMarketCardForInterval, resolveMarketLang } =
      await import('./market.js')
    const barRaw = String(args.value.bar || '1H')
    const bar = isKlineIntervalBar(barRaw) ? barRaw : '1H'
    const mode = String(args.value.mode || '') === 'daily' ? 'daily' : 'hourly'
    // Prefer live session language over the lang baked into the button when the card was sent.
    const cardLang = resolveMarketLang(
      session.preferredLang || String(args.value.lang || lang || 'zh-Hans'),
    )
    const card = await rebuildMarketCardForInterval({ bar, mode, lang: cardLang })
    return { card }
  }

  // Always return a card so callback-token delivery can update the message.
  return {
    card: simpleCard(
      lang === 'zh-Hans' ? '未知操作' : lang === 'zh-Hant' ? '未知操作' : 'Unknown action',
      lang === 'zh-Hans'
        ? `未识别的按钮：\`${action || '—'}\`。请重新打开步骤卡，或回复 **help**。`
        : lang === 'zh-Hant'
          ? `未識別的按鈕：\`${action || '—'}\`。請重新打開步驟卡，或回覆 **help**。`
          : `Unrecognized button: \`${action || '—'}\`. Re-open the step card, or reply **help**.`,
      'orange',
    ),
  }
}

export async function handleMessage(msg: IncomingMessage): Promise<BotReply | null> {
  const reply = await handleMessageCore(msg)
  await mirrorIfStepCardReply(reply, msg.chatId, msg.openId)
  if (reply) {
    // Real OpenAI spend is already metered inside llm.ts — skip estimated double-count.
    if (!consumeRealLlmTurnFlag()) {
      const { recordAgentTurnUsage } = await import('./tokenUsage.js')
      await recordAgentTurnUsage({
        inboundText: msg.text || msg.rawContent || '',
        reply,
        source: 'rules',
      })
    }
  } else {
    consumeRealLlmTurnFlag()
  }
  return reply
}

async function handleMessageCore(msg: IncomingMessage): Promise<BotReply | null> {
  if (!msg.messageId) return null

  // Load Haixiang-approved Skills/KB overlays before catalogue / RAG reads.
  try {
    const { hydrateMemoryOverlays } = await import('./memorySubmit.js')
    await hydrateMemoryOverlays()
  } catch {
    /* ignore */
  }

  // Forwarded cards / merge_forward / reply-to-alert often lack body in the event —
  // re-fetch via message API before intent routing (otherwise empty → greeting).
  let inbound = msg
  try {
    const { enrichIncomingEvidence } = await import('./parse.js')
    inbound = await enrichIncomingEvidence(msg)
  } catch {
    inbound = msg
  }

  // Groups share one investigation session so auto-captured alerts + later @replies
  // from any participant continue the same case.
  const sessionUser = sessionOpenIdFor(inbound.chatType, inbound.openId)
  const realOpenId = msg.openId
  if (sessionUser !== inbound.openId) {
    inbound = {
      ...inbound,
      openId: sessionUser,
      ownerOpenId: realOpenId.startsWith('ou_') ? realOpenId : inbound.ownerOpenId,
    }
  } else if (realOpenId.startsWith('ou_')) {
    inbound = { ...inbound, ownerOpenId: realOpenId }
  }

  // Group silence nudge: only an unattended alert card (other app / forward) arms it.
  // A person's text, including one that mentions 告警, never starts the 3-minute timer.
  {
    const ct = (inbound.chatType || '').toLowerCase()
    const isGroup = ct === 'group' || ct === 'topic' || ct === 'topic_group'
    if (isGroup && inbound.chatId && isUnattendedAlertCard(inbound) && looksLikeGroupAutoAlert(inbound)) {
      try {
        const { armAlertNudgeFromGroupAlert } = await import('./alertNudge.js')
        const { resolveAdminOpenId } = await import('./client.js')
        const admin = await resolveAdminOpenId({ preferChatId: inbound.chatId })
        await armAlertNudgeFromGroupAlert({
          chatId: inbound.chatId,
          openId: admin.openId,
          alertAt: Date.now(),
          alertPreview: (inbound.text || '').trim().slice(0, 200),
        })
      } catch {
        /* nudge arming must not block the main reply */
      }
    }
  }

  // Image / file / share first → understand & reiterate before relevance judgement
  let workingText = inbound.text
  let attachmentDigest: string | null = null
  let attachmentKind = 'share'
  const userCaption = (inbound.text || '').trim()
  const session = await getSessionDurable(inbound.chatId, inbound.openId)
  // Desk default ZH. detectLang mirrors the user's latest message language:
  // EN keyword commands → en; 简体/繁體 commands → matching ZH; share-meta / soft acks stay sticky.
  const langFallback = session.preferredLang || 'zh-Hans'
  let lang = detectLang(inbound.text || '', langFallback)
  if (
    looksLikeShareOrFileMeta(inbound.text || '') &&
    (langFallback === 'zh-Hans' || langFallback === 'zh-Hant')
  ) {
    lang = langFallback
  }

  const attachmentMsg = isAttachmentMessage(
    inbound.messageType,
    inbound.text || '',
    inbound.imageKey,
  )
  if (inbound.messageType === 'image' || inbound.imageKey) {
    attachmentKind = 'image'
    attachmentDigest = await handleImage(inbound, lang)
    workingText = userCaption ? `${userCaption}\n\n${attachmentDigest}` : attachmentDigest
    lang = detectLang(workingText, lang)
  } else if (attachmentMsg && inbound.messageType !== 'merge_forward') {
    // merge_forward is already expanded above — don't treat placeholder as a doc share.
    attachmentKind =
      inbound.messageType === 'file' || inbound.messageType === 'media' ? 'file' : 'share'
    attachmentDigest = await ingestShareOrFile(inbound, lang)
    workingText = userCaption && !looksLikeShareOrFileMeta(userCaption)
      ? `${userCaption}\n\n${attachmentDigest}`
      : attachmentDigest
    lang = detectLang(`${userCaption}\n${attachmentDigest}`, lang)
  } else if (inbound.messageType === 'post' && /\|/.test(inbound.text)) {
    // Tables in post often flatten with spaces; keep as investigate evidence
    workingText = `[table/post]\n${inbound.text}`
  }

  // Pasted alerts often carry Chinese labels; keep the user's session language
  // when they started in English (e.g. "Investigate" → Chinese depth alert).
  {
    const evidenceProbe = workingText || inbound.text || ''
    const isEvidence =
      looksLikeIncidentEvidence(evidenceProbe) ||
      /\[(forwarded_card|merge_forward|replied_alert|table\/post)\]/i.test(evidenceProbe)
    lang = stickSessionLangOnEvidence(
      evidenceProbe,
      lang,
      session.preferredLang || langFallback,
      isEvidence && !isGatherInstructionOnly(evidenceProbe),
    )
  }

  if (attachmentDigest) {
    session.lastAttachmentSummary = attachmentDigest.slice(0, 2000)
    session.lastAttachmentKind = attachmentKind
  }
  // Only language-free messages (empty @, bare mention, soft ack) keep the session language.
  // Command keywords like「排查」/「investigate」 are explicit language switches — follow them.
  const softLangNoise =
    SOFT_ACK_RE.test(workingText.trim()) ||
    isBareBotMention(workingText) ||
    (!workingText.trim() && inbound.mentionedBot)
  if (!softLangNoise || !session.preferredLang) {
    session.preferredLang = lang
  } else {
    lang = session.preferredLang
  }
  await saveSessionDurable(inbound.chatId, inbound.openId, session)
  // Remember chat + user language for cron / market cards (简体 ≠ 繁體)
  void rememberChatMarketLang(inbound.chatId, lang, inbound.openId)

  // Escalatee DM first — before soft-command clarify / intent routing steals the turn.
  let skipEscalateeIngest = false
  if (inbound.openId) {
    const escPendingEarly = await getEscalationPending(inbound.openId)
    // After they reply, the row stays for mirroring; their plain DMs are chat until the next step.
    const escalateeAwaiting =
      Boolean(escPendingEarly) &&
      (escPendingEarly!.awaitingFeedback !== false || Boolean(escPendingEarly!.awaitingEvidence))
    if (escPendingEarly && escalateeAwaiting) {
      const escTextEarly = workingText
        .replace(/\[(forwarded_card|merge_forward|replied_alert)\]\s*/gi, '')
        .trim()
      if (/^(?:取消升级|取消升級|cancel\s*escalat(?:ion)?)\s*$/i.test(escTextEarly)) {
        await clearEscalationsForOperator(
          escPendingEarly.operatorChatId,
          escPendingEarly.operatorOpenId,
        )
        return {
          card: simpleCard(
            lang === 'zh-Hans' || lang === 'zh-Hant' ? '已退出升级反馈' : 'Left escalation',
            lang === 'zh-Hans'
              ? '已退出升级反馈模式。可继续普通对话；操作员侧升级状态已清理。'
              : lang === 'zh-Hant'
                ? '已退出升級反饋模式。可繼續普通對話；操作員側升級狀態已清理。'
                : 'Left escalation feedback mode. You can chat normally again.',
            'grey',
          ),
        }
      }
      if (
        /^(?:闲聊|閒聊|chat|help|帮助|幫助)\s*$/i.test(escTextEarly) ||
        (looksLikeInvestigationQuestion(escTextEarly) &&
          !looksLikeIncidentEvidence(escTextEarly) &&
          !escPendingEarly.awaitingEvidence)
      ) {
        // Fall through to normal chat / FAQ — do not advance the operator case.
        skipEscalateeIngest = true
      }
      if (!skipEscalateeIngest) {
        if (escPendingEarly.awaitingEvidence) {
          const ingestedEv = await ingestEscalateeEvidenceOnly({
            escalateeOpenId: inbound.openId,
            messageId: inbound.messageId,
            text: escTextEarly || workingText,
          })
          if (ingestedEv) return ingestedEv
        }
        if (
          escPendingEarly.operatorOpenId !== inbound.openId ||
          escPendingEarly.operatorChatId !== inbound.chatId
        ) {
          const ingested = await ingestEscalateeFeedback({
            escalateeOpenId: inbound.openId,
            escalateeChatId: inbound.chatId,
            messageId: inbound.messageId,
            text: escTextEarly || workingText,
          })
          if (ingested) return ingested
        }
      }
    }
  }

  // Pending soft-command confirm — yes runs it; no / chat continues as chatbot
  let forcedIntent: PendingCommandIntent | null = null
  let skipCommandConfirm = false
  if (session.pendingCommand && session.pendingCommandAt && Date.now() - session.pendingCommandAt < 15 * 60_000) {
    const pending = session.pendingCommand
    const pendingText = session.pendingCommandText || workingText
    if (looksLikeCommandConfirm(workingText)) {
      session.pendingCommand = undefined
      session.pendingCommandText = undefined
      session.pendingCommandAt = undefined
      await saveSessionDurable(msg.chatId, msg.openId, session)
      workingText = pendingText
      forcedIntent = pending
      skipCommandConfirm = true
    } else if (
      looksLikeCommandCancel(workingText) ||
      looksLikePureChat(workingText) ||
      isCasualChat(workingText)
    ) {
      session.pendingCommand = undefined
      session.pendingCommandText = undefined
      session.pendingCommandAt = undefined
      await saveSessionDurable(msg.chatId, msg.openId, session)
      if (looksLikeCommandCancel(workingText)) {
        const replyTitle =
          lang === 'zh-Hans' ? '已进入聊天模式' : lang === 'zh-Hant' ? '已進入聊天模式' : 'Chat mode'
        const body =
          lang === 'zh-Hans'
            ? '好的，先不执行指令。直接说你的问题即可；若要跑预定义命令（行情／排查／早报等），再说一次明确关键词或回 **确认**。'
            : lang === 'zh-Hant'
              ? '好的，先不執行指令。直接說你的問題即可；若要跑預定義命令，再說一次明確關鍵詞或回 **確認**。'
              : 'Okay — chat mode. Ask anything; to run a predefined command, send a clear keyword or reply **yes**.'
        return { card: simpleCard(replyTitle, body, 'blue') }
      }
      // Fall through as normal chat with cleared pending
    }
  } else if (session.pendingCommand) {
    session.pendingCommand = undefined
    session.pendingCommandText = undefined
    session.pendingCommandAt = undefined
    await saveSessionDurable(msg.chatId, msg.openId, session)
  }

  // Alert nudge —「知道了」must stop (never fall through to greeting soft-ack)
  {
    const {
      isNudgeActiveDurable,
      isNudgeArmedOrActiveDurable,
      looksLikeNudgeAck,
      looksLikeNudgeExplainQuestion,
      formatNudgeExplainReply,
      ackAlertNudgeDurable,
      buildAlertNudgeAckCard,
      loadNudgeState,
    } = await import('./alertNudge.js')
    if (looksLikeNudgeAck(workingText)) {
      const st0 = await loadNudgeState()
      const shouldAck =
        Boolean(st0?.active) ||
        Boolean(st0?.armed) ||
        Boolean(st0?.sendCount) ||
        (await isNudgeActiveDurable()) ||
        (await isNudgeArmedOrActiveDurable())
      if (shouldAck) {
        const { rememberAdminOpenId, resolveAdminOpenId, sendCardToOpenId } =
          await import('./client.js')
        rememberAdminOpenId(msg.openId, 'nudge_ack_text')
        const st = await ackAlertNudgeDurable(msg.openId)
        const openId = st?.openId || st0?.openId || msg.openId
        const ackCard = buildAlertNudgeAckCard({
          openId,
          alertAt: st?.alertAt || st0?.alertAt || Date.now(),
          ackedAt: st?.ackedAt || Date.now(),
          sendCount: st?.sendCount ?? st0?.sendCount ?? 0,
          alertPreview: st?.alertPreview || st0?.alertPreview,
        })
        try {
          const admin = await resolveAdminOpenId({ preferChatId: inbound.chatId })
          const target = admin.openId || openId
          if (target && target.startsWith('ou_') && target !== msg.openId) {
            await sendCardToOpenId(target, ackCard)
          }
        } catch {
          /* best-effort */
        }
        return { card: ackCard }
      }
    }
    if (looksLikeNudgeExplainQuestion(workingText)) {
      const st = await loadNudgeState()
      if (st || (await isNudgeActiveDurable()) || (await isNudgeArmedOrActiveDurable())) {
        return {
          card: simpleCard(
            lang === 'zh-Hans' || lang === 'zh-Hant' ? '关于「新告警」提醒' : 'About the alert nudge',
            formatNudgeExplainReply(lang, st),
            'orange',
          ),
        }
      }
    }
  }

  // Forwarded cards / alert markers must never fall through to greeting.
  const looksForwardedCard =
    inbound.messageType === 'interactive' ||
    inbound.messageType === 'merge_forward' ||
    /\[(forwarded_card|merge_forward|replied_alert)\]/i.test(workingText)
  // A reply or thread message is not evidence by itself: group users reply to bot cards all
  // day, so only the text decides (commands and greetings keep their intent).
  const replyToMessage = Boolean(inbound.parentId || inbound.rootId)

  let intent =
    forcedIntent ||
    classifyIntent(workingText, {
      inInvestigateSession:
        session.mode === 'investigate' ||
        session.mode === 'gather_alerts' ||
        session.mode === 'report_draft',
      mentionedBot: inbound.mentionedBot,
      chatType: inbound.chatType,
    })

  // Open 补充信息 round: soft command matches (e.g. 12bps → market) are supplement evidence.
  // Explicit commands, questions and life chat still route normally.
  if (
    !forcedIntent &&
    session.mode === 'investigate' &&
    session.stepAwaiting === 'supplement' &&
    workingText.trim() &&
    !isExplicitCommand(workingText.trim()) &&
    !looksLikeInvestigationQuestion(workingText) &&
    !looksLikePureChat(workingText) &&
    !isCasualChat(workingText) &&
    !/^(?:取消补充|取消補充|取消|cancel|返回步骤|返回步驟|back)\s*$/i.test(workingText.trim())
  ) {
    intent = 'followup'
  }

  if (
    (looksForwardedCard && (intent === 'greeting' || intent === 'ack_mention' || !workingText.trim())) ||
    (replyToMessage && !workingText.trim())
  ) {
    intent = 'investigate'
  }
  if (
    (looksForwardedCard || replyToMessage) &&
    intent !== 'investigate' &&
    intent !== 'followup' &&
    !isExplicitCommand(workingText.trim(), intent) &&
    looksLikeIncidentEvidence(workingText)
  ) {
    intent = 'investigate'
  }
  // A keyword command typed by the user overwrites whatever flow is open (gather,
  // investigation, report draft, supplement round) and then routes as a fresh command.
  // Archive and report requests need the open case, so they are not overwrites.
  if (
    !forcedIntent &&
    intent !== 'archive' &&
    intent !== 'inv_report' &&
    isExplicitCommand(workingText.trim(), intent) &&
    (session.mode !== 'idle' || session.facts.length > 0 || Boolean(session.pendingCommandText))
  ) {
    if (session.mode !== 'idle') {
      await clearEscalationsForCase(inbound.chatId)
    }
    await overwriteSessionFlow(session, inbound.chatId, inbound.openId)
  }
  // Multi-participant group: alert post without @ → always open investigation.
  if (
    !inbound.mentionedBot &&
    looksLikeGroupAutoAlert(inbound) &&
    intent !== 'followup' &&
    intent !== 'inv_report' &&
    intent !== 'archive'
  ) {
    intent = 'investigate'
  }

  // Report draft: free chat revises the full report; archive finishes review.
  if (session.mode === 'report_draft') {
    // Skills / knowledge catalogue IDs (L1-21, ve-doc-checklist, …) open the
    // node page immediately — never revise the draft or show the soft tip.
    if (looksLikeNodeIdReply(workingText)) {
      const node = resolveNodeById(workingText)
      if (node) {
        return {
          card: nodeDetailCard({
            lang,
            kind: node.kind,
            id: node.id,
            title: node.title,
            body: node.body,
          }),
        }
      }
    }
    // 「文档」/ wiki / Feishu docs — open Wiki/Docs, never revise the draft.
    if (isLarkWikiQuestion(workingText)) {
      return handleWikiAsk(lang, workingText, msg.openId)
    }
    if (intent === 'archive') {
      return handleCardAction({
        openId: msg.openId,
        chatId: msg.chatId,
        messageId: msg.messageId,
        value: { action: 'archive', incidentId: session.lastReportId || '' },
      })
    }
    if (intent === 'review') {
      const incidents = await listIncidentsDurable({ limit: 50 })
      return { card: reviewCard({ lang, incidents }) }
    }
    if (intent === 'inv_report') {
      return replyProceedInvestigationReport({
        session,
        lang,
        chatId: inbound.chatId,
        openId: inbound.openId,
        messageId: inbound.messageId,
      })
    }
    // New alert / investigate command while draft open = mid-exit → 排查过 · 无风险,
    // then gather (with alert) or the bare「排查」start prompt — never re-show the draft.
    if (intent === 'investigate') {
      await closeIncidentAsInvestigatedNoRisk({
        incidentId: session.lastReportId,
        openId: inbound.openId,
        reason: 'abandon_report_draft',
      })
      session.lastReportId = undefined
      session.lastReportMarkdown = undefined
      session.facts = session.facts.filter((f) => f.startsWith('[chat-history]'))
      session.interactions = []
      session.checkedSteps = []
      session.pathSteps = undefined
      session.pathStepIndex = undefined
      session.stepAwaiting = 'none'
      session.pendingPrompt = undefined
      session.escalation = undefined
      session.endAskChoice = undefined
      session.mode = 'idle'
      await saveSessionDurable(inbound.chatId, inbound.openId, session)
      const { own: draftOwn, repliedAlert: draftQuoted } =
        splitOwnTextAndRepliedAlert(workingText)
      const draftOwnClean = stripInvestigateCommandPrefix(draftOwn)
      const draftFact =
        draftQuoted.replace(/\[(forwarded_card|merge_forward)\]\s*/gi, '').trim() ||
        (draftOwnClean &&
        !isGatherInstructionOnly(draftOwnClean) &&
        looksLikeIncidentEvidence(draftOwnClean)
          ? draftOwnClean
          : '')
      if (draftFact) {
        return replyAlertGather({
          msg: inbound,
          lang,
          session,
          newFact: draftFact,
          freshCase: true,
        })
      }
      const title =
        lang === 'zh-Hans' ? '开始排查' : lang === 'zh-Hant' ? '開始排查' : 'Start investigation'
      const body =
        lang === 'zh-Hans'
          ? [
              '请先说明要排查的问题，例如：',
              '',
              '• 粘贴告警原文／截图／表格',
              '• 或简述：合约、指标、阈值、时间、现象',
              '',
              '_发 **排查** + 内容，或直接贴告警即可。_',
            ].join('\n')
          : lang === 'zh-Hant'
            ? [
                '請先說明要排查的問題，例如：',
                '',
                '• 貼上告警原文／截圖／表格',
                '• 或簡述：合約、指標、閾值、時間、現象',
                '',
                '_發 **排查** + 內容，或直接貼告警即可。_',
              ].join('\n')
            : [
                'Please specify the issue first, for example:',
                '',
                '• Paste the alert text / screenshot / table',
                '• Or briefly: contract, metric, threshold, time, symptom',
                '',
                '_Send **investigate** + details, or just paste the alert._',
              ].join('\n')
      return { card: simpleCard(title, body, 'wathet') }
    }
    if (
      // Skills / KB catalogue node IDs (e.g. L1-21) must open the skill page,
      // not the report-draft soft tip.
      looksLikeNodeIdReply(workingText) ||
      intent === 'greeting' ||
      intent === 'ack_mention' ||
      intent === 'help' ||
      intent === 'market' ||
      intent === 'weekly' ||
      intent === 'weekly_opt_log' ||
      intent === 'admin_console' ||
      intent === 'cron_health' ||
      intent === 'token_usage' ||
      intent === 'memory_queue' ||
      intent === 'memory_log' ||
      intent === 'oscillation' ||
      intent === 'daily_market' ||
      intent === 'skills' ||
      intent === 'knowledge' ||
      intent === 'alert_optimize' ||
      intent === 'safety' ||
      intent === 'offtopic'
    ) {
      // fall through to normal handlers (do not treat as report edits)
    } else if (workingText.trim() && looksLikeReportEditInstruction(workingText)) {
      return reviseReportDraft({
        session,
        lang,
        chatId: inbound.chatId,
        openId: inbound.openId,
        messageId: inbound.messageId,
        instruction: workingText.trim(),
      })
    } else if (workingText.trim()) {
      // Chat / questions /「先不改」escape — answer without revising or re-dumping the draft.
      if (
        looksLikePureChat(workingText) ||
        looksLikeSemanticQuestion(workingText) ||
        looksLikeInvestigationQuestion(workingText) ||
        /^(?:闲聊|閒聊|chat|先不改|不改了|取消报告|取消報告)\s*$/i.test(workingText.trim())
      ) {
        // Fall through to greeting / general_risk / market handlers; keep report_draft mode.
      } else {
        // Ambiguous short noise — tip how to edit without rewriting.
        const cleanBody = scrubReportMarkdown(session.lastReportMarkdown || '')
        if (cleanBody !== (session.lastReportMarkdown || '').trim()) {
          session.lastReportMarkdown = cleanBody
          await saveSessionDurable(inbound.chatId, inbound.openId, session)
        }
        return {
          card: investigationReportDraftCard({
            lang,
            title:
              lang === 'zh-Hans'
                ? '排查过程报告'
                : lang === 'zh-Hant'
                  ? '排查過程報告'
                  : 'Investigation report',
            body: cleanBody.slice(0, 9000),
            incidentId: session.lastReportId || '',
            riskVerdict: session.lastReportId
              ? (await getIncidentDurable(session.lastReportId))?.riskVerdict
              : undefined,
          }),
        }
      }
    }
  }

  if (intent === 'greeting' || intent === 'ack_mention') {
    // Empty @mention / hi only — never greet on a forwarded alert card.
    if (looksForwardedCard) {
      const title =
        lang === 'zh-Hans' ? '开始排查' : lang === 'zh-Hant' ? '開始排查' : 'Start investigation'
      const body =
        lang === 'zh-Hans'
          ? '收到转发／引用的消息，但卡片正文读取失败或权限不足。请直接粘贴告警文字，或确认应用已开通「获取单聊、群组消息」读权限。'
          : lang === 'zh-Hant'
            ? '收到轉發／引用的訊息，但卡片正文讀取失敗或權限不足。請直接貼上告警文字，或確認應用已開通「獲取單聊、群組訊息」讀權限。'
            : 'Got a forward/reply, but could not read the card body (or lacking message-read scope). Paste the alert text, or grant im:message:readonly.'
      return { card: simpleCard(title, body, 'orange') }
    }
    // Mid-case bare @ / empty open — re-show context instead of capabilities greeting (#15).
    // A typed greeting (你好) gets the greeting card and leaves the case where it is.
    const reshowContext = !workingText.trim() || intent === 'ack_mention'
    if (reshowContext && session.mode === 'investigate' && (session.pathSteps?.length || 0) > 0) {
      const steps = session.pathSteps || []
      const idx = resolveGuideStepIndex(session, '')
      const step = idx >= 0 ? steps[idx] : undefined
      if (step) {
        const skillAction =
          session.lastHits.find((h) => h.id === step.skillId)?.action ||
          loadSkills().find((s) => s.id === step.skillId)?.action ||
          ''
        return {
          card: investigationStepGuideCard({
            lang,
            step,
            stepIndex: idx,
            totalSteps: steps.length,
            incidentId: session.lastReportId || '',
            escalateRoles: escalateRolesForStep(step, skillAction),
            decisionBranches: decisionBranchesForStep(session, step.skillId),
            chatId: inbound.chatId,
            chatType: inbound.chatType,
          }),
        }
      }
    }
    if (
      reshowContext &&
      session.mode === 'gather_alerts' &&
      session.facts.some((f) => !f.startsWith('[chat-history]'))
    ) {
      return {
        card: alertGatherCard({
          lang,
          alerts: gatherAlertFacts(session.facts),
          chatId: inbound.chatId,
          chatType: inbound.chatType,
        }),
      }
    }
    if (reshowContext && session.mode === 'report_draft' && session.lastReportMarkdown) {
      return {
        card: investigationReportDraftCard({
          lang,
          title:
            lang === 'zh-Hans'
              ? '排查过程报告'
              : lang === 'zh-Hant'
                ? '排查過程報告'
                : 'Investigation report',
          body: scrubReportMarkdown(session.lastReportMarkdown).slice(0, 9000),
          incidentId: session.lastReportId || '',
          riskVerdict: session.lastReportId
            ? (await getIncidentDurable(session.lastReportId))?.riskVerdict
            : undefined,
        }),
      }
    }
    // Token usage is a private daily DM to Yan (18:00 SGT) — not on greeting.
    // @Haixiang only in the UAT footer (by open_id), not in feature bullets.
    const admin = await resolveAdminOpenId({ preferChatId: inbound.chatId })
    return { card: greetingCard(lang, greetingReply(lang, admin.openId)) }
  }

  if (intent === 'help') {
    return { card: helpCard(lang, helpReply(lang)) }
  }

  if (intent === 'safety') {
    const hit = detectSafetyViolation(workingText) || 'pii'
    return { text: safetyReply(lang, hit) }
  }

  // 1) explicit command → execute  2) unsure → ask  3) not a command → chat
  const disposition = resolveTurnDisposition(workingText, intent, {
    skipConfirm: skipCommandConfirm,
  })
  if (disposition === 'chat' && intent !== 'followup' && intent !== 'general_risk') {
    // Soft-matched workflow that we are sure is NOT a command → chat mode
    intent = 'general_risk'
  }
  if (disposition === 'clarify') {
    session.pendingCommand = intent as PendingCommandIntent
    session.pendingCommandText = workingText
    session.pendingCommandAt = Date.now()
    await saveSessionDurable(msg.chatId, msg.openId, session)
    const { title } = pendingCommandLabel(intent, lang)
    return {
      card: simpleCard(title, commandConfirmPrompt(lang, intent, workingText), 'wathet'),
    }
  }

  // Attachments: always understand & reiterate before relevance judgement
  if (attachmentDigest) {
    const riskRelated = attachmentLooksRiskRelated(attachmentDigest)
    const captionCmd =
      /^(?:market|investigate|help|skills?|knowledge|kb|review|dashboard|weekly|done|行情|市况|市況|排查|帮助|幫助|技能|知识库|知識庫|复盘|複盤|看板|周报|週報|完成|文档|文檔|说明|說明)(?:\s|$)/i.test(
        userCaption,
      )
    const continueAsEvidence =
      session.mode === 'investigate' ||
      intent === 'investigate' ||
      intent === 'followup' ||
      (riskRelated && looksLikeIncidentEvidence(attachmentDigest) && intent === 'general_risk')
    if (!captionCmd && !continueAsEvidence) {
      const title =
        lang === 'zh-Hans' || lang === 'zh-Hant' ? '附件理解' : 'Attachment understanding'
      return {
        card: simpleCard(
          title,
          formatAttachmentUnderstanding({
            lang,
            kind: attachmentKind,
            digest: attachmentDigest,
            riskRelated,
            userAsk:
              userCaption && !looksLikeShareOrFileMeta(userCaption) ? userCaption : undefined,
          }),
          riskRelated ? 'blue' : 'wathet',
        ),
      }
    }
  }

  // `offtopic` intent is retired (negative-list only). Fall through to chat / Q&A.

  // AIPO Lark API UAT: Wiki / Docs read (authorized, read-only) before generic access gate
  if (isLarkWikiQuestion(workingText) || isLarkWikiQuestion(userCaption)) {
    // “你能读取这里面的数据吗” — prefer last attachment digest over capability-only FAQ
    if (
      /(能|可以|可否|能不能).{0,8}(读|讀|读取|讀取|查看)|(can\s+you\s+read)/i.test(userCaption || workingText) &&
      !/\bwiki\b|(飞书|飛書).{0,6}(wiki|文档|文檔)/i.test(userCaption || workingText)
    ) {
      const prior = session.lastAttachmentSummary
      if (prior) {
        return {
          card: simpleCard(
            lang === 'zh-Hans' ? '附件理解' : lang === 'zh-Hant' ? '附件理解' : 'Attachment understanding',
            formatAttachmentUnderstanding({
              lang,
              kind: session.lastAttachmentKind || 'share',
              digest: prior,
              riskRelated: attachmentLooksRiskRelated(prior),
              userAsk: userCaption || workingText,
            }),
            'blue',
          ),
        }
      }
      return {
        card: simpleCard(
          lang === 'zh-Hans' ? '文档读取' : lang === 'zh-Hant' ? '文檔讀取' : 'Doc read',
          sharedDocReadReply(lang),
          'blue',
        ),
      }
    }
    return handleWikiAsk(lang, workingText, msg.openId)
  }

  // User asks for admin/DB/prod/secrets the bot cannot reach → contact @Yan Haixiang.
  // Only skip when this is a long alert paste that also happens to mention admin/DB.
  const accessAsk = needsInaccessibleAccess(workingText)
  const looksLikeLongAlertPaste =
    workingText.length > 200 &&
    /告警|报警|報警|\balert\b|\bseverity\b|剔除|偏差|无有效源|無有效源|\bbps\b/i.test(workingText)
  if (accessAsk && !looksLikeLongAlertPaste) {
    const title =
      lang === 'zh-Hans' ? '无法访问' : lang === 'zh-Hant' ? '無法訪問' : 'Access unavailable'
    return { card: simpleCard(title, accessUnavailableReply(lang), 'orange') }
  }

  if (intent === 'market') {
    // Match the user's current session language — 简体 / 繁體 / en are distinct.
    const marketLang = resolveMarketLang(session.preferredLang || lang)
    const snap = await fetchMarketSnapshot()
    const base = formatMarketAnswer(snap, marketLang, workingText)
    // Structured hourly card mirrors the web desk — only LLM-enrich when the user asked a free-form market question.
    const bareMarket = /^(market|markets|行情|市况|市況|趋势|趨勢|gold|xau|xauusd)$/i.test(
      workingText.trim(),
    )
    const llm = bareMarket
      ? null
      : await enrichWithLlm({
          lang: marketLang,
          question: workingText,
          context: base,
        })
    const bareNote = bareMarket
      ? marketLang === 'zh-Hans'
        ? '_小时规则扫报 · 非 AI 早报。要 LLM 信源摘要请发 **每日早报**。_'
        : marketLang === 'zh-Hant'
          ? '_小時規則掃報 · 非 AI 早報。要 LLM 信源摘要請發 **每日早報**。_'
          : '_Hourly rules scan · not the AI morning brief. Send **daily 24h** for LLM source summary._'
      : ''
    return {
      card: await buildMarketCard({
        title: hourlyMarketTitle(marketLang),
        snap,
        lang: marketLang,
        question: workingText,
        mode: 'hourly',
        appendix: llm ? `---\n${llm}` : bareNote ? `---\n${bareNote}` : '',
        template: 'wathet',
      }),
    }
  }

  if (intent === 'review') {
    const incidents = await listIncidentsDurable({ limit: 50 })
    return { card: reviewCard({ lang, incidents }) }
  }

  if (intent === 'clear_review') {
    return handleClearReviewCommand({
      openId: realOpenId,
      chatId: msg.chatId,
      lang,
      confirmed: isClearReviewConfirmCommand(workingText),
    })
  }

  if (intent === 'memory_submit') {
    const { handleMemorySubmitMessage } = await import('./memorySubmitAgent.js')
    return handleMemorySubmitMessage({
      text: workingText,
      openId: realOpenId,
      chatId: msg.chatId,
      lang,
    })
  }

  if (intent === 'skills') {
    return { card: skillsCatalogCard({ lang, skills: loadSkills() }) }
  }

  if (intent === 'knowledge') {
    return { card: knowledgeCatalogCard({ lang, knowledge: loadKnowledge() }) }
  }

  if (intent === 'alert_optimize') {
    return { card: alertOptimizeCard(lang) }
  }

  // After catalogue: user replies with a node ID → open that Skills / KB entry
  if (looksLikeNodeIdReply(workingText)) {
    const node = resolveNodeById(workingText)
    if (node) {
      return {
        card: nodeDetailCard({
          lang,
          kind: node.kind,
          id: node.id,
          title: node.title,
          body: node.body,
        }),
      }
    }
  }

  // Persist every user turn that belongs to (or starts) an investigation case.
  const shouldLogInteraction =
    session.mode === 'investigate' ||
    session.mode === 'report_draft' ||
    intent === 'investigate' ||
    intent === 'followup' ||
    intent === 'inv_report' ||
    intent === 'archive' ||
    isStepDoneCommand(workingText)
  if (shouldLogInteraction && workingText.trim()) {
    pushInteraction(session, {
      role: 'user',
      kind: classifyUserInteractionKind(workingText),
      text: workingText,
      messageId: inbound.messageId,
    })
    await saveSessionDurable(inbound.chatId, inbound.openId, session)
  }

  if (intent === 'weekly') {
    const report = buildWeeklyReport(
      await listIncidentsDurable({ status: 'all', limit: 200 }),
      Date.now(),
      lang,
    )
    const acceptedIds = await acceptedRecIdsForWeek(report.window.weekKey)
    const selectedIds = await getWeeklyOptSelection(
      report.window.weekKey,
      inbound.openId,
    )
    await rememberWeeklyOptCard({
      weekKey: report.window.weekKey,
      lang,
      markdown: report.markdown,
      empty: report.empty,
      items: report.recommendationItems,
    })
    return {
      card: weeklyReportCard(report, {
        lang,
        acceptedRecIds: acceptedIds,
        selectedRecIds: selectedIds,
      }),
    }
  }

  if (intent === 'weekly_opt_log') {
    const weekKey = shanghaiWeekKey()
    const entries = await listAcceptedWeeklyOpts({ weekKey, limit: 50 })
    const all =
      entries.length > 0
        ? entries
        : await listAcceptedWeeklyOpts({ limit: 40 })
    return {
      card: weeklyOptAcceptLogCard(
        lang,
        all,
        entries.length > 0 ? weekKey : undefined,
      ),
    }
  }

  if (
    intent === 'admin_console' ||
    intent === 'cron_health' ||
    intent === 'token_usage' ||
    intent === 'memory_queue' ||
    intent === 'memory_log'
  ) {
    // Group turns rewrite inbound.openId to the shared session key; admin gates need the sender.
    const gate = await isLarkAdminUser(realOpenId, {
      preferChatId: inbound.chatId,
    })
    if (!gate.ok) {
      const feat =
        intent === 'admin_console'
          ? lang === 'en'
            ? 'private console'
            : '私有控制台'
          : intent === 'cron_health'
            ? 'Cron健康'
            : intent === 'token_usage'
              ? 'Token用量'
              : intent === 'memory_queue'
                ? '待审批'
                : '审批日志'
      return {
        card: simpleCard(
          lang === 'en' ? 'Permission denied' : '权限不足',
          adminOnlyDeniedReply(lang, feat),
          'orange',
        ),
      }
    }
    let adminCard: Record<string, unknown>
    if (intent === 'admin_console') {
      const { buildAdminConsoleCard } = await import('./adminConsole.js')
      adminCard = await buildAdminConsoleCard({ lang, openId: realOpenId })
    } else if (intent === 'cron_health') {
      const { buildCronHealthReport } = await import('./cronHealth.js')
      const report = await buildCronHealthReport({ adminOpenId: realOpenId })
      adminCard = report.card as Record<string, unknown>
    } else if (intent === 'token_usage') {
      const { buildTokenUsageCard } = await import('./tokenUsage.js')
      adminCard = await buildTokenUsageCard(lang)
    } else if (intent === 'memory_queue') {
      const { buildSubmissionQueueCard } = await import('./adminConsole.js')
      adminCard = await buildSubmissionQueueCard(lang)
    } else {
      const { buildSubmissionLogCard } = await import('./adminConsole.js')
      adminCard = await buildSubmissionLogCard(lang)
    }
    return routeAdminOnlyReply({
      card: adminCard,
      chatType: inbound.chatType,
      openId: realOpenId,
      lang,
    })
  }

  if (intent === 'oscillation') {
    const { evaluateOscillation, buildOscillationStatusCard, localizeOscillationNews } =
      await import('./oscillationAlert.js')
    const snap = await evaluateOscillation({ demo: false })
    const localized = await localizeOscillationNews(snap, lang)
    return { card: buildOscillationStatusCard(localized, lang) }
  }

  if (intent === 'daily_market') {
    const { readDurableJson } = await import('./durableJson.js')
    const {
      buildMarketCard,
      dailyMarketTitle,
      enrichDailyMarketWithAi,
      fetchMarketSnapshot,
      shanghaiDayKey,
    } = await import('./market.js')
    const { shanghaiHm } = await import('./oscillationAlert.js')
    const dayKey = shanghaiDayKey(Date.now())
    const hm = shanghaiHm(Date.now())
    const sentMap =
      (await readDurableJson<Record<string, number>>('market-daily-sent.json')) || {}
    const alreadySent = Boolean(sentMap[dayKey])
    const baseSnap = await fetchMarketSnapshot()
    const { snap, aiUsed, reason: aiReason } = await enrichDailyMarketWithAi(baseSnap, lang)
    const aiStatus =
      lang === 'zh-Hans'
        ? aiUsed
          ? '• **信源摘要：** OpenAI 已改写 TL;DR／机会／风险（真实 LLM）'
          : `• **信源摘要：** 规则底稿（LLM 未用${aiReason ? ` · ${aiReason}` : ''}）`
        : lang === 'zh-Hant'
          ? aiUsed
            ? '• **信源摘要：** OpenAI 已改寫 TL;DR／機會／風險（真實 LLM）'
            : `• **信源摘要：** 規則底稿（LLM 未用${aiReason ? ` · ${aiReason}` : ''}）`
          : aiUsed
            ? '• **Source summary:** OpenAI rewrote TL;DR / Opportunity / Risk (real LLM)'
            : `• **Source summary:** rules draft (LLM unused${aiReason ? ` · ${aiReason}` : ''})`
    const statusBits =
      lang === 'zh-Hans'
        ? [
            '📌 **触发机制**',
            '• 东八区每天 **09:00**（UTC 01:00）cron 自动推送到指定群',
            '• 内容：过去 **24 小时** 行情摘要（优先 **真实 LLM** 总结信源；失败则规则底稿）',
            '• 你发「每日 24h 早报」= **即时预览**（不会因此再推群；会计量 Token）',
            aiStatus,
            '',
            `• **今日 ${dayKey} · 东八区 ${hm}**`,
            alreadySent
              ? '• **今日推送：** 已发送（同日不重复）'
              : hm < '09:00'
                ? '• **今日推送：** 尚未到 09:00，等 cron'
                : '• **今日推送：** 尚未记录已发送',
            '',
          ].join('\n')
        : lang === 'zh-Hant'
          ? [
              '📌 **觸發機制**',
              '• 東八區每天 **09:00**（UTC 01:00）cron 自動推送到指定群',
              '• 內容：過去 **24 小時** 行情摘要（優先 **真實 LLM** 總結信源；失敗則規則底稿）',
              '• 你發「每日 24h 早報」= **即時預覽**（不會因此再推群；會計量 Token）',
              aiStatus,
              '',
              `• **今日 ${dayKey} · 東八區 ${hm}**`,
              alreadySent
                ? '• **今日推送：** 已發送（同日不重複）'
                : hm < '09:00'
                  ? '• **今日推送：** 尚未到 09:00'
                  : '• **今日推送：** 尚未記錄已發送',
              '',
            ].join('\n')
          : [
              '📌 **Trigger mechanism**',
              '• Cron pushes the group daily at **09:00 Asia/Shanghai** (01:00 UTC)',
              '• Content: past-**24h** digest (prefer **real LLM** source summary; rules draft on failure)',
              '• This command = **live preview** (does not re-push the group; meters tokens)',
              aiStatus,
              '',
              `• **Today ${dayKey} · Asia/Shanghai ${hm}**`,
              alreadySent
                ? '• **Today’s push:** already sent (idempotent)'
                : hm < '09:00'
                  ? '• **Today’s push:** waiting for 09:00 cron'
                  : '• **Today’s push:** not marked sent yet',
              '',
            ].join('\n')
    return {
      card: await buildMarketCard({
        title: dailyMarketTitle(lang),
        snap,
        lang,
        mode: 'daily',
        intro: statusBits,
        template: 'blue',
        question: lang === 'en' ? 'daily 24h' : '每日 24h 早报',
      }),
    }
  }

  if (intent === 'inv_report') {
    return replyProceedInvestigationReport({
      session,
      lang,
      chatId: inbound.chatId,
      openId: inbound.openId,
      messageId: inbound.messageId,
    })
  }

  if (intent === 'archive') {
    // Align text「结束排查」with the button: ask whether to generate a report first.
    if (session.mode === 'investigate') {
      return handleCardAction({
        openId: msg.openId,
        chatId: msg.chatId,
        messageId: msg.messageId,
        value: {
          action: 'end_investigation',
          stepId: session.pathSteps?.[resolveGuideStepIndex(session, '')]?.id || '',
          incidentId: session.lastReportId || '',
          chatId: inbound.chatId,
          chatType: inbound.chatType,
          lang,
        },
        chatType: inbound.chatType,
      })
    }
    return handleCardAction({
      openId: msg.openId,
      chatId: msg.chatId,
      messageId: msg.messageId,
      value: { action: 'archive', incidentId: session.lastReportId || '' },
    })
  }

  // Ambiguous「完成」— mid-investigate: ask step-done vs end-case; report_draft: archive.
  if (COMMAND_AMBIGUOUS_COMPLETE.test(workingText.trim())) {
    if (session.mode === 'investigate') {
      const hans = lang === 'zh-Hans'
      const zh = lang === 'zh-Hans' || lang === 'zh-Hant'
      return {
        card: simpleCard(
          hans ? '确认完成范围' : zh ? '確認完成範圍' : 'What did you complete?',
          hans
            ? [
                '「完成」有歧义，请选择：',
                '',
                '• 发 **已完成此步** — 仅完成本步，进入下一步',
                '• 发 **结束排查** — 结束本案（会先问是否生成报告）',
              ].join('\n')
            : zh
              ? [
                  '「完成」有歧義，請選擇：',
                  '',
                  '• 發 **已完成此步** — 僅完成本步，進入下一步',
                  '• 發 **結束排查** — 結束本案（會先問是否生成報告）',
                ].join('\n')
              : [
                  '“完成 / done” is ambiguous. Please choose:',
                  '',
                  '• Send **已完成此步** / **step done** — finish this step only',
                  '• Send **结束排查** / **done** — end the case (asks about a report first)',
                ].join('\n'),
          'orange',
        ),
      }
    }
    if (session.mode === 'report_draft') {
      return handleCardAction({
        openId: msg.openId,
        chatId: msg.chatId,
        messageId: msg.messageId,
        value: { action: 'archive', incidentId: session.lastReportId || '' },
      })
    }
  }

  // Text alternative to card “已完成此步” (works without Lark Card Request URL)
  if (isStepDoneCommand(workingText) && session.mode === 'investigate') {
    return handleCardAction({
      openId: msg.openId,
      chatId: msg.chatId,
      messageId: msg.messageId,
      value: {
        action: 'guide_step_done',
        stepId: session.pathSteps?.[resolveGuideStepIndex(session, '')]?.id || '',
        incidentId: session.lastReportId || '',
      },
    })
  }

  // Explicit keyword commands (investigate / 排查 / market / help / …) must NOT be
  // swallowed as evidence / skip reason / escalate feedback / supplement paste.
  // Bare「investigate」while awaiting was advancing the step and showing step 2/N.
  {
    const awaitProbe = workingText
      .replace(/\[(forwarded_card|merge_forward|replied_alert)\]\s*/gi, '')
      .trim()
    if (
      session.mode === 'investigate' &&
      session.stepAwaiting &&
      session.stepAwaiting !== 'none' &&
      isExplicitCommand(awaitProbe)
    ) {
      if (session.stepAwaiting === 'supplement') {
        closeOpenSupplementRound(session, 'explicit_cmd', inbound.messageId)
      }
      session.stepAwaiting = 'none'
      session.escalation = undefined
      await saveSessionDurable(inbound.chatId, inbound.openId, session)
      // Fall through to normal intent routing (investigate → start/re-gather).
    }
  }

  // After 补充信息: next message is free evidence (does not auto-complete the step).
  // Active when stepAwaiting === 'supplement', OR durable race wiped awaiting but the
  // open-round marker is still live — only recover *evidence-like* pastes; chat/Q escape (#2).
  if (
    session.mode === 'investigate' &&
    (session.stepAwaiting === 'supplement' || isOpenSupplementRound(session))
  ) {
    const awaitingText = workingText
      .replace(/\[(forwarded_card|merge_forward|replied_alert)\]\s*/gi, '')
      .trim()
    const openOnlyByArchaeology =
      session.stepAwaiting !== 'supplement' && isOpenSupplementRound(session)
    // Questions / pure chat / cancel → leave supplement round; do not swallow as 补充.
    if (
      /^(?:取消补充|取消補充|取消|cancel|返回步骤|返回步驟|back)\s*$/i.test(awaitingText) ||
      looksLikeInvestigationQuestion(awaitingText) ||
      (looksLikePureChat(awaitingText) && !looksLikeIncidentEvidence(awaitingText)) ||
      (openOnlyByArchaeology &&
        !looksLikeIncidentEvidence(awaitingText) &&
        !isGatherInstructionOnly(awaitingText))
    ) {
      if (/取消|cancel|返回/i.test(awaitingText)) {
        closeOpenSupplementRound(session, 'user_cancel', inbound.messageId)
        session.stepAwaiting = 'none'
        await saveSessionDurable(inbound.chatId, inbound.openId, session)
        {
          const steps = session.pathSteps || []
          const idx = resolveGuideStepIndex(session, '')
          const step = idx >= 0 ? steps[idx] : undefined
          if (step) {
            const skillAction =
              session.lastHits.find((h) => h.id === step.skillId)?.action ||
              loadSkills().find((s) => s.id === step.skillId)?.action ||
              ''
            return {
              card: investigationStepGuideCard({
                lang,
                step,
                stepIndex: idx,
                totalSteps: steps.length,
                incidentId: session.lastReportId || '',
                escalateRoles: escalateRolesForStep(step, skillAction),
                decisionBranches: decisionBranchesForStep(session, step.skillId),
                chatId: inbound.chatId,
                chatType: inbound.chatType,
              }),
            }
          }
        }
      }
      // Question / chat while the round is open: answer it, but keep collecting.
      // The round only ends via 补充完成 / 返回 / cancel (the card promises this).
      // Closing here made the next 补充 paste fall into general chat.
      if (openOnlyByArchaeology) {
        closeOpenSupplementRound(session, 'chat_escape', inbound.messageId)
        session.stepAwaiting = 'none'
        await saveSessionDurable(inbound.chatId, inbound.openId, session)
      }
    } else {
      // Restore awaiting if durable race cleared it but evidence continues the round.
      if (session.stepAwaiting !== 'supplement') session.stepAwaiting = 'supplement'
      // Bare @bot / soft ack — keep collecting, do not stash the mention as 补充.
      if (isGatherInstructionOnly(awaitingText || workingText)) {
        const steps = session.pathSteps || []
        const idx = resolveGuideStepIndex(session, '')
        const step = idx >= 0 ? steps[idx] : undefined
        if (step) {
          await saveSessionDurable(inbound.chatId, inbound.openId, session)
          return {
            card: investigationSupplementPromptCard({
              lang,
              step,
              stepIndex: idx,
              totalSteps: Math.max(1, steps.length),
              incidentId: session.lastReportId || '',
              chatId: inbound.chatId,
              chatType: inbound.chatType,
            }),
          }
        }
      }
      return ingestSupplementEvidence({
        msg: inbound,
        lang,
        session,
        text: awaitingText || workingText,
      })
    }
  }

  // After Done / required-Skip / Escalate: next user message is evidence, skip reply, or feedback.
  if (
    session.mode === 'investigate' &&
    (session.stepAwaiting === 'evidence' ||
      session.stepAwaiting === 'required_skip_reply' ||
      session.stepAwaiting === 'escalate_feedback')
  ) {
    const awaitingText = workingText
      .replace(/\[(forwarded_card|merge_forward|replied_alert)\]\s*/gi, '')
      .trim()
    if (
      /^(?:取消|cancel|返回步骤|返回步驟|back)\s*$/i.test(awaitingText) ||
      (looksLikeInvestigationQuestion(awaitingText) &&
        !looksLikeIncidentEvidence(awaitingText))
    ) {
      if (/取消|cancel|返回/i.test(awaitingText)) {
        session.stepAwaiting = 'none'
        session.escalation = undefined
        await saveSessionDurable(inbound.chatId, inbound.openId, session)
        {
          const steps = session.pathSteps || []
          const idx = resolveGuideStepIndex(session, '')
          const step = idx >= 0 ? steps[idx] : undefined
          if (step) {
            const skillAction =
              session.lastHits.find((h) => h.id === step.skillId)?.action ||
              loadSkills().find((s) => s.id === step.skillId)?.action ||
              ''
            return {
              card: investigationStepGuideCard({
                lang,
                step,
                stepIndex: idx,
                totalSteps: steps.length,
                incidentId: session.lastReportId || '',
                escalateRoles: escalateRolesForStep(step, skillAction),
                decisionBranches: decisionBranchesForStep(session, step.skillId),
                chatId: inbound.chatId,
                chatType: inbound.chatType,
              }),
            }
          }
        }
      }
      // Answer the question without advancing; keep awaiting so they can still reply.
      return runInvestigation({
        msg: inbound,
        lang,
        newFact: awaitingText,
      })
    }
    const kind =
      session.stepAwaiting === 'evidence'
        ? 'evidence'
        : session.stepAwaiting === 'escalate_feedback'
          ? 'escalate_feedback'
          : 'required_skip_reply'
    return advanceGuideAfterUserInput({
      msg: inbound,
      lang,
      session,
      text: awaitingText || workingText,
      kind,
    })
  }

  if (intent === 'investigate' || intent === 'followup') {
    // Strip command prefix — bare "investigate"/"排查" with no details should not open a report card.
    // Quote+command: keep the quoted alert as evidence; never stash the command as a 2nd alert.
    const { own: ownRaw, repliedAlert } = splitOwnTextAndRepliedAlert(workingText)
    const ownClean = stripInvestigateCommandPrefix(ownRaw)
    const alertBody = repliedAlert
      .replace(/\[(forwarded_card|merge_forward)\]\s*/gi, '')
      .trim()
    const explicitNewCase =
      /^(?:investi[sg]ate\b|incestigate\b|investgate\b|investicate\b|invesitgate\b|investigae\b|invetigate\b|investgatte\b|排查|开始排查|開始排查|调查|調查)(?:\s|$|[：:])/i.test(
        ownRaw.trim() || workingText.trim(),
      )
    // Prefer quoted parent alert; only use own text when it looks like real evidence.
    const ownIsEvidence =
      Boolean(ownClean) &&
      !isGatherInstructionOnly(ownClean) &&
      looksLikeIncidentEvidence(ownClean)
    let fact = ''
    if (alertBody) {
      fact = alertBody
      // Extra pasted alert in the reply body (rare) — append after quote.
      if (ownIsEvidence && normalizeGatherFact(ownClean) !== normalizeGatherFact(alertBody)) {
        fact = `${alertBody}\n\n${ownClean}`
      }
    } else if (ownIsEvidence) {
      fact = ownClean
    } else if (
      ownClean &&
      !isGatherInstructionOnly(ownClean) &&
      (/\[(forwarded_card|merge_forward)\]/i.test(workingText) ||
        looksLikeIncidentEvidence(workingText))
    ) {
      // Forwarded card / long paste without [replied_alert] marker
      fact = stripInvestigateCommandPrefix(
        workingText.replace(/\[(forwarded_card|merge_forward|replied_alert)\]\s*/gi, ''),
      )
      if (isGatherInstructionOnly(fact) || !fact) fact = ''
    }

    const hasUnfinishedInv =
      session.mode === 'investigate' ||
      session.mode === 'gather_alerts' ||
      session.mode === 'report_draft' ||
      Boolean(session.pathSteps?.length) ||
      Boolean(session.lastReportId) ||
      (session.stepAwaiting && session.stepAwaiting !== 'none') ||
      Boolean(session.escalation) ||
      session.facts.some((f) => !f.startsWith('[chat-history]'))

    /**
     * Explicit「investigate / 排查」always forgoes the unfinished flow and starts
     * a new investigation — never resume mid-step / refresh old gather.
     */
    if (explicitNewCase && hasUnfinishedInv) {
      await closeIncidentAsInvestigatedNoRisk({
        incidentId: session.lastReportId,
        openId: inbound.openId,
        reason: 'explicit_new_investigate',
      })
      session.lastReportId = undefined
      session.lastReportMarkdown = undefined
      session.facts = session.facts.filter((f) => f.startsWith('[chat-history]'))
      session.interactions = []
      session.checkedSteps = []
      session.pathSteps = undefined
      session.pathStepIndex = undefined
      session.stepAwaiting = 'none'
      session.pendingPrompt = undefined
      session.escalation = undefined
      session.endAskChoice = undefined
      session.pendingCommand = undefined
      session.pendingCommandText = undefined
      session.pendingCommandAt = undefined
      session.mode = 'idle'
      await clearEscalationsForOperator(inbound.chatId, inbound.openId)
      await saveSessionDurable(inbound.chatId, inbound.openId, session)
      if (!fact) {
        const title =
          lang === 'zh-Hans' ? '开始排查' : lang === 'zh-Hant' ? '開始排查' : 'Start investigation'
        const body =
          lang === 'zh-Hans'
            ? [
                '已结束上一次未完成的排查（记为排查过 · 无风险）。',
                '',
                '**新排查：** 请粘贴告警原文／截图／表格；收集后会先问你还有没有更多告警，再开始分析。',
              ].join('\n')
            : lang === 'zh-Hant'
              ? [
                  '已結束上一次未完成的排查（記為排查過 · 無風險）。',
                  '',
                  '**新排查：** 請貼上告警原文／截圖／表格；收集後會先問你還有沒有更多告警，再開始分析。',
                ].join('\n')
              : [
                  'Closed the unfinished investigation (investigated · no risk).',
                  '',
                  '**New case:** paste an alert / screenshot / table. I’ll ask if there are more before analysis.',
                ].join('\n')
        return { card: simpleCard(title, body, 'wathet') }
      }
      return replyAlertGather({
        msg: inbound,
        lang,
        session,
        newFact: fact,
        freshCase: true,
      })
    }

    // Text command while gathering → same as tapping 开始分析.
    if (
      session.mode === 'gather_alerts' &&
      /^(开始分析|開始分析|start\s*analysis|start\s*investigat)/i.test(ownClean || ownRaw)
    ) {
      return runInvestigation({
        msg: inbound,
        lang,
        newFact: '',
        fromGather: true,
      })
    }
    // Soft command / bare @bot / ack while gathering — refresh card, do not append as 补充.
    if (
      !fact &&
      session.mode === 'gather_alerts' &&
      session.facts.some((f) => !f.startsWith('[chat-history]')) &&
      (isGatherInstructionOnly(ownClean || ownRaw || workingText) || !(ownClean || ownRaw).trim())
    ) {
      return {
        card: alertGatherCard({
          lang,
          alerts: gatherAlertFacts(session.facts),
          chatId: inbound.chatId,
          chatType: inbound.chatType,
        }),
      }
    }
    // Mid-case new alert paste → confirm replace vs supplement (do not silently forgo).
    // Stash in pendingCommandText only — do NOT set pendingCommand, or soft「好的/ok」
    // would re-enter investigate with the alert and re-show this confirm forever.
    if (session.mode === 'investigate' && Boolean(fact)) {
      session.pendingCommand = undefined
      session.pendingCommandText = fact
      session.pendingCommandAt = Date.now()
      await saveSessionDurable(inbound.chatId, inbound.openId, session)
      const hans = lang === 'zh-Hans'
      const zh = lang === 'zh-Hans' || lang === 'zh-Hant'
      return {
        card: {
          config: { wide_screen_mode: true },
          header: {
            template: 'orange',
            title: {
              tag: 'plain_text',
              content: hans
                ? '检测到新告警'
                : zh
                  ? '檢測到新告警'
                  : 'New alert detected',
            },
          },
          elements: [
            {
              tag: 'div',
              text: {
                tag: 'lark_md',
                content: hans
                  ? '当前排查尚未结束。请选择如何处理这条新告警：'
                  : zh
                    ? '當前排查尚未結束。請選擇如何處理這條新告警：'
                    : 'An investigation is still open. How should we handle this new alert?',
              },
            },
            {
              tag: 'action',
              actions: [
                {
                  tag: 'button',
                  type: 'primary',
                  text: {
                    tag: 'plain_text',
                    content: hans
                      ? '结束本案并新开'
                      : zh
                        ? '結束本案並新開'
                        : 'End case & start new',
                  },
                  value: {
                    action: 'new_alert_replace_confirm',
                    chatId: inbound.chatId,
                    chatType: inbound.chatType,
                    lang,
                    alertText: fact.slice(0, 3000),
                  },
                },
                {
                  tag: 'button',
                  type: 'default',
                  text: {
                    tag: 'plain_text',
                    content: hans ? '作为本步补充' : zh ? '作為本步補充' : 'Add as supplement',
                  },
                  value: {
                    action: 'new_alert_as_supplement',
                    chatId: inbound.chatId,
                    chatType: inbound.chatType,
                    lang,
                    alertText: fact.slice(0, 3000),
                  },
                },
                {
                  tag: 'button',
                  type: 'default',
                  text: {
                    tag: 'plain_text',
                    content: hans ? '取消' : zh ? '取消' : 'Cancel',
                  },
                  value: {
                    action: 'new_alert_replace_cancel',
                    chatId: inbound.chatId,
                    chatType: inbound.chatType,
                    lang,
                  },
                },
              ],
            },
          ],
        },
      }
    }
    if (!fact) {
      const qText = (ownClean || workingText || '').trim()
      // Soft ack mid-investigate → tip, do not show「开始排查」.
      if (session.mode === 'investigate' && SOFT_ACK_RE.test(qText)) {
        return {
          card: simpleCard(
            lang === 'zh-Hans' || lang === 'zh-Hant' ? '收到' : 'Got it',
            lang === 'zh-Hans'
              ? '收到。请继续当前排查步骤，或点卡片上的 **已完成此步**／**补充信息**。'
              : lang === 'zh-Hant'
                ? '收到。請繼續當前排查步驟，或點卡片上的 **已完成此步**／**補充資訊**。'
                : 'Got it. Continue the current step, or use **Done this step** / **Add info** on the card.',
            'blue',
          ),
        }
      }
      // Bare @ / empty mid-investigate → re-show current step (not「开始排查」).
      if (
        session.mode === 'investigate' &&
        (isGatherInstructionOnly(qText) || !qText) &&
        (session.pathSteps?.length || 0) > 0
      ) {
        const steps = session.pathSteps || []
        const idx = resolveGuideStepIndex(session, '')
        const step = idx >= 0 ? steps[idx] : undefined
        if (step) {
          const skillAction =
            session.lastHits.find((h) => h.id === step.skillId)?.action ||
            loadSkills().find((s) => s.id === step.skillId)?.action ||
            ''
          return {
            card: investigationStepGuideCard({
              lang,
              step,
              stepIndex: idx,
              totalSteps: steps.length,
              incidentId: session.lastReportId || '',
              escalateRoles: escalateRolesForStep(step, skillAction),
              decisionBranches: decisionBranchesForStep(session, step.skillId),
              chatId: inbound.chatId,
              chatType: inbound.chatType,
            }),
          }
        }
      }
      // Desk / step confusion → investigation questionMode (even if trailing？hits pure-chat).
      // Life / geo / general knowledge (晚上吃啥 / 新加坡在哪) → normal chat below.
      const hasDeskStepCue =
        /(后管|盤口|盘口|深度|告警|排查|步骤|步驟|这一步|這一步|skill|index|mark|bps|阈值|閾值|强平|強平|价差|價差|为什么要|為什麼要|为何要|為何要|怎么查|怎麼查|哪里看|哪裡看|看不懂|不懂)/i.test(
          qText,
        )
      if (
        session.mode === 'investigate' &&
        hasDeskStepCue &&
        looksLikeInvestigationQuestion(qText) &&
        !looksLikeIncidentEvidence(qText)
      ) {
        return runInvestigation({
          msg: inbound,
          lang,
          newFact: qText,
        })
      }
      // Open investigate case: any other non-evidence free text → chat/LLM.
      // Never dump idle「开始排查」while a path is open.
      if (
        session.mode === 'investigate' &&
        qText &&
        !looksLikeIncidentEvidence(qText) &&
        !isGatherInstructionOnly(qText)
      ) {
        intent = 'general_risk'
      }
      // Gather: questions / life chat / general Q → answer; soft/empty → refresh gather card.
      if (
        intent !== 'general_risk' &&
        session.mode === 'gather_alerts' &&
        session.facts.some((f) => !f.startsWith('[chat-history]'))
      ) {
        if (
          qText &&
          (looksLikeSemanticQuestion(qText) ||
            looksLikePureChat(qText) ||
            isCasualChat(qText)) &&
          !isGatherInstructionOnly(qText) &&
          !looksLikeIncidentEvidence(qText)
        ) {
          // Fall through to general_risk — answer without leaving gather mode.
          intent = 'general_risk'
        } else {
          return {
            card: alertGatherCard({
              lang,
              alerts: gatherAlertFacts(session.facts),
              chatId: inbound.chatId,
              chatType: inbound.chatType,
            }),
          }
        }
      }
      // Idle / no-open-case only —「开始排查」prompt when investigate intent has no fact.
      if (intent !== 'general_risk' && session.mode !== 'investigate') {
        const title =
          lang === 'zh-Hans' ? '开始排查' : lang === 'zh-Hant' ? '開始排查' : 'Start investigation'
        const body =
          lang === 'zh-Hans'
            ? [
                '请先说明要排查的问题，例如：',
                '',
                '• 粘贴告警原文／截图／表格',
                '• 或简述：合约、指标、阈值、时间、现象',
                '',
                '_发 **排查** + 内容，或直接贴告警即可。_',
              ].join('\n')
            : lang === 'zh-Hant'
              ? [
                  '請先說明要排查的問題，例如：',
                  '',
                  '• 貼上告警原文／截圖／表格',
                  '• 或簡述：合約、指標、閾值、時間、現象',
                  '',
                  '_發 **排查** + 內容，或直接貼告警即可。_',
                ].join('\n')
              : [
                  'Please specify the issue first, for example:',
                  '',
                  '• Paste the alert text / screenshot / table',
                  '• Or briefly: contract, metric, threshold, time, symptom',
                  '',
                  '_Send **investigate** + details, or just paste the alert._',
                ].join('\n')
        return { card: simpleCard(title, body, 'wathet') }
      }
    }
    // Gather-mode chat escape sets intent=general_risk — leave this block and answer below.
    if (intent !== 'general_risk') {
      // Idle / gather: stash alert(s) and wait for 开始分析 — do not open the path yet.
      // Only gather_alerts accumulates multiple alerts for one analysis (「还有其他?」).
      if (session.mode === 'idle' || session.mode === 'gather_alerts') {
        // Quote+command often re-sends the same parent alert already gathered — refresh card.
        const normFact = normalizeGatherFact(fact)
        const alreadyGathered = session.facts.some(
          (f) => !f.startsWith('[chat-history]') && normalizeGatherFact(f) === normFact,
        )
        if (alreadyGathered && session.mode === 'gather_alerts') {
          return {
            card: alertGatherCard({
              lang,
              alerts: gatherAlertFacts(session.facts),
              chatId: inbound.chatId,
              chatType: inbound.chatType,
            }),
          }
        }
        // Idle / post-end leftovers = brand-new gather (never concatenate prior case).
        const freshCase = gatherNeedsFreshCase(session)
        return replyAlertGather({
          msg: inbound,
          lang,
          session,
          newFact: fact,
          freshCase,
        })
      }
      // Questions / non-evidence follow-ups mid-case still continue the open investigation.
      return runInvestigation({
        msg: inbound,
        lang,
        newFact: fact,
      })
    }
  }

  // general_risk — answer the user's question (FAQ / RAG / LLM); never dump greeting
  const replyTitle =
    lang === 'zh-Hans' ? '风险助手回复' : lang === 'zh-Hant' ? '風險助手回覆' : 'Risk assistant reply'
  const chatTitle = lang === 'zh-Hans' || lang === 'zh-Hant' ? '聊聊' : 'Chat'

  // Capabilities / cron / admin FAQ first — never LLM stub or web-search
  const caps = botCapabilitiesReply(lang, workingText)
  if (caps) {
    return { card: simpleCard(chatTitle, caps, 'blue') }
  }
  const runtimeMeta = botRuntimeMetaReply(lang, workingText)
  if (runtimeMeta) {
    return { card: simpleCard(chatTitle, runtimeMeta, 'blue') }
  }
  const meta = botMetaReply(lang, workingText)
  if (meta) {
    return { card: simpleCard(replyTitle, meta, 'blue') }
  }

  // Clock / timezone common knowledge — never search or “说具体一点” stub
  {
    const timeReply = nowTimeReply(lang, workingText)
    if (timeReply) {
      return { card: simpleCard(chatTitle, timeReply, 'blue') }
    }
    const tzReply = timezoneReply(lang, workingText)
    if (tzReply) {
      return { card: simpleCard(chatTitle, tzReply, 'blue') }
    }
  }

  // Pure chat / life Q — semantic LLM reply; no capability / command templates
  if (looksLikePureChat(workingText) || isCasualChat(workingText)) {
    const wantName = /^(我是谁|我是誰|who\s+am\s+i|whoami|我叫什么|我叫什麼|你知道我是谁吗|你知道我是誰嗎)/i.test(
      workingText.trim(),
    )
    const displayName = wantName ? await fetchUserDisplayName(msg.openId) : null
    // Prefer LLM semantic chat; only use tiny identity/thanks canned lines if LLM misses
    const llmChat = await answerWithLlmRetry({
      lang,
      question: workingText,
      context: [
        'CHAT / Q&A MODE — there is no desk instruction to run.',
        'Read the user’s meaning and reply naturally like a warm teammate (1–3 short beats).',
        'If they ask what to eat, suggest 2–3 options and ask a preference — do not dump a fixed menu of bot capabilities.',
        'If they ask the current time, say Asia/Shanghai wall clock — never web-search for “意思/time”.',
        'If their ask is unclear, ask ONE short clarifying question about THAT topic — never a 闲聊/行情/告警 checklist.',
        'FORBIDDEN: “I can also chat”, “say whatever”, “risk is my specialty but…”, command menus, investigate/market dumps.',
        'Do NOT search the web unless they clearly ask for news/facts.',
        displayName ? `Their Feishu display name is ${displayName}.` : '',
      ]
        .filter(Boolean)
        .join('\n'),
      temperature: 0.75,
    })
    if (llmChat) {
      return { card: simpleCard(chatTitle, llmChat, 'blue') }
    }
    const casual = casualChatReply(lang, workingText, displayName)
    if (casual) {
      return { card: simpleCard(chatTitle, casual, 'blue') }
    }
    // Factual-ish chat ask + LLM miss → search before last-resort clarify
    // Never search clock / banter / pure chat soft misses (「我意思时间」→ band wiki).
    if (
      !isCasualBanter(workingText) &&
      !looksLikeNowTimeQuestion(workingText) &&
      !looksLikeTimezoneQuestion(workingText) &&
      shouldAutoWebSearch(workingText)
    ) {
      const searched = await searchWeb(workingText, lang)
      if (searched.hits.length) {
        const llm = usableLlmReply(
          await enrichWithLlm({
            lang,
            question: workingText,
            context: [
              'CHAT + SEARCH — answer from hits in a warm conversational tone.',
              'Do NOT dump command menus. Cite 📎 sources with the provided URLs only.',
              webSearchContext(searched),
            ].join('\n\n'),
            temperature: 0.5,
          }),
        )
        if (llm) {
          const hasSources = /📎|\*\*数据源\*\*|\*\*資料來源\*\*|\*\*Sources\*\*|wikipedia\.org/i.test(llm)
          const footer = hasSources ? '' : `\n\n---\n${formatSourcesFooter(lang, searched.hits)}`
          return { card: simpleCard(chatTitle, `${llm}${footer}`, 'blue') }
        }
        return {
          card: simpleCard(chatTitle, formatWebSearchAnswer(lang, workingText, searched), 'blue'),
        }
      }
    }
    return { card: simpleCard(chatTitle, chatbotFallbackReply(lang, workingText), 'blue') }
  }

  const incidentish = looksLikeIncidentEvidence(workingText)
  const { hits, kb, severity } = retrieveRag(workingText)
  const quoteOps = incidentish ? await fetchQuoteOpsRag(workingText) : null

  if (incidentish) {
    const ragBody = formatRagAnswer({
      lang,
      question: workingText,
      hits,
      kb,
      severity,
      quoteOps,
    })
    const context = [
      `severity=${severity}`,
      `skills=${hits.map((h) => `${h.id}|${h.check}|${h.action}`).join('\n')}`,
      `kb=${kb.map((k) => `${k.title}: ${k.body.slice(0, 1200)}`).join('\n')}`,
      quoteOps ? `QUOTE_OPS_RAG:\n${quoteOps}` : '',
      'Answer helpfully. Prefer V Exchange perpetual KB; ignore CFD. Format with emoji headers and bold-keyword bullets.',
    ]
      .filter(Boolean)
      .join('\n\n')
    const llm = await enrichWithLlm({ lang, question: workingText, context })
    const body = llm ? `${llm}\n\n---\n${ragBody}` : ragBody
    return { card: simpleCard(replyTitle, body) }
  }

  // Normal / “random” Q&A: answer first; only attach highly relevant KB (never dump weak hits)
  const relevantKb = pickRelevantKb(workingText, kb)

  // No local KB → chat / search (never banter like「我帅不」→ scandal wiki; negative-list already handled)
  if (!relevantKb.length) {
    if (isCasualBanter(workingText)) {
      // Engage the banter — do NOT open web search (帅≠彭帅)
      const llmBanter = await answerWithLlmRetry({
        lang,
        question: workingText,
        context:
          'Friendly banter / small talk. Reply warmly in 1–2 short beats. Do NOT search the web. Do NOT dump risk command menus or three-way 闲聊/行情/告警 menus.',
        temperature: 0.7,
      })
      const banter =
        llmBanter ||
        casualChatReply(lang, workingText) ||
        (lang === 'zh-Hans'
          ? '😄 挺帅的呀——自信加一分。想继续贫两句随时来。'
          : lang === 'zh-Hant'
            ? '😄 挺帥的呀——自信加一分。想繼續貧兩句隨時來。'
            : '😄 Looking good — confidence +1. Keep the banter coming.')
      return { card: simpleCard(replyTitle, banter, 'blue') }
    }
    if (!shouldAutoWebSearch(workingText)) {
      // Short free-text — chat first; retry LLM; then casual / clarify.
      // Do NOT soft-search here:「我意思时间」etc. get hijacked by unrelated wiki hits.
      const llmSoft = await answerWithLlmRetry({
        lang,
        question: workingText,
        context: [
          'Free-text question or chat — no desk command was issued.',
          'Analyze meaning and reply naturally. ANSWER if you can; if unclear, ask ONE clarifying question on their topic.',
          'If they ask the current time, give Asia/Shanghai wall clock — never search the web for 意思/time.',
          'Never a 闲聊/行情/告警 menu, never a fixed capability checklist, never “I can also chat” meta.',
          'Specialty is V Exchange risk, but casual chat is welcome. Do not invent news or secrets.',
        ].join('\n'),
        temperature: 0.65,
      })
      if (llmSoft) {
        return { card: simpleCard(replyTitle, llmSoft, 'blue') }
      }
      const softCasual = casualChatReply(lang, workingText)
      if (softCasual) {
        return { card: simpleCard(replyTitle, softCasual, 'blue') }
      }
      return {
        card: simpleCard(replyTitle, chatbotFallbackReply(lang, workingText), 'blue'),
      }
    }
    const searched = await searchWeb(workingText, lang)
    if (searched.hits.length) {
      const searchCtx = [
        'This is a normal product / risk Q&A — NOT an incident investigation.',
        'Local knowledge base had no high-relevance hit — you are in SEARCH MODE.',
        'Answer the user question directly from the search hits below, in a warm conversational tone.',
        'Do NOT say that the knowledge base had no match. Do NOT dump command menus or three-way menus.',
        'End with an explicit 📎 **数据源** / **Sources** section listing the provided URLs as markdown links. Never invent URLs.',
        'Prefer V Exchange perpetual framing when relevant; ignore CFD broker pricing.',
        webSearchContext(searched),
      ].join('\n\n')
      const llm = usableLlmReply(
        await enrichWithLlm({
          lang,
          question: workingText,
          context: searchCtx,
          temperature: 0.45,
        }),
      )
      if (llm) {
        const hasSources = /📎|\*\*数据源\*\*|\*\*資料來源\*\*|\*\*Sources\*\*|wikipedia\.org/i.test(llm)
        const footer = hasSources ? '' : `\n\n---\n${formatSourcesFooter(lang, searched.hits)}`
        return { card: simpleCard(replyTitle, `${llm}${footer}`, 'blue') }
      }
      return {
        card: simpleCard(replyTitle, formatWebSearchAnswer(lang, workingText, searched), 'blue'),
      }
    }
    // Search empty too — still chat / answer; avoid “no KB” wording
    const llmFallback = await answerWithLlmRetry({
      lang,
      question: workingText,
      context: [
        'Normal Q&A or casual chat. No local KB hit and web search returned nothing usable.',
        'Answer briefly from general public knowledge if you can; otherwise ask ONE clarifying question about their topic.',
        'Do NOT mention knowledge-base miss. Do NOT dump command menus. Do NOT refuse as offtopic.',
      ].join('\n'),
      temperature: 0.55,
    })
    if (llmFallback) {
      return { card: simpleCard(replyTitle, llmFallback, 'blue') }
    }
    return {
      card: simpleCard(replyTitle, formatWebSearchAnswer(lang, workingText, searched), 'blue'),
    }
  }

  const qaContext = [
    'This is a normal product / risk Q&A — NOT an incident investigation.',
    'Do NOT invent severity, Skills checklists, or RCA steps unless the user pasted an alert.',
    'Answer warmly and conversationally in short paragraphs — like a helpful teammate, not a command menu.',
    'Do NOT list knowledge / investigate / market / help as a fallback checklist unless the user asked for commands.',
    'Prefer V Exchange perpetual knowledge when relevant; ignore CFD broker pricing.',
    'Light emoji section headers + bold-keyword bullets are OK when structuring a real answer.',
    `Highly relevant KB (optional support only):\n${relevantKb
      .map((k) => `${k.title}: ${k.body.slice(0, 900)}`)
      .join('\n')}`,
  ].join('\n\n')
  const llm = await answerWithLlmRetry({
    lang,
    question: workingText,
    context: qaContext,
    temperature: 0.55,
  })
  if (llm) {
    const support = `\n\n---\n${formatSoftKbAnswer(lang, workingText, relevantKb, true)}`
    return { card: simpleCard(replyTitle, `${llm}${support}`, 'blue') }
  }
  return {
    card: simpleCard(replyTitle, formatSoftKbAnswer(lang, workingText, relevantKb, false), 'blue'),
  }
}

function formatSourcesFooter(
  lang: Lang,
  hits: { title: string; url: string; source?: string }[],
): string {
  const header =
    lang === 'zh-Hans' ? '📎 **数据源**' : lang === 'zh-Hant' ? '📎 **資料來源**' : '📎 **Sources**'
  const lines = [header]
  for (const h of hits.slice(0, 4)) {
    const label = h.source ? `${h.title} · ${h.source}` : h.title
    lines.push(`• [${label}](${h.url})`)
  }
  return lines.join('\n')
}

/** Meta / ops-principle docs — only keep when the user asked about the KB itself. */
const META_KB_TITLE =
  /使用原则|使用原則|knowledge base principles|audience|ai duties|read-only limits|证据等级|證據等級/i

/** Keep only KB hits that are actually about the question (avoid random excerpt dumps). */
function pickRelevantKb(
  question: string,
  kb: { id: string; title: string; body: string; score: number }[],
): { id: string; title: string; body: string; score: number }[] {
  const q = question.toLowerCase()
  const askingAboutKb = /知识库|知識庫|knowledge|使用原则|使用原則|skills?|rag/.test(q)
  const stop = new Set([
    '知识库',
    '知識庫',
    'knowledge',
    'skill',
    'skills',
    've',
    'v',
    'exchange',
    '什么是',
    '什麼是',
    '什么',
    '什麼',
    '怎么',
    '怎麼',
    '如何',
    '请问',
    '請問',
    '有哪些',
    '哪些',
    '一下',
  ])
  // Use bi/trigram tokenize so「可能出现的风险有哪些」still overlaps title「可能出现的风险」
  const qTokens = tokenize(question).filter((t) => t.length >= 2 && !stop.has(t))
  return kb
    .filter((k) => {
      if (k.score < 8) return false
      if (!askingAboutKb && META_KB_TITLE.test(k.title)) return false
      const title = k.title.toLowerCase()
      const bodyHead = k.body.slice(0, 320).toLowerCase()
      const titleHit = qTokens.some((t) => t.length >= 2 && title.includes(t))
      const strongTitleHit = qTokens.some((t) => t.length >= 4 && title.includes(t))
      const bodyPhraseHit = qTokens.some((t) => t.length >= 3 && bodyHead.includes(t))
      if (strongTitleHit) return true
      if (titleHit && k.score >= 10) return true
      // Very strong RAG score + body phrase — still never meta principles for unrelated Q
      return k.score >= 20 && bodyPhraseHit && qTokens.length > 0
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, 2)
}

/** Soft KB-only block for normal Q&A (no Skills / no severity). */
function formatSoftKbAnswer(
  lang: Lang,
  question: string,
  kb: { title: string; body: string }[],
  asSupportOnly: boolean,
): string {
  if (!kb.length) {
    if (asSupportOnly) return ''
    if (lang === 'zh-Hans') {
      return [
        '🙂 这个问题我这边没有特别贴切的现成摘录。',
        '',
        '你可以换个说法再问我；产品／权限找 **@Yan Haixiang**，或者直接贴一条告警，我帮你一起看。',
      ].join('\n')
    }
    if (lang === 'zh-Hant') {
      return [
        '🙂 這個問題我這邊沒有特別貼切的現成摘錄。',
        '',
        '你可以換個說法再問我；產品／權限找 **@Yan Haixiang**，或者直接貼一條告警，我幫你一起看。',
      ].join('\n')
    }
    return [
      '🙂 I don’t have a closely matching excerpt for that.',
      '',
      'Try rephrasing; for product / access ask **@Yan Haixiang**, or paste an alert and I’ll dig in with you.',
    ].join('\n')
  }
  const lines: string[] = []
  if (lang === 'zh-Hans') {
    lines.push(asSupportOnly ? '📎 **参考摘录**' : '📖 **相关知识摘录**', '')
  } else if (lang === 'zh-Hant') {
    lines.push(asSupportOnly ? '📎 **參考摘錄**' : '📖 **相關知識摘錄**', '')
  } else {
    lines.push(asSupportOnly ? '📎 **Supporting excerpts**' : '📖 **Related knowledge**', '')
  }
  for (const k of kb.slice(0, 2)) {
    const excerpt = k.body.replace(/\s+/g, ' ').trim().slice(0, 220)
    lines.push(`• **${k.title}**`)
    lines.push(`  ${excerpt}${k.body.length > 220 ? '…' : ''}`)
  }
  return lines.join('\n')
}
