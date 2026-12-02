/**
 * Regression for NL dialogue mode-lock fixes (#1–#17).
 * Run: npx tsx scripts/check-nl-dialogue-fixes.ts
 */
import { handleMessage, handleCardAction } from '../api/lark/_lib/agent.ts'
import {
  classifyIntent,
  COMMAND_AMBIGUOUS_COMPLETE,
  isCasualChat,
  looksLikeClearMarketAsk,
  looksLikeInvestigationQuestion,
  looksLikePureChat,
  looksLikeReportEditInstruction,
  looksLikeSemanticQuestion,
  SOFT_ACK_RE,
} from '../api/lark/_lib/scope.ts'
import { shouldRespond } from '../api/lark/_lib/parse.ts'
import { clearSession, getSession, saveSession } from '../api/lark/_lib/store.ts'
import { investigationActionToast, wrapCallbackCard } from '../api/lark/event.ts'
import type { IncomingMessage } from '../api/lark/_lib/types.ts'

const fails: string[] = []
function assert(cond: boolean, msg: string) {
  if (!cond) fails.push(msg)
}

const chat = 'smoke_nl_chat'
const user = 'smoke_nl_user'

function msg(text: string, id: string, extra?: Partial<IncomingMessage>): IncomingMessage {
  return {
    messageId: id,
    chatId: chat,
    chatType: 'p2p',
    openId: user,
    messageType: 'text',
    text,
    mentionedBot: true,
    rawContent: JSON.stringify({ text }),
    ...extra,
  }
}

function seedInvestigate(opts?: { awaiting?: string; supplementOpen?: boolean }) {
  clearSession(chat, user)
  const s = getSession(chat, user)
  s.mode = 'investigate'
  s.preferredLang = 'zh-Hans'
  s.pathSteps = [
    {
      id: 's1',
      skillId: 'L1-07',
      label: '核对后管深度',
      raw: '',
      required: true,
      status: 'pending',
    },
    {
      id: 's2',
      skillId: 'L1-07',
      label: '前端盘口',
      raw: '',
      required: true,
      status: 'pending',
    },
  ]
  s.pathStepIndex = 0
  s.lastReportId = 'inc_nl'
  s.facts = ['depth alert seed']
  s.stepAwaiting = (opts?.awaiting as any) || 'none'
  if (opts?.supplementOpen) {
    s.interactions = [
      {
        role: 'user',
        kind: 'command',
        text: 'guide_step_supplement:s1',
        at: Date.now(),
      },
    ]
    s.stepAwaiting = 'supplement'
  }
  saveSession(chat, user, s)
}

// —— scope unit checks ——
assert(COMMAND_AMBIGUOUS_COMPLETE.test('完成'), '#9 COMMAND_AMBIGUOUS_COMPLETE matches 完成')
assert(
  classifyIntent('完成', { inInvestigateSession: false, mentionedBot: true, chatType: 'p2p' }) !==
    'archive',
  '#9 bare 完成 must not classify as archive',
)
assert(
  classifyIntent('结束排查', { inInvestigateSession: false, mentionedBot: true, chatType: 'p2p' }) ===
    'archive',
  '#4 结束排查 → archive',
)
assert(
  !looksLikeReportEditInstruction('今天天气不错我们聊聊吧好吗'),
  '#6 long chat is not a report edit instruction',
)
assert(
  looksLikeReportEditInstruction('把结论改成无风险'),
  '#6 explicit edit instruction still matches',
)
assert(looksLikeInvestigationQuestion('为什么要看后管？'), '#1 investigation question detector')
assert(looksLikeClearMarketAsk('黄金行情怎么样'), '#14 clear market ask')
assert(looksLikePureChat('晚上吃啥') || isCasualChat('晚上吃啥'), 'colloquial food chat detector')
assert(looksLikeSemanticQuestion('新加坡在哪'), 'geo factoid semantic question')
assert(
  classifyIntent('黄金行情怎么样', {
    inInvestigateSession: true,
    mentionedBot: true,
    chatType: 'p2p',
  }) === 'market',
  '#14 mid-inv clear market → market intent',
)
assert(
  classifyIntent('any alerts?', {
    inInvestigateSession: false,
    mentionedBot: true,
    chatType: 'p2p',
  }) !== 'investigate',
  '#8 alerts? must not soft-match investigate',
)
assert(
  classifyIntent('investigae', {
    inInvestigateSession: false,
    mentionedBot: true,
    chatType: 'p2p',
  }) === 'investigate',
  '#8 typo investigae → investigate',
)
assert(SOFT_ACK_RE.test('好的'), '#13 soft ack 好的')
assert(
  !shouldRespond({
    messageId: 'g1',
    chatId: 'gc',
    chatType: 'group',
    openId: 'ou_x',
    messageType: 'text',
    text: '为什么要看后管？',
    mentionedBot: false,
    rawContent: '',
  }),
  '#7 group without @ stays silent (intentional)',
)
assert(
  shouldRespond({
    messageId: 'g2',
    chatId: 'gc',
    chatType: 'group',
    openId: 'ou_x',
    messageType: 'text',
    text: '为什么要看后管？',
    mentionedBot: true,
    rawContent: '',
  }),
  '#7 group with @ responds',
)

