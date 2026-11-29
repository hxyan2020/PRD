/**
 * Reply language follows the user's session language when they paste
 * Chinese alert evidence after an English command (Investigate).
 * Run: npx tsx scripts/check-follow-user-lang.ts
 */
import { detectLang, stickSessionLangOnEvidence } from '../api/lark/_lib/lang.ts'
import {
  isGatherInstructionOnly,
  looksLikeIncidentEvidence,
} from '../api/lark/_lib/scope.ts'
import { alertGatherCard } from '../api/lark/_lib/cards.ts'

const fails: string[] = []

const depthAlert = `【档位深度监控】深度告警
合约: XAU_USD
侧别: BUY
当前深度: 163951.37 USD
告警阈值: <= 2500000 USD
时间: 2026-11-25 09:07:44`

const afterInvestigate = detectLang('Investigate', 'zh-Hans')
if (afterInvestigate !== 'en') fails.push(`Investigate → ${afterInvestigate} (want en)`)

const rawOnAlert = detectLang(depthAlert, 'en')
if (rawOnAlert === 'en') fails.push('raw detectLang on ZH alert unexpectedly stayed en')

const isEvidence =
  looksLikeIncidentEvidence(depthAlert) && !isGatherInstructionOnly(depthAlert)
if (!isEvidence) fails.push('depth alert should look like incident evidence')

const sticky = stickSessionLangOnEvidence(depthAlert, rawOnAlert, 'en', isEvidence)
if (sticky !== 'en') fails.push(`sticky after EN session → ${sticky} (want en)`)

// Explicit ZH command still switches
const afterZhCmd = detectLang('排查', 'en')
const stickyZhCmd = stickSessionLangOnEvidence(
  '排查',
  afterZhCmd,
  'en',
  looksLikeIncidentEvidence('排查') && !isGatherInstructionOnly('排查'),
)
if (stickyZhCmd !== 'zh-Hans' && stickyZhCmd !== 'zh-Hant') {
  fails.push(`排查 under EN session → ${stickyZhCmd} (want zh)`)
}

const card = alertGatherCard({
  lang: 'en',
  alerts: [depthAlert],
  chatId: 'oc_x',
  chatType: 'p2p',
})
const blob = JSON.stringify(card)
if (!blob.includes('Alert received')) fails.push('EN gather card missing Alert received')
if (/收到告警/.test(blob)) fails.push('EN gather card still has ZH 收到告警')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok follow-user-lang', { afterInvestigate, rawOnAlert, sticky, stickyZhCmd })
