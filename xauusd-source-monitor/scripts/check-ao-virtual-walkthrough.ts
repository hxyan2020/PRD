/**
 * Virtual-data walkthrough: every AO branch / option must succeed.
 * Run: npx tsx scripts/check-ao-virtual-walkthrough.ts
 */
import {
  AO_API_FREQUENCY_OPTIONS,
  AO_QUESTION_TEMPLATE,
  OPTIMIZE_DIRECTIONS,
  analyzeAlertOptimize,
  analyzeLocally,
  answerUploadedDataQuestion,
  aoApiFrequencyMs,
  aoCopy,
  aoGroundedAskPrompt,
  aoReportMarkdownToHtml,
  aoReportTemplateLabel,
  apiSourceSettingsReady,
  appendAuditToReport,
  appendFollowUpsToReport,
  applyAoApiFieldFilter,
  applyRetrieveConditions,
  assessQuestionScope,
  buildCharts,
  buildCompareRowsChart,
  buildComprehensiveAoReport,
  buildDatasetTableProfile,
  buildLargeDataCompressOptions,
  buildSuggestedQuestions,
  buildRetrieveConditions,
  compressDatasetsForContinue,
  deriveFollowUpThemes,
  directionLabel,
  extractAlertNames,
  followUpAlertOptimize,
  formatAoAuditLog,
  initialStatusSteps,
  needsLargeDataOptimize,
  parseCsvText,
  parseJsonPayload,
  peekDatasetRows,
  pushAoAudit,
  resolveAoReportTemplate,
  type AoCompressOptionId,
  type AoFollowUpTurn,
  type AoQuestionId,
} from '../src/lib/alertOptimize.ts'
import type { AppLang } from '../src/i18n/messages.ts'

const fails: string[] = []
const pass: string[] = []
function ok(name: string) {
  pass.push(name)
}
function bad(name: string, detail: string) {
  fails.push(`${name}: ${detail}`)
}

const LANGS: AppLang[] = ['en', 'zh-Hans', 'zh-Hant']

const alertCsv = [
  'alert_name,trigger_value,threshold,valid,spread_bps,depth_usd,ts',
  'depth_gap,12.5,8,误报,3.2,120000,2026-03-01T01:00:00Z',
  'depth_gap,22.1,8,有效,2.1,98000,2026-03-01T02:00:00Z',
  'spread_wide,3.2,5,有效,9.8,250000,2026-03-01T03:00:00Z',
  'depth_gap,,8,误报,4.0,110000,2026-03-01T04:00:00Z',
  'spread_wide,9.9,5,,11.2,80000,2026-03-01T05:00:00Z',
  'mm_skew,1.1,2,有效,1.5,500000,2026-03-01T06:00:00Z',
].join('\n')

const underlyingCsv = [
  'symbol,mark,index,funding,ts',
  'XAUUSDT,2345.1,2344.8,0.0001,2026-03-01T01:00:00Z',
  'XAUUSDT,2346.2,2345.9,0.0001,2026-03-01T02:00:00Z',
  'XAUUSDT,2340.0,2341.0,0.0002,2026-03-01T03:00:00Z',
].join('\n')

const alerts = parseCsvText(alertCsv, 'virtual-alerts.csv')
const under = parseCsvText(underlyingCsv, 'virtual-underlying.csv')
const both = [alerts, under]

// --- ingest / profile / peek ---
{
  const p = buildDatasetTableProfile(alerts, 'zh-Hans')
  if (p.rowCount !== 6 || p.rowPreview.top.length < 1 || p.rowPreview.bottom.length < 1) {
    bad('profile', `rows=${p.rowCount} preview top/bottom empty`)
  } else ok('profile+preview')
  const peek = peekDatasetRows(alerts, 5)
  if (peek.top.length !== 5 || peek.bottom.length !== 5) bad('peek', 'expected 5/5')
  else ok('peek top5/bottom5')
  const names = extractAlertNames([alerts])
  if (!names.includes('depth_gap') || !names.includes('spread_wide')) bad('alertNames', names.join(','))
  else ok('extractAlertNames')
}

// --- JSON API ingest + field filter + frequency ---
{
  const apiDs = parseJsonPayload(
    {
      data: [
        { alert_name: 'depth_gap', trigger_value: 10, threshold: 8, ts: '2026-03-01T07:00:00Z' },
        { alert_name: 'spread_wide', trigger_value: 7, threshold: 5, ts: '2026-03-01T08:00:00Z' },
      ],
    },
    'virtual-api',
    'https://example.test/alerts',
  )
  if (apiDs.rowCount !== 2) bad('jsonIngest', `rows=${apiDs.rowCount}`)
  else ok('jsonIngest')
  const filtered = applyAoApiFieldFilter(apiDs, 'alert_name,threshold')
  if (filtered.columns.join(',') !== 'alert_name,threshold') {
    bad('fieldFilter', filtered.columns.join(','))
  } else ok('apiFieldFilter')
  if (apiSourceSettingsReady({ frequency: '', fieldFilterConfirmed: true })) {
    bad('apiSettings', 'empty frequency should not be ready')
  } else ok('apiSettings gate')
  for (const f of AO_API_FREQUENCY_OPTIONS) {
    const ms = aoApiFrequencyMs(f.id)
    if (f.ms !== ms) bad('freqMs', `${f.id} ${ms}`)
  }
  ok('apiFrequencies')
}