const toastWrap = wrapCallbackCard({
  config: { wide_screen_mode: true },
  header: { title: { tag: 'plain_text', content: 't' } },
  elements: [],
})
assert(toastWrap.type === 'raw' && Boolean(toastWrap.data), '#12 wrapCallbackCard shape')
assert(
  /新告警|new alert/i.test(investigationActionToast('new_alert_replace_confirm', 'zh-Hans').content),
  '#12 new_alert toast copy',
)

// —— #1 mid-inv question reaches investigation (not「开始排查」) ——
seedInvestigate()
{
  const r = await handleMessage(msg('为什么要看后管？', 'q1'))
  const blob = JSON.stringify(r?.card || {})
  assert(!/请先说明要排查的问题|Please specify the issue first/i.test(blob), '#1 must not tip start-investigate')
  // questionMode may LLM or FAQ — either way not the empty start prompt
  assert(Boolean(r?.card), '#1 returns a card')
}

// —— Life / general Q mid-inv must not dump「开始排查」(UAT: 晚上吃啥 / 新加坡在哪) ——
seedInvestigate()
{
  const r = await handleMessage(msg('晚上吃啥', 'dinner_inv'))
  const blob = JSON.stringify(r?.card || {})
  assert(!/开始排查|Start investigation|请先说明要排查/i.test(blob), 'mid-inv dinner chat ≠ start tip')
  assert(/聊聊|Chat|风险助手|麻辣烫|晚饭|dinner|eat/i.test(blob), 'mid-inv dinner chat answers')
}
seedInvestigate()
{
  const r = await handleMessage(msg('新加坡在哪', 'sg_inv'))
  const blob = JSON.stringify(r?.card || {})
  assert(!/开始排查|Start investigation|请先说明要排查/i.test(blob), 'mid-inv geo Q ≠ start tip')
  assert(/聊聊|Chat|风险助手|新加坡|Singapore|东南|Southeast/i.test(blob), 'mid-inv geo Q answers')
}
clearSession(chat, user)
{
  const s = getSession(chat, user)
  s.mode = 'gather_alerts'
  s.preferredLang = 'zh-Hans'
  s.facts = ['seed alert depth']
  saveSession(chat, user, s)
  const r = await handleMessage(msg('晚上吃啥', 'dinner_gather'))
  const blob = JSON.stringify(r?.card || {})
  assert(!/收到告警|Alert received|start_analysis/i.test(blob), 'gather dinner chat ≠ gather refresh')
  assert(/聊聊|Chat|风险助手|麻辣烫|晚饭|dinner|eat/i.test(blob), 'gather dinner chat answers')
}

// —— #15 bare @ mid-inv re-shows step ——
seedInvestigate()
{
  const r = await handleMessage(msg('', 'bare1'))
  const blob = JSON.stringify(r?.card || {})
  assert(
    /核对后管|guide_step_done|已完成此步|Done this step/i.test(blob),
    '#15 bare @ should re-show current step',
  )
  assert(!/请先说明要排查的问题/i.test(blob), '#15 bare @ must not tip start')
}

