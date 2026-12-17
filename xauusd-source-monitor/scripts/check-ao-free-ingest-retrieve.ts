/**
 * Alert-optimize free-form ingest: auto profile + retrieve conditions.
 * Run: npx tsx scripts/check-ao-free-ingest-retrieve.ts
 */
import { readFileSync } from 'node:fs'
import {
  AO_SIZE_WARN_BYTES,
  answerUploadedDataQuestion,
  applyRetrieveConditions,
  assessQuestionScope,
  buildDatasetTableProfile,
  buildRetrieveConditions,
  exceedsAoSizeWarn,
  formatAoBytes,
  inferTablePurpose,
  initialStatusSteps,
  parseCsvText,
  analyzeAlertOptimize,
  peekDatasetRows,
  buildSuggestedQuestions,
  buildLargeDataCompressOptions,
  compressDatasetsForContinue,
  needsLargeDataOptimize,
  pushAoAudit,
  formatAoAuditLog,
  appendAuditToReport,
  applyAoApiFieldFilter,
  applyAoApiQueryFilter,
  withAoApiQuery,
  apiSourceSettingsReady,
  aoApiFrequencyMs,
  parseAoApiFieldFilter,
  buildCharts,
  buildCompareRowsChart,
  buildComprehensiveAoReport,
  resolveAoReportTemplate,
  aoReportMarkdownToHtml,
  aoCopy,
  directionLabel,
  AO_QUESTION_TEMPLATE,
  deriveFollowUpThemes,
} from '../src/lib/alertOptimize.ts'
import { messages, LANG_LABEL, type AppLang } from '../src/i18n/messages.ts'

const fails: string[] = []

const csv = [
  'alert_name,trigger_value,threshold,valid,ts',
  'depth_gap,12.5,8,误报,2026-03-01T01:00:00Z',
  'depth_gap,22.1,8,有效,2026-03-01T02:00:00Z',
  'spread_wide,3.2,5,有效,2026-03-01T03:00:00Z',
  'depth_gap,,8,误报,2026-03-01T04:00:00Z',
  'spread_wide,9.9,5,,2026-03-01T05:00:00Z',
].join('\n')

const ds = parseCsvText(csv, 'alerts.csv')
const purpose = inferTablePurpose(ds.columns, ds.name, 'zh-Hans')
if (purpose.kind !== 'alert_logs' && purpose.kind !== 'human_labels') {
  fails.push(`expected alert_logs or human_labels, got ${purpose.kind}`)
}

const profile = buildDatasetTableProfile(ds, 'zh-Hans')
if (!profile.headers.includes('alert_name')) fails.push('missing alert_name header')
if (!/告警|标注|日志/.test(profile.purpose)) fails.push(`purpose weak: ${profile.purpose}`)
if (profile.rowCount !== 5) fails.push(`rowCount ${profile.rowCount}`)
if (profile.columnCount !== 5) fails.push(`columnCount ${profile.columnCount}`)
if (!profile.capacityLabel) fails.push('capacityLabel empty')
if (!profile.missing.some((m) => m.column === 'trigger_value' || m.column === 'valid')) {
  fails.push('expected missing on trigger_value or valid')
}
if (profile.summaryLines.length < 4) fails.push('summary too short')

const conds = buildRetrieveConditions(ds, 'zh-Hans')
if (!conds.length) fails.push('no retrieve conditions')
if (!conds.some((c) => c.column === 'alert_name')) fails.push('no alert_name condition')
if (!conds.some((c) => c.fieldKind === 'numeric')) fails.push('no numeric condition')

const enabled = conds.map((c) =>
  c.column === 'alert_name'
    ? { ...c, enabled: true, op: 'eq' as const, value: 'depth_gap' }
    : c,
)
const filtered = applyRetrieveConditions([ds], enabled)
if (filtered[0]!.rowCount !== 3) {
  fails.push(`filter expected 3 depth_gap rows, got ${filtered[0]!.rowCount}`)
}

const report = analyzeAlertOptimize({
  datasets: filtered,
  alertName: '',
  directions: ['threshold'],
  notes: '',
  lang: 'zh-Hans',
})
if (!report.readback.some((l) => /表头|Headers/i.test(l) || /alert_name/.test(l))) {
  fails.push('analyze readback missing profile-ish lines')
}
if (/要求三槽|三槽齐全|three slots/.test(report.assumptions.join('\n'))) {
  fails.push('assumptions still require fixed three slots')
}