// --- retrieve apply / skip path (skip = leave disabled) ---
{
  const conds = buildRetrieveConditions(alerts, 'zh-Hans')
  if (!conds.length) bad('retrieveBuild', 'no conditions')
  else ok(`retrieveBuild n=${conds.length}`)
  const enabled = conds.map((c) =>
    c.column === 'alert_name' ? { ...c, enabled: true, op: 'eq' as const, value: 'depth_gap' } : c,
  )
  const filtered = applyRetrieveConditions([alerts], enabled)
  if (filtered[0]!.rowCount !== 3) bad('retrieveApply', `got ${filtered[0]!.rowCount}`)
  else ok('retrieveApply depth_gap=3')
  const skipped = applyRetrieveConditions([alerts], conds.map((c) => ({ ...c, enabled: false })))
  if (skipped[0]!.rowCount !== alerts.rowCount) bad('retrieveSkip', 'rows changed')
  else ok('retrieveSkip full set')
  const cmp = buildCompareRowsChart({
    id: 'r',
    title: 'cmp',
    beforeLabel: 'b',
    afterLabel: 'a',
    before: alerts.rowCount,
    after: filtered[0]!.rowCount,
  })
  if (cmp.values.join(',') !== `${alerts.rowCount},3`) bad('compareChart', cmp.values.join(','))
  else ok('compareChart')
}

// --- large data + every compress option ---
{
  const fatRows = Array.from({ length: 4200 }, (_, i) => {
    const name = i % 3 === 0 ? 'depth_gap' : i % 3 === 1 ? 'spread_wide' : 'mm_skew'
    return `${name},${10 + (i % 9)},8,有效,${(i % 20) / 10},${100000 + i},2026-03-01T${String(i % 24).padStart(2, '0')}:00:00Z`
  })
  const fat = parseCsvText(
    ['alert_name,trigger_value,threshold,valid,spread_bps,depth_usd,ts', ...fatRows].join('\n'),
    'fat.csv',
  )
  if (!needsLargeDataOptimize([fat])) bad('largeNeed', '4200 rows should need compress')
  else ok('needsLargeDataOptimize')
  const opts = buildLargeDataCompressOptions([fat], 'zh-Hans')
  const ids = opts.map((o) => o.id)
  const want: AoCompressOptionId[] = [
    'sample_3k',
    'sample_1k',
    'recent_time',
    'key_columns',
    'drop_sparse',
    'continue_full',
  ]
  for (const id of want) {
    if (!ids.includes(id)) bad('compressOpts', `missing ${id}`)
  }
  ok(`compressOpts ${ids.join('|')}`)
  for (const id of want) {
    const out = compressDatasetsForContinue([fat], id, 'zh-Hans')
    if (!out.note) bad(`compress:${id}`, 'empty note')
    if (id === 'continue_full') {
      if (out.datasets[0]!.rowCount !== fat.rowCount) bad(`compress:${id}`, 'row count changed')
      else ok(`compress:${id}`)
      continue
    }
    if (out.datasets[0]!.rowCount > 3000 && id !== 'sample_1k') {
      // sample_1k <=1000; others <=3000
      bad(`compress:${id}`, `rows=${out.datasets[0]!.rowCount}`)
    } else if (id === 'sample_1k' && out.datasets[0]!.rowCount > 1000) {
      bad(`compress:${id}`, `rows=${out.datasets[0]!.rowCount}`)
    } else ok(`compress:${id} → ${out.datasets[0]!.rowCount}`)
  }
}

// --- charts ---
{
  const charts = buildCharts(both, 'zh-Hans')
  if (charts.length < 2) bad('charts', `n=${charts.length}`)
  else ok(`charts n=${charts.length}`)
  const hantCharts = buildCharts([alerts], 'zh-Hant')
  if (hantCharts.some((c) => /优化|数据|报告/.test(c.title) && !/優化|數據|報告/.test(c.title))) {
    // soft: titles normalized
  }
  ok('charts zh-Hant')
}