// —— #13 soft ack mid-inv tip ——
seedInvestigate()
{
  const r = await handleMessage(msg('好的', 'ack1'))
  const blob = JSON.stringify(r?.card || {})
  assert(/收到|Got it/i.test(blob), '#13 soft ack tip')
  assert(!/请先说明要排查的问题/i.test(blob), '#13 soft ack not start tip')
}

// —— #4 text 结束排查 asks report (same as button) ——
seedInvestigate()
{
  const r = await handleMessage(msg('结束排查', 'end1'))
  const blob = JSON.stringify(r?.card || {})
  assert(
    /end_and_report|end_without_report|是否生成报告|generate a report/i.test(blob),
    '#4 text end asks report choice',
  )
  assert(!/排查过程报告|Investigation report/i.test(blob) || /是否生成|generate/i.test(blob), '#4 not direct draft')
}

// —— #9 ambiguous 完成 ——
seedInvestigate()
{
  const r = await handleMessage(msg('完成', 'done1'))
  const blob = JSON.stringify(r?.card || {})
  assert(/确认完成范围|歧义|ambiguous/i.test(blob), '#9 完成 asks step vs case')
}

// —— #2 / #10 supplement chat escape ——
seedInvestigate({ supplementOpen: true })
{
  const r = await handleMessage(msg('今天中午吃什么？', 'sup1'))
  const s = getSession(chat, user)
  assert(s.stepAwaiting === 'supplement', '#2 chat answers but keeps the 补充 round open (ends only via 没有更多了 / 返回)')
  const blob = JSON.stringify(r?.card || {})
  assert(!/收到补充|supplement received|已记入补充/i.test(blob), '#2 chat not swallowed as supplement')
  const after = await handleMessage(msg('这是一条补充信息', 'sup_after_chat'))
  assert(/收到补充信息|Supplement received/.test(JSON.stringify(after?.card || {})), '#2 supplement text after a chat/question is still evidence')
}
seedInvestigate({ supplementOpen: true })
{
  const r = await handleMessage(msg('为什么要看后管？', 'sup_q_keep'))
  const s = getSession(chat, user)
  assert(s.pathStepIndex === 0, '#2 a question must not move the current step (was jumping to step 4)')
  assert(s.stepAwaiting === 'supplement', '#2 question keeps supplement round open')
  void r
}
seedInvestigate({ supplementOpen: true })
{
  const r = await handleMessage(msg('证据A 12bps', 'sup_bps'))
  assert(/收到补充信息|Supplement received/.test(JSON.stringify(r?.card || {})), '#2 soft-intent text (12bps) in supplement round is evidence, not market')
}

seedInvestigate({ awaiting: 'required_skip_reply' })
{
  const r = await handleMessage(msg('为什么要跳过？', 'await1'))
  const s = getSession(chat, user)
  assert(s.stepAwaiting === 'required_skip_reply', '#10 question keeps awaiting (no silent advance)')
  const blob = JSON.stringify(r?.card || {})
  assert(!/请先说明要排查的问题/i.test(blob), '#10 question answered (not start tip)')
  void r
}

// —— #3 gather chat escape ——
clearSession(chat, user)
{
  const alert =
    '【档位深度监控】深度告警\n合约: XAU_USD\n侧别: SELL\n当前深度: 100 USD\n告警阈值: <= 2500000 USD\n时间: 2026-11-25 10:00:00'
  await handleMessage(msg(alert, 'g0'))
  const before = getSession(chat, user)
  assert(before.mode === 'gather_alerts', '#3 gather mode')
  const n0 = before.facts.filter((f) => !f.startsWith('[chat-history]')).length
  const r = await handleMessage(msg('今天天气怎么样？', 'gchat'))
  const after = getSession(chat, user)
  const n1 = after.facts.filter((f) => !f.startsWith('[chat-history]')).length
  assert(n1 === n0, '#3 chat must not append a gather fact')
  const blob = JSON.stringify(r?.card || {})
  assert(!/start_analysis/.test(blob) || /天气|聊聊|Chat|风险助手/i.test(blob), '#3 chat answers, not fake gather refresh alone')
}