const page = readFileSync(new URL('../src/pages/AlertOptimizePage.tsx', import.meta.url), 'utf8')
if (page.includes("SLOTS.map") || page.includes("aoAlertSlotsTitle")) {
  // title key may still exist in i18n; page must not render three slots
}
if (page.includes("SLOTS.map") || /slotSets|slotDrafts|SLOTS\s*=/.test(page)) {
  fails.push('page still uses three-slot state')
}
if (!page.includes('aoProfileTitle') || !page.includes('aoRetrieveTitle')) {
  fails.push('page missing profile/retrieve UI')
}
if (!page.includes('buildRetrieveConditions') || !page.includes('applyRetrieve')) {
  fails.push('page missing retrieve wiring')
}

const vercelCards = readFileSync(
  new URL('../api/lark/_lib/cards.ts', import.meta.url),
  'utf8',
)
if (/三槽数据源/.test(vercelCards)) fails.push('Lark card still says 三槽数据源')

if (AO_SIZE_WARN_BYTES !== 100 * 1024 * 1024) fails.push('warn threshold must be 100MB')
if (exceedsAoSizeWarn(AO_SIZE_WARN_BYTES)) fails.push('exact 100MB should not warn')
if (!exceedsAoSizeWarn(AO_SIZE_WARN_BYTES + 1)) fails.push('>100MB must warn')
if (!/MB/.test(formatAoBytes(AO_SIZE_WARN_BYTES))) fails.push('formatAoBytes broken')

const apiSrc = readFileSync(new URL('../api/alert-optimize.ts', import.meta.url), 'utf8')
if (/status\(413\)/.test(apiSrc)) fails.push('API must not hard-fail 413 on size')
if (!apiSrc.includes('needsConfirm') || !apiSrc.includes('acceptLarge')) {
  fails.push('API missing soft confirm / acceptLarge')
}
if (!page.includes('aoSizeWarnTitle') || !page.includes('confirmSizeWarn')) {
  fails.push('page missing 100MB soft-warn UI')
}
if (!page.includes('skipRetrieve') || !page.includes('aoRetrieveSkip')) {
  fails.push('page missing skippable retrieve')
}
if (!page.includes('askAboutData') || !page.includes('aoAskTitle')) {
  fails.push('page missing step-③ ask UI')
}
if (!page.includes('assessQuestionScope') || !page.includes('answerUploadedDataQuestion')) {
  fails.push('page missing grounded ask / scope wiring')
}
if (!page.includes('aoPreviewTop') || !page.includes('aoPreviewBottom') || !page.includes('rowPreview')) {
  fails.push('page must always show top5/bottom5 row preview after upload')
}
if (!page.includes('buildSuggestedQuestions') || !page.includes('aoSuggestTitle')) {
  fails.push('page missing suggested common-question chips')
}

const suggested = buildSuggestedQuestions([ds], 'zh-Hans')
if (suggested.length < 3) fails.push(`expected ≥3 suggested questions, got ${suggested.length}`)
if (!suggested.some((s) => /阈值|threshold/i.test(s.label + s.question))) {
  fails.push('missing threshold / real-risk suggested question')
}
if (!suggested.some((s) => /深度|报价|quote|depth|异常|anomaly/i.test(s.label + s.question))) {
  fails.push('missing quote/depth anomaly suggested question')
}
if (!suggested.some((s) => /做市|MM quality|质量/i.test(s.label + s.question))) {
  fails.push('missing MM quality suggested question')
}
for (const s of suggested.slice(0, 3)) {
  const sc = assessQuestionScope(s.question, [ds], 'zh-Hans')
  if (!sc.inScope) fails.push(`suggested "${s.id}" out of scope: ${sc.reason}`)
}