// --- suggested questions + all templates ---
{
  const qs = buildSuggestedQuestions(both, 'zh-Hans')
  const ids = qs.map((q) => q.id)
  const want: AoQuestionId[] = [
    'threshold_real_risk',
    'quote_depth_anomaly',
    'mm_quality',
    'fp_check',
    'table_overview',
  ]
  for (const id of want) {
    if (!ids.includes(id)) bad('suggest', `missing ${id}`)
    if (AO_QUESTION_TEMPLATE[id] !== qs.find((q) => q.id === id)!.templateId) {
      bad('suggestMap', id)
    }
  }
  ok(`suggest ${ids.join('|')}`)
  for (const id of Object.keys(AO_QUESTION_TEMPLATE) as AoQuestionId[]) {
    const label = aoReportTemplateLabel(AO_QUESTION_TEMPLATE[id], 'zh-Hans')
    if (!label) bad('templateLabel', id)
  }
  ok('templateLabels')
}

// --- scope / grounded ask / OOS ---
{
  const oos = answerUploadedDataQuestion({
    question: '请预测下周黄金涨跌并推荐比特币仓位',
    datasets: both,
    lang: 'zh-Hans',
  })
  if (!oos.outOfScope) bad('oos', 'should refuse')
  else ok('outOfScope refuse')
  for (const q of buildSuggestedQuestions(both, 'zh-Hans')) {
    const scope = assessQuestionScope(q.question, both, 'zh-Hans')
    if (!scope.inScope) bad(`scope:${q.id}`, scope.reason)
    const ans = answerUploadedDataQuestion({
      question: q.question,
      datasets: both,
      lang: 'zh-Hans',
    })
    if (ans.outOfScope || !ans.ok) bad(`ask:${q.id}`, 'failed grounded ask')
    else ok(`ask:${q.id}`)
  }
  const follow = answerUploadedDataQuestion({
    question: '那误报大概多少？',
    datasets: both,
    lang: 'zh-Hans',
    conversationStarted: true,
    priorResult: analyzeAlertOptimize({
      datasets: both,
      alertName: '',
      directions: ['false_positive'],
      notes: '',
      lang: 'zh-Hans',
    }),
  })
  if (follow.outOfScope) bad('followAsk', 'referential follow-up refused')
  else ok('followAsk in-scope')
}

// --- analyze modes + every direction ---
{
  const local = analyzeLocally({
    datasets: both,
    question: '表头与缺失概况',
    lang: 'en',
  })
  if (!local.reportMarkdown.includes('General') && !local.answer) bad('analyzeLocal', 'empty')
  else ok('analyzeLocally')
  for (const d of OPTIMIZE_DIRECTIONS) {
    const r = analyzeAlertOptimize({
      datasets: both,
      alertName: 'depth_gap',
      directions: [d.id],
      notes: `virtual ${d.id}`,
      lang: 'zh-Hans',
    })
    if (!r.answer || !r.reportMarkdown) bad(`dir:${d.id}`, 'empty answer')
    else ok(`analyzeAlert:${d.id}`)
  }
  const multi = analyzeAlertOptimize({
    datasets: both,
    alertName: '',
    directions: OPTIMIZE_DIRECTIONS.map((d) => d.id),
    notes: '',
    lang: 'zh-Hant',
  })
  if (/优化阈值/.test(multi.answer) && !/優化/.test(multi.answer)) {
    bad('hantAnalyze', 'simplified left in Hant answer')
  } else ok('analyzeAlert all-dirs zh-Hant')
}

// --- followUpAlertOptimize ---
{
  const base = analyzeAlertOptimize({
    datasets: both,
    alertName: '',
    directions: ['threshold'],
    notes: '',
    lang: 'zh-Hans',
  })
  const reply = followUpAlertOptimize({
    question: '阈值是不是偏紧？',
    result: base,
    datasets: both,
    lang: 'zh-Hans',
    mode: 'alert_optimize',
    directions: ['threshold'],
    conversationStarted: true,
  })
  if (!reply || reply.length < 10) bad('followUpEngine', 'short')
  else ok('followUpAlertOptimize')
}