// —— #5 mid-alert confirm (not silent forgo) ——
seedInvestigate()
{
  const a2 =
    '【档位深度监控】深度告警\n合约: XAU_USD\n侧别: BUY\n当前深度: 200 USD\n告警阈值: <= 2500000 USD\n时间: 2026-11-25 11:00:00'
  const r = await handleMessage(msg(a2, 'na1'))
  const blob = JSON.stringify(r?.card || {})
  assert(/new_alert_replace_confirm|new_alert_as_supplement|new_alert_replace_cancel/.test(blob), '#5 confirm UI')
  const s = getSession(chat, user)
  assert(s.mode === 'investigate', '#5 stays investigate until confirm')
  assert(Boolean(s.pendingCommandText), '#5 stashes alert text')
  assert(!s.pendingCommand, '#5 pendingCommand unset')
}

// —— #6 report_draft chat escape ——
clearSession(chat, user)
{
  const s = getSession(chat, user)
  s.mode = 'report_draft'
  s.preferredLang = 'zh-Hans'
  s.lastReportId = 'inc_draft'
  s.lastReportMarkdown = '## 排查过程\n结论：待定'
  saveSession(chat, user, s)
  const r = await handleMessage(msg('闲聊', 'draft1'))
  const blob = JSON.stringify(r?.card || {})
  assert(!/改稿|revise|排查过程报告/.test(blob) || /聊聊|Chat|风险助手/i.test(blob), '#6 闲聊 escapes draft dump')
}

// —— #11 soft ack does not flip preferredLang ——
clearSession(chat, user)
{
  const s = getSession(chat, user)
  s.mode = 'investigate'
  s.preferredLang = 'en'
  s.pathSteps = [
    {
      id: 's1',
      skillId: 'L1-07',
      label: 'check',
      raw: '',
      required: true,
      status: 'pending',
    },
  ]
  s.pathStepIndex = 0
  s.facts = ['seed']
  saveSession(chat, user, s)
  await handleMessage(msg('好的', 'lang1'))
  const after = getSession(chat, user)
  assert(after.preferredLang === 'en', '#11 soft ack keeps EN session lang')
}

// —— #16 escalatee chat escape ——
{
  const {
    rememberEscalationPending,
    clearEscalationPending,
  } = await import('../api/lark/_lib/escalate.ts')
  const escUser = 'ou_nl_esc_senior'
  clearSession(chat, escUser)
  await rememberEscalationPending(escUser, {
    operatorChatId: 'op_chat',
    operatorOpenId: 'ou_nl_esc_op',
    incidentId: 'inc_esc',
    stepId: 's1',
    stepLabel: 'step1',
    stepIndex: 0,
    totalSteps: 2,
    roles: ['Yan'],
    lang: 'zh-Hans',
    awaitingEvidence: false,
    at: Date.now(),
    factsPreview: 'depth alert',
    timelinePreview: 't0',
  })
  const r = await handleMessage(msg('闲聊', 'esc1', { openId: escUser }))
  const blob = JSON.stringify(r?.card || {})
  assert(!/反馈已同步|feedback synced|已记入升级/i.test(blob), '#16 闲聊 not ingested as escalate feedback')
  await clearEscalationPending(escUser)
  void r
}

// —— #17 closeOpenSupplementRound marker after cancel ——
seedInvestigate({ supplementOpen: true })
{
  await handleMessage(msg('取消补充', 'sup_cancel'))
  const s = getSession(chat, user)
  assert(s.stepAwaiting === 'none' || !s.stepAwaiting, '#17 awaiting cleared')
  const closed = (s.interactions || []).some((it) =>
    String(it.text || '').startsWith('guide_step_supplement_done:closed'),
  )
  assert(closed, '#17 writes supplement_done closed marker')
}

clearSession(chat, user)

if (fails.length) {
  console.error('NL_DIALOGUE_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('NL_DIALOGUE_OK')
