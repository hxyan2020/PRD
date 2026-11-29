import { DEFAULT_APP_LANG, LANG_LABEL, messages, type AppLang } from '../src/i18n/messages.ts'
import { isZh, normalizeZhScript, zhField, zhUi } from '../src/i18n/zh.ts'

const langs = Object.keys(LANG_LABEL) as AppLang[]
const fails: string[] = []

if (DEFAULT_APP_LANG !== 'zh-Hans') {
  fails.push(`DEFAULT_APP_LANG=${DEFAULT_APP_LANG} (want zh-Hans)`)
}
if (langs.join(',') !== 'en,zh-Hant,zh-Hans') {
  fails.push(`LANG_LABEL order/keys = ${langs.join(',')} (want en,zh-Hant,zh-Hans)`)
}
if (LANG_LABEL['zh-Hans'] !== '简中') fails.push(`label zh-Hans=${LANG_LABEL['zh-Hans']}`)
if (LANG_LABEL['zh-Hant'] !== '繁中') fails.push(`label zh-Hant=${LANG_LABEL['zh-Hant']}`)

const enKeys = Object.keys(messages.en)
for (const L of langs) {
  const miss = enKeys.filter((k) => !(k in messages[L]))
  if (miss.length) fails.push(`${L} missing keys: ${miss.slice(0, 8).join(',')}`)
}

const hansTitle = messages['zh-Hans'].title || ''
const hantTitle = messages['zh-Hant'].title || ''
if (!/风险/.test(hansTitle)) fails.push(`zh-Hans title not Simplified: ${hansTitle}`)
if (!/風險/.test(hantTitle)) fails.push(`zh-Hant title not Traditional: ${hantTitle}`)
if (!/语言/.test(messages['zh-Hans'].menuLanguage || '')) {
  fails.push(`zh-Hans menuLanguage=${messages['zh-Hans'].menuLanguage}`)
}
if (!/語言/.test(messages['zh-Hant'].menuLanguage || '')) {
  fails.push(`zh-Hant menuLanguage=${messages['zh-Hant'].menuLanguage}`)
}

if (!isZh('zh-Hans') || !isZh('zh-Hant') || isZh('en')) fails.push('isZh helper broken')
if (zhUi('zh-Hans', '風險工具') !== '风险工具') {
  fails.push(`zhUi Hans convert failed: ${zhUi('zh-Hans', '風險工具')}`)
}

/** Traditional-only glyphs (not shared with Hans) — must not survive zh-Hans output. */
const HANT_ONLY = /[設觀點債無聯準報實質機維壓黃調鷹會顯與軟經長線動]/

// Mixed Kitco / Yahoo lines from live 早报 (Trad opp + Hans risk + Trad risk)
const mixedOpp =
  'Kitco 建設性觀點：債息明顯下行與美元走軟仍是無孳息黃金的經典利好組合，長期基本面未破；即便聯準會按兵不動且短線有所回吐，跌破。'
const mixedRiskHans =
  'Yahoo 美元指数 DX-Y.NYB 报 104.035，美元偏强推高持有黄金的汇率机会成本，通常会压抑 XAUUSD 永续。'
const mixedRiskHant =
  'Yahoo ^TNX（美債 10 年）報 4.936%，實質利率壓力偏高，推升無孳息黃金的機會成本，益率維持高位期間壓抑。'

const oppHans = normalizeZhScript(mixedOpp, 'zh-Hans')
const riskHans = normalizeZhScript(mixedRiskHans, 'zh-Hans')
const risk2Hans = normalizeZhScript(mixedRiskHant, 'zh-Hans')
const oppHant = normalizeZhScript(mixedOpp, 'zh-Hant')

if (HANT_ONLY.test(oppHans) || !/建设性观点/.test(oppHans) || !/联准会/.test(oppHans)) {
  fails.push(`normalizeZhScript opp→Hans still Hant: ${oppHans.slice(0, 80)}`)
}
if (HANT_ONLY.test(risk2Hans) || !/美债/.test(risk2Hans) || !/实质/.test(risk2Hans)) {
  fails.push(`normalizeZhScript TNX→Hans still Hant: ${risk2Hans.slice(0, 80)}`)
}
if (!/报/.test(riskHans) || /報/.test(riskHans)) {
  fails.push(`normalizeZhScript DXY Hans regress: ${riskHans.slice(0, 80)}`)
}
if (!/建設性觀點/.test(oppHant) || /建设性观点/.test(oppHant)) {
  fails.push(`normalizeZhScript opp→Hant not Traditional: ${oppHant.slice(0, 80)}`)
}
if (zhField('zh-Hans', mixedOpp, 'en') !== oppHans) {
  fails.push('zhField(zh-Hans) did not normalize mixed Opp')
}
if (zhField('zh-Hant', mixedRiskHans, 'en') !== normalizeZhScript(mixedRiskHans, 'zh-Hant')) {
  fails.push('zhField(zh-Hant) did not normalize mixed Risk')
}

console.log(
  fails.length ? `FAIL ${fails.length}\n${fails.join('\n')}` : 'WEB_ZH_HANS_OK',
)
process.exit(fails.length ? 1 : 0)