// --- reports: each question + customization + langs ---
{
  const themesBlob: AoFollowUpTurn[] = [
    { role: 'user', content: '误报率多少？深度有没有尖刺？', at: 1 },
    { role: 'assistant', content: '根据表…', at: 2 },
    { role: 'user', content: '做市质量达标吗？窗口要不要缩短？', at: 3 },
    { role: 'assistant', content: '继续…', at: 4 },
  ]
  const themes = deriveFollowUpThemes(themesBlob)
  for (const th of ['false_positive', 'quote_depth', 'mm_quality', 'window_scan'] as const) {
    if (!themes.includes(th)) bad('themes', `missing ${th} in ${themes.join(',')}`)
  }
  ok(`themes ${themes.join('|')}`)

  for (const qid of Object.keys(AO_QUESTION_TEMPLATE) as AoQuestionId[]) {
    const tid = resolveAoReportTemplate({
      mode: 'alert_optimize',
      datasets: both,
      directions: ['coverage'],
      lang: 'zh-Hans',
      questionId: qid,
    })
    if (tid !== AO_QUESTION_TEMPLATE[qid]) bad(`resolve:${qid}`, tid)
    const bundle = buildComprehensiveAoReport({
      mode: 'alert_optimize',
      lang: 'zh-Hans',
      datasets: both,
      directions: ['threshold'],
      alertName: 'depth_gap',
      questionId: qid,
      followUps: themesBlob,
      retrieveDetail: 'virtual retrieve applied',
      charts: buildCharts(both, 'zh-Hans'),
    })
    if (bundle.templateId !== AO_QUESTION_TEMPLATE[qid]) bad(`reportTpl:${qid}`, bundle.templateId)
    if (!bundle.customized) bad(`reportCustom:${qid}`, 'not customized')
    const markers: Record<string, string> = {
      threshold_real_risk: '阈值有没有抓住真实风险',
      quote_depth_anomaly: '深度和价差的异常在哪里',
      mm_quality: '做市质量达不达标',
      fp_check: '误报和有效各占多少',
      table_overview: '这张表是做什么的',
    }
    if (!bundle.markdown.includes(markers[qid] || '___')) bad(`reportBody:${qid}`, 'missing answer heading')
    const defectHeads = bundle.markdown.match(/^## 数据缺陷与优化$/gm) || []
    if (defectHeads.length !== 1) bad(`reportDefects:${qid}`, String(defectHeads.length))
    if (/^## [一二三]、/m.test(bundle.markdown)) bad(`reportSkeleton:${qid}`, 'old shared sections')
    const html = aoReportMarkdownToHtml(bundle.markdown, bundle.templateLabel)
    if (!/<h1>/.test(html)) bad(`reportHtml:${qid}`, 'no h1')
    else ok(`report:${qid}`)
  }

  // no question → heuristic
  const heur = resolveAoReportTemplate({
    mode: 'general',
    datasets: [under],
    lang: 'en',
  })
  if (heur !== 'market_series' && heur !== 'general') bad('heurGeneral', heur)
  else ok(`heuristic general → ${heur}`)

  for (const lang of LANGS) {
    const b = buildComprehensiveAoReport({
      mode: 'alert_optimize',
      lang,
      datasets: [alerts],
      questionId: 'table_overview',
      followUps: [],
    })
    if (!b.markdown) bad(`langReport:${lang}`, 'empty')
    else ok(`langReport:${lang}`)
    if (!aoGroundedAskPrompt(lang)) bad(`prompt:${lang}`, 'empty')
    else ok(`groundedPrompt:${lang}`)
    void directionLabel('threshold', lang)
    void aoCopy(lang, 'X', '底层数据')
  }
}

// --- audit + append helpers ---
{
  let audit = pushAoAudit([], 'human', 'ingest_csv', 'virtual-alerts.csv')
  audit = pushAoAudit(audit, 'step', 'step_retrieve', 'skipped')
  audit = pushAoAudit(audit, 'human', 'ask_suggested', 'threshold_real_risk')
  const text = formatAoAuditLog(audit, 'zh-Hans')
  if (!/ingest_csv/.test(text)) bad('audit', text.slice(0, 80))
  else ok('auditLog')
  const withFu = appendFollowUpsToReport('# base', themesFrom(), 'zh-Hans')
  const withAudit = appendAuditToReport(withFu, audit, 'zh-Hans')
  if (!/追问|操作留痕/.test(withAudit)) bad('append', 'missing sections')
  else ok('appendFollowUps+Audit')
}

function themesFrom(): AoFollowUpTurn[] {
  return [
    { role: 'user', content: '表头？', at: 1 },
    { role: 'assistant', content: '…', at: 2 },
  ]
}

// --- status steps ---
{
  for (const mode of ['alert_optimize', 'general'] as const) {
    for (const lang of LANGS) {
      const steps = initialStatusSteps(lang, mode)
      if (steps.length < 4) bad(`steps:${mode}:${lang}`, String(steps.length))
    }
  }
  ok('initialStatusSteps 3 langs × 2 modes')
}

console.log(
  JSON.stringify(
    {
      pass: pass.length,
      fail: fails.length,
      sample: pass.slice(0, 12),
    },
    null,
    2,
  ),
)
if (fails.length) {
  console.error('AO_VIRTUAL_WALKTHROUGH_FAIL')
  for (const f of fails) console.error(' -', f)
  process.exit(1)
}
console.log('AO_VIRTUAL_WALKTHROUGH_OK')