const peek = peekDatasetRows(ds, 5)
if (peek.top.length !== 5) fails.push(`top preview expected 5, got ${peek.top.length}`)
if (peek.bottom.length !== 5) fails.push(`bottom preview expected 5, got ${peek.bottom.length}`)
if (peek.top[0]?.alert_name !== 'depth_gap') fails.push('top row 0 should be depth_gap')
if (peek.bottom[peek.bottom.length - 1]?.alert_name !== 'spread_wide') {
  fails.push('bottom last row should be spread_wide')
}
if (!profile.rowPreview?.top?.length || !profile.rowPreview?.bottom?.length) {
  fails.push('profile missing rowPreview top/bottom')
}

const steps = initialStatusSteps('zh-Hans', 'general')
if (!steps.some((s) => s.id === 'retrieve' && /跳过|skip/i.test(s.label))) {
  fails.push('status steps must mark retrieve as skippable')
}
if (!steps.some((s) => s.id === 'question' && /提问|Ask/i.test(s.label))) {
  fails.push('status steps must include grounded ask as step ③')
}

const inScope = assessQuestionScope('alert_name 有多少行？缺失多少？', [ds], 'zh-Hans')
if (!inScope.inScope) fails.push(`expected in-scope for column question: ${inScope.reason}`)

const outScope = assessQuestionScope('今天比特币价格多少？写一首诗', [ds], 'zh-Hans')
if (outScope.inScope) fails.push('expected out-of-scope refuse for unrelated question')

const followOk = assessQuestionScope('那误报呢？为什么？', [ds], 'zh-Hans', {
  conversationStarted: true,
})
if (!followOk.inScope) fails.push(`follow-up should stay in scope: ${followOk.reason}`)
const followOff = assessQuestionScope('写一首诗夸比特币', [ds], 'zh-Hans', {
  conversationStarted: true,
})
if (followOff.inScope) fails.push('off-topic follow-up must still be refused')
if (!page.includes('aoContinueAsk') || !page.includes('aoAskContinueSub')) {
  fails.push('page missing continue-ask UX after answers')
}
if (!page.includes('aoCompressTitle') || !page.includes('applyCompressOption')) {
  fails.push('page missing large-data compress options UI')
}
if (!page.includes('aoAuditTitle') || !page.includes('appendAudit') || !page.includes('auditLog')) {
  fails.push('page missing audit trail log UI')
}
if (
  !page.includes('aoApiInvite') ||
  !page.includes('aoApiFrequency') ||
  !page.includes('aoApiFieldFilter') ||
  !page.includes('aoApiSettingsTitle')
) {
  fails.push('page missing API frequency / field-filter settings UX')
}
if (!page.includes('ChartsGallery') || !page.includes('aoChartsProfile') || !page.includes('buildCharts')) {
  fails.push('page missing step charts / visualization gallery')
}
if (
  !page.includes('buildComprehensiveAoReport') ||
  !page.includes('aoDownloadPdf') ||
  !page.includes('generateFullReport')
) {
  fails.push('page missing comprehensive report / PDF export')
}
if (!page.includes('ao-suggest-catalog') || !page.includes('aoSuggestTemplateHint')) {
  fails.push('page missing question→template catalog UX')
}
const aoCss = readFileSync(new URL('../src/styles.css', import.meta.url), 'utf8')
if (
  !aoCss.includes('.alert-optimize-page .ao-export .copilot-actions') ||
  !aoCss.includes('font-size: 16px; /* avoid iOS zoom */') ||
  !aoCss.includes('.alert-optimize-page .ao-suggest-chips')
) {
  fails.push('styles missing AO mobile UI rules')
}
const viz = buildCharts([ds], 'zh-Hans')
if (viz.length < 2) fails.push(`expected profile charts, got ${viz.length}`)
const cmp = buildCompareRowsChart({
  id: 't',
  title: 'cmp',
  beforeLabel: 'a',
  afterLabel: 'b',
  before: 10,
  after: 3,
})
if (cmp.values.join(',') !== '10,3') fails.push('compare chart values wrong')
if (!apiSourceSettingsReady({ frequency: '', fieldFilterConfirmed: true })) {
  /* ok */
} else fails.push('empty frequency must not be ready')
if (!apiSourceSettingsReady({ frequency: '5m', fieldFilterConfirmed: true })) {
  fails.push('confirmed 5m settings should be ready')
}
if (aoApiFrequencyMs('5m') !== 5 * 60_000) fails.push('5m ms wrong')
if (aoApiFrequencyMs('manual') != null) fails.push('manual must have null interval')
if (parseAoApiFieldFilter('a, b  c')?.join(',') !== 'a,b,c') fails.push('field filter parse broken')
const filteredApi = applyAoApiFieldFilter(ds, 'alert_name,threshold')
if (filteredApi.columns.join(',') !== 'alert_name,threshold') {
  fails.push(`field filter kept ${filteredApi.columns.join(',')}`)
}
const queriedUrl = withAoApiQuery('https://example.com/pull', {
  symbol: 'XAUUSDT',
  dateFrom: '2026-03-01',
  dateTo: '2026-03-02',
})
if (!/symbol=XAUUSDT/.test(queriedUrl) || !/start=2026-03-01/.test(queriedUrl) || !/end=2026-03-02/.test(queriedUrl)) {
  fails.push(`query url ${queriedUrl}`)
}
const apiRows = parseCsvText(
  'symbol,ts,alert_name\nXAUUSDT,2026-03-01T01:00:00Z,a\nXAUUSDT,2026-03-02T01:00:00Z,b\nBTCUSDT,2026-03-01T01:00:00Z,c\n',
  'api.csv',
)
const queried = applyAoApiQueryFilter(apiRows, {
  symbol: 'XAUUSDT',
  dateFrom: '2026-03-01',
  dateTo: '2026-03-01',
})
if (queried.rowCount !== 1 || queried.rows[0]?.alert_name !== 'a') {
  fails.push(`query filter kept ${queried.rowCount}`)
}

