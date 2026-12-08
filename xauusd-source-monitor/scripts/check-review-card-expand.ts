/**
 * Review board + report detail keep the main module visible; long modules stay
 * behind expand buttons and appear only when opened (content not shortened).
 * Run: npx tsx scripts/check-review-card-expand.ts
 */
import { incidentDetailCard, reviewCard } from '../api/lark/_lib/cards.ts'
import { handleCardAction } from '../api/lark/_lib/agent.ts'
import { clearAllIncidentsDurable, upsertIncidentDurable } from '../api/lark/_lib/store.ts'
import type { IncidentRecord } from '../api/lark/_lib/types.ts'

process.env.LARK_APP_ID = 'test_app'
process.env.LARK_APP_SECRET = 'test_secret'
process.env.LARK_ADMIN_OPEN_ID = 'ou_expand_admin'
process.env.LARK_YAN_ONLY_PUSH = '0'

const fails: string[] = []
const check = (cond: boolean, msg: string) => {
  if (!cond) fails.push(msg)
  else console.log(`ok  ${msg}`)
}

const longSummary = [
  '📋 **排查过程报告**',
  '',
  '⏰ **时间线摘要**',
  '1. 用户粘贴告警',
  '2. 完成步骤后生成报告',
  '',
  '• 结论：尚不明确，需后管核对。',
].join('\n')

const alert =
  '【价差预警监控】最新成交价与标记价格价差\n合约: XAU_USD\n当前价差比例: 0.05%\n告警时间: 2026-12-08 13:00:00'

const inc: IncidentRecord = {
  id: 'inc_expand_demo',
  title: '【价差预警监控】· 2026-12-08',
  severity: 'P2',
  summary: longSummary,
  facts: [alert, '值班人员已完成步骤：核对价差'],
  skills: ['L1-03 · 价差预警监控'],
  knowledge: ['告警清单'],
  interactions: [
    {
      at: Date.now() - 60_000,
      role: 'user',
      kind: 'alert',
      text: alert,
    },
    {
      at: Date.now() - 30_000,
      role: 'bot',
      kind: 'guide',
      text: '请完成本步',
    },
  ],
  recommendations: [],
  status: 'open',
  createdAt: Date.now() - 120_000,
  updatedAt: Date.now(),
  lang: 'zh-Hans',
}

const compact = JSON.stringify(incidentDetailCard({ lang: 'zh-Hans', incident: inc }))
check(compact.includes('报告详情'), 'detail title stays on the main card')
check(compact.includes('展开完整摘要'), 'detail offers 展开完整摘要')
check(compact.includes('展开全部'), 'detail offers 展开全部')
check(!compact.includes('📋 **完整摘要**'), 'full summary is hidden until expanded')
check(!compact.includes('结论：尚不明确'), 'summary body is not on the compact card')
check(compact.includes('改判／补判'), 'verdict actions stay on the main card')
check(compact.includes('返回复盘'), 'back button stays on the main card')

const expanded = JSON.stringify(
  incidentDetailCard({
    lang: 'zh-Hans',
    incident: inc,
    expand: { summary: true, facts: true, timeline: true },
  }),
)
check(expanded.includes('📋 **完整摘要**'), 'expanded card shows full summary heading')
check(expanded.includes('结论：尚不明确'), 'expanded card keeps the full summary text')
check(expanded.includes('收起完整摘要') || expanded.includes('收起全部'), 'expanded card can collapse')

const board = JSON.stringify(reviewCard({ lang: 'zh-Hans', incidents: [inc] }))
check(board.includes('告警／报告复盘'), 'review title stays')
check(board.includes('展开统计图表'), 'review offers 展开统计图表')
check(board.includes('近期告警／报告'), 'review list stays on the main card')
check(!board.includes('按严重度'), 'severity chart stays collapsed by default')
check(!board.includes('近 7 日活跃'), '7-day chart stays collapsed by default')

const boardOpen = JSON.stringify(
  reviewCard({ lang: 'zh-Hans', incidents: [inc], expand: { charts: true } }),
)
check(boardOpen.includes('按严重度'), 'expanded review shows severity chart')
check(boardOpen.includes('近 7 日活跃'), 'expanded review shows 7-day chart')
check(boardOpen.includes('收起统计图表'), 'expanded review can collapse charts')

await clearAllIncidentsDurable()
await upsertIncidentDurable(inc)

const replyExpand = await handleCardAction({
  openId: 'ou_expand_admin',
  chatId: 'oc_expand',
  messageId: 'om_expand_summary',
  value: {
    action: 'incident_expand',
    incidentId: inc.id,
    summary: '1',
    facts: '0',
    timeline: '0',
  },
  chatType: 'p2p',
})
const replyBlob = JSON.stringify(replyExpand?.card || {})
check(replyBlob.includes('📋 **完整摘要**'), 'incident_expand card action reveals the summary')
check(replyBlob.includes('结论：尚不明确'), 'incident_expand keeps the full summary text')
check(!replyBlob.includes('📥 **摄入告警／证据**'), 'facts stay folded when only summary is opened')

const replyCharts = await handleCardAction({
  openId: 'ou_expand_admin',
  chatId: 'oc_expand',
  messageId: 'om_expand_charts',
  value: { action: 'review_expand', charts: '1' },
  chatType: 'p2p',
})
const chartsBlob = JSON.stringify(replyCharts?.card || {})
check(chartsBlob.includes('按严重度'), 'review_expand card action reveals charts')
check(chartsBlob.includes('近期告警／报告'), 'review list remains after expanding charts')

await clearAllIncidentsDurable()

if (fails.length) {
  console.error('REVIEW_CARD_EXPAND_FAIL', fails.length)
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('REVIEW_CARD_EXPAND_OK')
