/**
 * Oscillation / push news headlines must follow the user's language.
 * Run: npx tsx scripts/check-osc-news-translate.ts
 */
import fs from 'node:fs/promises'
import {
  buildOscillationAlertCard,
  localizeOscillationNews,
  type OscillationSnapshot,
} from '../api/lark/_lib/oscillationAlert.ts'
import { translateHeadlineForLang } from '../api/lark/_lib/llm.ts'

const fails: string[] = []

const oscSrc = await fs.readFile(
  new URL('../api/lark/oscillation-alert.ts', import.meta.url),
  'utf8',
)
if (!oscSrc.includes('localizeOscillationNews')) {
  fails.push('oscillation-alert.ts missing localizeOscillationNews')
}
if (!oscSrc.includes('resolveDailyMarketLang')) {
  fails.push('oscillation-alert.ts missing resolveDailyMarketLang')
}

const llmSrc = await fs.readFile(new URL('../api/lark/_lib/llm.ts', import.meta.url), 'utf8')
if (!llmSrc.includes('export async function translateHeadlineForLang')) {
  fails.push('llm.ts missing translateHeadlineForLang')
}

// Already-Chinese → OpenCC / passthrough without requiring API key
const hans = await translateHeadlineForLang(
  '美联储偏好通胀指标升至3.8%，2027年政策压力上升',
  'zh-Hans',
)
if (!/美联储|通胀/.test(hans)) fails.push(`hans passthrough failed: ${hans}`)

const hant = await translateHeadlineForLang(
  '美联储偏好通胀指标升至3.8%',
  'zh-Hant',
)
if (!/美聯儲|通脹|升至/.test(hant)) fails.push(`hant OpenCC failed: ${hant}`)

const enKeep = await translateHeadlineForLang(
  "Fed’s preferred inflation gauge accelerated to 3.8%",
  'en',
)
if (!/Fed|inflation|3\.8/i.test(enKeep)) fails.push(`en keep failed: ${enKeep}`)

const enToZh = await translateHeadlineForLang(
  "[CNBC] Fed's preferred inflation gauge accelerated to 3.8% in October",
  'zh-Hans',
)
if (!/[\u4e00-\u9fff]/.test(enToZh)) {
  fails.push(`EN→zh-Hans did not translate: ${enToZh}`)
}

const base: OscillationSnapshot = {
  fetchedAt: Date.now(),
  venue: 'binance',
  venueLabel: 'Binance XAUUSDT',
  last: 3664.3,
  volRecentPct: null,
  volMeanPct: null,
  volRatio: null,
  fundingPct: null,
  fundingMeanAbsPct: null,
  fundingRatio: null,
  oi: 106854,
  newsHeadline:
    "[CNBC] Fed’s preferred inflation gauge accelerated to 3.8% in October, raising the 2027 stakes for the central bank",
  newsUrl: 'https://www.cnbc.com/example',
  triggers: ['breaking_news'],
  demo: false,
}

const localized = await localizeOscillationNews(base, 'zh-Hans')
if (!/[\u4e00-\u9fff]/.test(localized.newsHeadline || '')) {
  fails.push(`localizeOscillationNews left English: ${localized.newsHeadline}`)
}
const card = buildOscillationAlertCard(localized, 'ou_test', 'zh-Hans')
const blob = JSON.stringify(card)
if (!blob.includes('突发新闻')) fails.push('ZH alert card missing 突发新闻')
if (!blob.includes('震荡行情预警')) fails.push('ZH alert title missing')
if (!blob.includes(localized.newsHeadline || 'x')) {
  fails.push('card missing translated news headline in body/sources')
}

const enCard = buildOscillationAlertCard(base, 'ou_test', 'en')
const enBlob = JSON.stringify(enCard)
if (!enBlob.includes('Breaking news')) fails.push('EN card missing Breaking news')
if (!enBlob.includes('Oscillation alert')) fails.push('EN title missing')

if (fails.length) {
  console.error('FAIL', fails)
  process.exit(1)
}
console.log('ok osc-news-translate', {
  hans: hans.slice(0, 40),
  hant: hant.slice(0, 40),
  localizedPreview: (localized.newsHeadline || '').slice(0, 60),
})