let audit = pushAoAudit([], 'human', 'ingest_csv', 'demo.csv 5×3')
audit = pushAoAudit(audit, 'step', 'step_retrieve', 'done · skipped')
audit = pushAoAudit(audit, 'human', 'ask_question', '表头有哪些？')
const auditText = formatAoAuditLog(audit, 'zh-Hans')
if (!/人工|ingest_csv/.test(auditText) || !/步骤|step_retrieve/.test(auditText)) {
  fails.push('formatAoAuditLog missing human/step lines')
}
const withAudit = appendAuditToReport('# report', audit, 'zh-Hans')
if (!/操作留痕日志/.test(withAudit) || !/ingest_csv/.test(withAudit)) {
  fails.push('appendAuditToReport missing audit section')
}

const tplThreshold = resolveAoReportTemplate({
  mode: 'alert_optimize',
  datasets: [ds],
  directions: ['threshold'],
  lang: 'zh-Hans',
})
if (tplThreshold !== 'threshold_optimize') {
  fails.push(`expected threshold_optimize template, got ${tplThreshold}`)
}
const tplFp = resolveAoReportTemplate({
  mode: 'alert_optimize',
  datasets: [ds],
  directions: ['false_positive'],
  lang: 'zh-Hans',
})
if (tplFp !== 'false_positive') fails.push(`expected false_positive template, got ${tplFp}`)
const tplGeneral = resolveAoReportTemplate({
  mode: 'general',
  datasets: [ds],
  lang: 'en',
})
if (tplGeneral !== 'alert_log_review' && tplGeneral !== 'label_audit' && tplGeneral !== 'general') {
  fails.push(`unexpected general template ${tplGeneral}`)
}
const bundle = buildComprehensiveAoReport({
  mode: 'alert_optimize',
  lang: 'zh-Hans',
  datasets: filtered,
  directions: ['threshold', 'false_positive'],
  alertName: 'depth_gap',
  questionId: 'threshold_real_risk',
  followUps: [
    { role: 'user', content: '表头有哪些？误报率大概多少？', at: 1 },
    { role: 'assistant', content: 'alert_name, trigger_value…', at: 2 },
  ],
  audit,
  retrieveDetail: '已应用 1 个条件',
})
if (bundle.templateId !== 'threshold_optimize') {
  fails.push(`questionId should force threshold_optimize, got ${bundle.templateId}`)
}
if (!bundle.customized) fails.push('follow-ups should mark report customized')
if (!bundle.followUpThemes.includes('false_positive') && !bundle.followUpThemes.includes('data_profile')) {
  fails.push(`expected follow-up themes, got ${bundle.followUpThemes.join(',')}`)
}
if (!/阈值有没有抓住真实风险/.test(bundle.markdown)) {
  fails.push('threshold report missing its answer section')
}
const defectHeads = bundle.markdown.match(/^## 数据缺陷与优化$/gm) || []
if (defectHeads.length !== 1) {
  fails.push(`defects section should appear once, got ${defectHeads.length}`)
}
if (/^## [一二三]、|^## 数据问题$/m.test(bundle.markdown)) {
  fails.push('report still uses the shared skeleton or a separate data-issues section')
}
if (!/附件 · 上传数据/.test(bundle.markdown) || !/附件 · 分布分析/.test(bundle.markdown) || !/附件 · 操作日志留痕/.test(bundle.markdown)) {
  fails.push('appendix should hold uploaded data, distributions, and the audit trail')
}
if (!/```ao-chart/.test(bundle.markdown)) fails.push('main report should include a chart')
const beforeAppendix = bundle.markdown.split('## 附件')[0] || ''
if (!/## 推荐操作/.test(beforeAppendix) || !/- \[ \] /.test(beforeAppendix)) {
  fails.push('main report should close with checkable recommended actions')
}
const appendix = bundle.markdown.split('## 附件').slice(1).join('\n')
if (!/对话记录/.test(appendix) || !/表头有哪些/.test(appendix)) {
  fails.push('dialogue should be recorded in the appendix')
}
if (/这一节接着回答/.test(beforeAppendix)) {
  fails.push('dialogue should not be a main-body section')
}
if (!bundle.plainText.includes('表头有哪些')) {
  fails.push('plainText missing Q&A')
}
if (AO_QUESTION_TEMPLATE.quote_depth_anomaly !== 'quote_depth') {
  fails.push('AO_QUESTION_TEMPLATE mapping broken')
}
if (deriveFollowUpThemes([{ role: 'user', content: '深度尖刺有哪些？', at: 1 }])[0] !== 'quote_depth') {
  fails.push('deriveFollowUpThemes missed quote_depth')
}
const byQ = resolveAoReportTemplate({
  mode: 'alert_optimize',
  datasets: [ds],
  directions: ['coverage'],
  lang: 'zh-Hans',
  questionId: 'mm_quality',
})
if (byQ !== 'mm_quality') fails.push(`questionId should override directions, got ${byQ}`)
const html = aoReportMarkdownToHtml(bundle.markdown, bundle.templateLabel)
if (!/<h1>/.test(html) || !/charset=["']?utf-8/.test(html)) {
  fails.push('PDF HTML missing h1/charset')
}

const langs = Object.keys(LANG_LABEL) as AppLang[]
if (langs.join(',') !== 'en,zh-Hant,zh-Hans') {
  fails.push(`LANG_LABEL keys ${langs.join(',')}`)
}
const enAo = Object.keys(messages.en).filter((k) => k.startsWith('ao'))
for (const L of langs) {
  const miss = enAo.filter((k) => !(k in messages[L]))
  if (miss.length) fails.push(`${L} missing AO keys: ${miss.slice(0, 6).join(',')}`)
}
if (!/數據分析/.test(messages['zh-Hant'].aoTitle || '')) {
  fails.push(`zh-Hant aoTitle not Traditional: ${messages['zh-Hant'].aoTitle}`)
}
if (!/数据分析/.test(messages['zh-Hans'].aoTitle || '') || /據/.test(messages['zh-Hans'].aoTitle || '')) {
  fails.push(`zh-Hans aoTitle not Simplified: ${messages['zh-Hans'].aoTitle}`)
}
if (messages['zh-Hans'].navAlertOptimize !== '通用数据分析') {
  fails.push(`nav Hans ${messages['zh-Hans'].navAlertOptimize}`)
}
if (/画像/.test(messages['zh-Hant'].aoProfileTitle || '')) {
  fails.push(`zh-Hant aoProfileTitle still simplified 画像`)
}
if (aoCopy('zh-Hant', 'X', '底层数据') !== '底層數據') {
  fails.push(`aoCopy Hant failed: ${aoCopy('zh-Hant', 'X', '底层数据')}`)
}
if (aoCopy('zh-Hans', 'X', '底层数据') !== '底层数据') {
  fails.push(`aoCopy Hans regress: ${aoCopy('zh-Hans', 'X', '底层数据')}`)
}
if (directionLabel('threshold', 'zh-Hant') !== '優化閾值') {
  fails.push(`directionLabel Hant=${directionLabel('threshold', 'zh-Hant')}`)
}
if (directionLabel('threshold', 'en') !== 'Optimize thresholds') {
  fails.push(`directionLabel EN broken`)
}
const hantReport = analyzeAlertOptimize({
  datasets: [ds],
  alertName: '',
  directions: ['threshold'],
  notes: '',
  lang: 'zh-Hant',
})
if (!/優化|閾值|報告|數據/.test(hantReport.answer + hantReport.reportMarkdown)) {
  fails.push('zh-Hant analyzeAlertOptimize missing Traditional glyphs')
}
if (/优化阈值/.test(hantReport.answer)) {
  fails.push('zh-Hant analyze still has simplified 优化阈值')
}
const hantChips = buildSuggestedQuestions([ds], 'zh-Hant')
if (!hantChips.length || !/優化|閾值|異常|質量|表頭/.test(hantChips.map((c) => c.label).join(''))) {
  fails.push(`zh-Hant suggested chips not Traditional: ${hantChips.map((c) => c.label).join('|')}`)
}

const fatRows = Array.from({ length: 4500 }, (_, i) =>
  `depth_gap,${10 + (i % 9)},8,有效,2026-03-01T${String(i % 24).padStart(2, '0')}:00:00Z`,
)
const fatCsv = ['alert_name,trigger_value,threshold,valid,ts', ...fatRows].join('\n')
const fatDs = parseCsvText(fatCsv, 'fat.csv')
if (!needsLargeDataOptimize([fatDs])) fails.push('4500-row table should need large-data optimize')
const opts = buildLargeDataCompressOptions([fatDs], 'zh-Hans')
if (opts.length < 4) fails.push(`expected compress options, got ${opts.length}`)
if (!opts.some((o) => o.id === 'sample_3k') || !opts.some((o) => o.id === 'continue_full')) {
  fails.push('compress options missing sample_3k or continue_full')
}
if (!opts.some((o) => o.id === 'recent_time')) fails.push('fat table with ts should offer recent_time')
const shrunk = compressDatasetsForContinue([fatDs], 'sample_3k', 'zh-Hans')
if (shrunk.datasets[0]!.rowCount > 3000) {
  fails.push(`sample_3k left ${shrunk.datasets[0]!.rowCount} rows`)
}
if (needsLargeDataOptimize(shrunk.datasets)) {
  fails.push('after sample_3k should not still need large-data optimize')
}
const recent = compressDatasetsForContinue([fatDs], 'recent_time', 'zh-Hans')
if (recent.datasets[0]!.rowCount > 3000) {
  fails.push(`recent_time left ${recent.datasets[0]!.rowCount} rows`)
}

const refused = answerUploadedDataQuestion({
  question: '请预测下周黄金涨跌',
  datasets: [ds],
  lang: 'zh-Hans',
})
if (!refused.outOfScope || !/超出|不会编造|不编造|範圍|范围/.test(refused.answer)) {
  fails.push('out-of-scope answer must refuse and not invent')
}

const okAsk = answerUploadedDataQuestion({
  question: '这张表的表头有哪些？行数多少？',
  datasets: [ds],
  lang: 'zh-Hans',
})
if (!okAsk.ok || okAsk.outOfScope) fails.push('meta question should be in scope')
if (!/alert_name|trigger_value|5/.test(okAsk.answer)) {
  fails.push('grounded answer missing table facts')
}
if (/比特币|下周黄金/.test(okAsk.answer)) fails.push('grounded answer invented unrelated content')

console.log({
  purpose: purpose.kind,
  rows: profile.rowCount,
  missing: profile.missing.map((m) => `${m.column}:${m.pct}%`),
  conds: conds.length,
  filtered: filtered[0]!.rowCount,
  warnAt: formatAoBytes(AO_SIZE_WARN_BYTES),
  inScope: inScope.inScope,
  outScope: outScope.inScope,
})
console.log(fails.length ? `FAIL\n${fails.join('\n')}` : 'AO_FREE_INGEST_RETRIEVE_OK')
process.exit(fails.length ? 1 : 0)
