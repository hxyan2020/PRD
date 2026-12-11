/**
 * Past-24h price-alarm digest for Yan DM (18:00 SGT) — Summary Report.
 * Dimensions: symbol / region / LP / server / asset type / brand / alarm type,
 * HITL feedback rates, clustered symbol+type counts, peak-hour chart.
 *
 * Brand/region enrichment for ServerUno lives in the API / desk ingest path
 * (Node ESM cannot import quoteServers.json without import attributes).
 */
export type Lang = 'en' | 'zh-Hans' | 'zh-Hant'

export type PaHistoryFeedback = 'correct' | 'suspect' | 'wrong'

export type PaHistoryAlarmEvent = {
  kind: 'alarm'
  at: number
  id?: string
  symbol: string
  key?: string
  alarmType: string
  region?: string
  lp?: string
  server?: string
  serverUno?: number
  brand?: string
  assetType?: string
  assetClass?: string
  spreadPct?: number | null
  thresholdPct?: number | null
}

export type PaHistoryFeedbackEvent = {
  kind: 'feedback'
  at: number
  id?: string
  symbol: string
  key?: string
  alarmType?: string
  feedback: PaHistoryFeedback
  /** Free-text reason from Monitor 备注 */
  note?: string
  region?: string
  lp?: string
  server?: string
  brand?: string
  assetType?: string
}

export type PaHistoryEvent = PaHistoryAlarmEvent | PaHistoryFeedbackEvent

const DESK_URL = 'https://quote-ai-troubleshooting-bot.vercel.app/#/price-alarm/logs'
const WINDOW_MS = 24 * 3600_000
const TOP_N = 8
const CLUSTER_N = 15

export type DimCount = { key: string; count: number }

export type PaClusterRow = {
  symbol: string
  alarmType: string
  count: number
  region?: string
  brand?: string
  lp?: string
}

export type PaDailySummary = {
  sinceMs: number
  untilMs: number
  label: string
  dayKey: string
  totalAlarms: number
  byAlarmType: DimCount[]
  bySymbol: DimCount[]
  byRegion: DimCount[]
  byLp: DimCount[]
  byServer: DimCount[]
  byAssetType: DimCount[]
  byBrand: DimCount[]
  byHour: { hour: number; count: number }[]
  clusters: PaClusterRow[]
  feedback: {
    total: number
    correct: number
    suspect: number
    wrong: number
    correctPct: number
    suspectPct: number
    wrongPct: number
  }
  empty: boolean
}

const ALARM_TYPE_ZH: Record<string, string> = {
  no_price: '我方无报价',
  stale_price: '我方价格未更新',
  stale_market: '市场价格未更新',
  no_market: '市场无报价',
  spread: '价差超阈',
  internal: '内部买卖价差',
  other: '其他',
}

function sgtParts(ms: number): { date: string; hour: number; hm: string } {
  const d = new Date(ms)
  const date = new Intl.DateTimeFormat('en-CA', {
    timeZone: 'Asia/Singapore',
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
  }).format(d)
  const hour = Number(
    new Intl.DateTimeFormat('en-GB', {
      timeZone: 'Asia/Singapore',
      hour: '2-digit',
      hour12: false,
    }).format(d),
  )
  const hm = new Intl.DateTimeFormat('en-GB', {
    timeZone: 'Asia/Singapore',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  }).format(d)
  return { date, hour: Number.isFinite(hour) ? hour : 0, hm }
}

function shanghaiDayKey(ms: number): string {
  return sgtParts(ms).date
}

function tally(map: Map<string, number>, key: string, n = 1) {
  const k = (key || '').trim() || '—'
  map.set(k, (map.get(k) || 0) + n)
}

function topEntries(map: Map<string, number>, n = TOP_N): DimCount[] {
  return [...map.entries()]
    .map(([key, count]) => ({ key, count }))
    .sort((a, b) => b.count - a.count || a.key.localeCompare(b.key))
    .slice(0, n)
}

function pct(part: number, total: number): number {
  if (!total) return 0
  return Math.round((part / total) * 1000) / 10
}

/** Asset-class labels wrongly stored as "region" in older history rows. */
const ASSETISH_REGION = new Set([
  'crypto',
  'fx',
  'forex',
  'commodity',
  'other',
  'us',
  'equity',
  'index',
  'metal',
  'stock',
  '—',
  '-',
])

function displayRegion(region?: string): string {
  const raw = (region || '').trim()
  if (!raw || ASSETISH_REGION.has(raw.toLowerCase())) return ''
  return raw
}

export function buildPriceAlarmDailySummary(
  events: PaHistoryEvent[],
  now = Date.now(),
): PaDailySummary {
  const untilMs = now
  const sinceMs = now - WINDOW_MS
  const windowEvents = (events || []).filter(
    (e) => typeof e.at === 'number' && e.at >= sinceMs && e.at <= untilMs,
  )
  const alarms = windowEvents.filter((e): e is PaHistoryAlarmEvent => e.kind === 'alarm')
  const feedbacks = windowEvents.filter(
    (e): e is PaHistoryFeedbackEvent => e.kind === 'feedback',
  )

  const byAlarmType = new Map<string, number>()
  const bySymbol = new Map<string, number>()
  const byRegion = new Map<string, number>()
  const byLp = new Map<string, number>()
  const byServer = new Map<string, number>()
  const byAssetType = new Map<string, number>()
  const byBrand = new Map<string, number>()
  const byHour = Array.from({ length: 24 }, (_, hour) => ({ hour, count: 0 }))
  const clusterMap = new Map<string, PaClusterRow>()

  for (const a of alarms) {
    const region = displayRegion(a.region)
    const brand = (a.brand || '').trim()
    tally(byAlarmType, a.alarmType)
    tally(bySymbol, a.symbol)
    tally(byRegion, region)
    tally(byLp, a.lp || '')
    tally(byServer, a.server || (a.serverUno != null ? String(a.serverUno) : ''))
    tally(byAssetType, a.assetType || a.assetClass || '')
    tally(byBrand, brand)
    const { hour } = sgtParts(a.at)
    byHour[hour].count += 1

    const ck = `${a.symbol}||${a.alarmType}`
    const prev = clusterMap.get(ck)
    if (prev) {
      prev.count += 1
    } else {
      clusterMap.set(ck, {
        symbol: a.symbol,
        alarmType: a.alarmType,
        count: 1,
        region: region || undefined,
        brand: brand || undefined,
        lp: a.lp,
      })
    }
  }

  const fbCounts: Record<PaHistoryFeedback, number> = {
    correct: 0,
    suspect: 0,
    wrong: 0,
  }
  for (const f of feedbacks) {
    if (f.feedback in fbCounts) fbCounts[f.feedback] += 1
  }
  const fbTotal = fbCounts.correct + fbCounts.suspect + fbCounts.wrong

  const sinceLabel = `${sgtParts(sinceMs).date} ${sgtParts(sinceMs).hm}`
  const untilLabel = `${sgtParts(untilMs).date} ${sgtParts(untilMs).hm}`

  return {
    sinceMs,
    untilMs,
    label: `${sinceLabel} → ${untilLabel} SGT`,
    dayKey: shanghaiDayKey(untilMs),
    totalAlarms: alarms.length,
    byAlarmType: topEntries(byAlarmType, 12),
    bySymbol: topEntries(bySymbol),
    byRegion: topEntries(byRegion),
    byLp: topEntries(byLp),
    byServer: topEntries(byServer),
    byAssetType: topEntries(byAssetType),
    byBrand: topEntries(byBrand),
    byHour,
    clusters: [...clusterMap.values()]
      .sort((a, b) => b.count - a.count || a.symbol.localeCompare(b.symbol))
      .slice(0, CLUSTER_N),
    feedback: {
      total: fbTotal,
      correct: fbCounts.correct,
      suspect: fbCounts.suspect,
      wrong: fbCounts.wrong,
      correctPct: pct(fbCounts.correct, fbTotal),
      suspectPct: pct(fbCounts.suspect, fbTotal),
      wrongPct: pct(fbCounts.wrong, fbTotal),
    },
    empty: alarms.length === 0 && fbTotal === 0,
  }
}

function dimLines(
  emoji: string,
  title: string,
  rows: DimCount[],
  labelFn?: (k: string) => string,
): string {
  const head = `${emoji} **${title}**`
  if (!rows.length) return `${head}\n_无_`
  const body = rows
    .map((r, i) => `${i + 1}. ${labelFn ? labelFn(r.key) : r.key} · **${r.count}**`)
    .join('\n')
  return `${head}\n${body}`
}

function alarmTypeLabel(k: string): string {
  return ALARM_TYPE_ZH[k] || k
}

function alarmTypeEmoji(k: string): string {
  switch (k) {
    case 'no_price':
      return '🚫'
    case 'stale_price':
      return '⏳'
    case 'stale_market':
      return '🕰️'
    case 'no_market':
      return '📭'
    case 'spread':
      return '📈'
    case 'internal':
      return '↔️'
    default:
      return '⚠️'
  }
}

function medal(i: number): string {
  if (i === 0) return '🥇'
  if (i === 1) return '🥈'
  if (i === 2) return '🥉'
  return `${i + 1}.`
}

export function formatPriceAlarmDailyMarkdown(summary: PaDailySummary, _lang: Lang = 'zh-Hans'): string {
  const fb = summary.feedback
  const peak = [...summary.byHour].sort((a, b) => b.count - a.count)[0]
  const peakLine =
    peak && peak.count > 0
      ? `🔥 高发时段（SGT）：**${String(peak.hour).padStart(2, '0')}:00–${String(peak.hour).padStart(2, '0')}:59** · ${peak.count} 次`
      : '🔥 高发时段：无告警'

  const typeLines = summary.byAlarmType.length
    ? summary.byAlarmType
        .map(
          (r, i) =>
            `${i + 1}. ${alarmTypeEmoji(r.key)} ${alarmTypeLabel(r.key)} · **${r.count}**`,
        )
        .join('\n')
    : '_无_'

  const clusterLines = summary.clusters.length
    ? summary.clusters
        .map((c, i) => {
          const extra = [c.region, c.brand, c.lp].filter(Boolean).join(' · ')
          return `${medal(i)} **${c.symbol}** / ${alarmTypeEmoji(c.alarmType)} ${alarmTypeLabel(c.alarmType)} · **${c.count}** 次${
            extra ? ` · _${extra}_` : ''
          }`
        })
        .join('\n')
    : '_无聚类_'

  return [
    `🗓️ **窗口**：**${summary.label}**`,
    `🚨 **告警合计**：**${summary.totalAlarms}** · ${peakLine}`,
    '',
    `🧩 **按告警类型**\n${typeLines}`,
    '',
    dimLines('📦', '按商品 Top', summary.bySymbol),
    '',
    dimLines('🌍', '按 Region', summary.byRegion),
    '',
    dimLines('📡', '按 LP / 报价源', summary.byLp),
    '',
    dimLines('🖥️', '按 Server', summary.byServer),
    '',
    dimLines('📑', '按 Asset type', summary.byAssetType),
    '',
    dimLines('🏷️', '按 Brand', summary.byBrand),
    '',
    '🧑‍💼 **人工反馈（近 24h）**',
    fb.total
      ? [
          `合计 **${fb.total}** 次`,
          `✅ 正确 ${fb.correct}（${fb.correctPct}%）`,
          `🤔 疑似 ${fb.suspect}（${fb.suspectPct}%）`,
          `❌ 错误 ${fb.wrong}（${fb.wrongPct}%）`,
        ].join('\n')
      : '_暂无反馈标注_',
    '',
    '🔗 **相同告警聚类（商品 + 类型，按次数）**',
    clusterLines,
  ].join('\n')
}

/** Hourly alarm volume — Feishu VChart bar (SGT). */
export function priceAlarmPeakHoursChartElement(
  byHour: { hour: number; count: number }[],
): Record<string, unknown> {
  const values = byHour.map((h) => ({
    hour: `${String(h.hour).padStart(2, '0')}`,
    value: h.count,
  }))
  return {
    tag: 'chart',
    aspect_ratio: '16:9',
    color_theme: 'brand',
    preview: true,
    chart_spec: {
      type: 'bar',
      title: { text: '🔥 近 24h 告警高发时段（SGT 小时）' },
      data: { values },
      xField: 'hour',
      yField: 'value',
      label: { visible: true },
    },
  }
}

export function buildPriceAlarmDailySummaryCard(
  summary: PaDailySummary,
  lang: Lang = 'zh-Hans',
): Record<string, unknown> {
  void lang
  const title = summary.empty
    ? `📊 Summary Report · 近 24h 无告警`
    : `📊 Summary Report · ${summary.totalAlarms} 次 · ${summary.dayKey}`
  const fb = summary.feedback
  const peak = [...summary.byHour].sort((a, b) => b.count - a.count)[0]
  const peakLine =
    peak && peak.count > 0
      ? `🔥 高发时段（SGT）：**${String(peak.hour).padStart(2, '0')}:00–${String(peak.hour).padStart(2, '0')}:59** · ${peak.count} 次`
      : '🔥 高发时段：无告警'
  const typeLines = summary.byAlarmType.length
    ? summary.byAlarmType
        .map(
          (r, i) =>
            `${i + 1}. ${alarmTypeEmoji(r.key)} ${alarmTypeLabel(r.key)} · **${r.count}**`,
        )
        .join('\n')
    : '_无_'
  const clusterLines = summary.clusters.length
    ? summary.clusters
        .map((c, i) => {
          const extra = [c.region, c.brand, c.lp].filter(Boolean).join(' · ')
          return `${medal(i)} **${c.symbol}** / ${alarmTypeEmoji(c.alarmType)} ${alarmTypeLabel(c.alarmType)} · **${c.count}** 次${
            extra ? ` · _${extra}_` : ''
          }`
        })
        .join('\n')
    : '_无聚类_'
  // Split into short structured blocks — Feishu truncates one long markdown block.
  const blocks: string[] = [
    [
      '📌 **概览**',
      `🗓️ 窗口：**${summary.label}**`,
      `🚨 告警合计：**${summary.totalAlarms}**`,
      peakLine,
    ].join('\n'),
    `🧩 **按告警类型**\n${typeLines}`,
    dimLines('📦', '按商品 Top', summary.bySymbol),
    dimLines('🌍', '按 Region（服务器地区）', summary.byRegion),
    dimLines('📡', '按 LP / 报价源', summary.byLp),
    dimLines('🖥️', '按 Server', summary.byServer),
    dimLines('📑', '按 Asset type', summary.byAssetType),
    dimLines('🏷️', '按 Brand', summary.byBrand),
    [
      '🧑‍💼 **人工反馈（近 24h）**',
      fb.total
        ? [
            `合计 **${fb.total}** 次`,
            `✅ 正确 ${fb.correct}（${fb.correctPct}%）`,
            `🤔 疑似 ${fb.suspect}（${fb.suspectPct}%）`,
            `❌ 错误 ${fb.wrong}（${fb.wrongPct}%）`,
          ].join('\n')
        : '_暂无反馈标注_',
    ].join('\n'),
    ['🔗 **相同告警聚类（商品 + 类型）**', clusterLines].join('\n'),
  ]
  const elements: Record<string, unknown>[] = [
    {
      tag: 'div',
      text: {
        tag: 'lark_md',
        content:
          '📊 **Summary Report** · 每日 **18:00 SGT** 推送 · 过去 24 小时告警汇总（仅 @Yan Haixiang 私聊）',
      },
    },
    priceAlarmPeakHoursChartElement(summary.byHour),
  ]
  for (const block of blocks) {
    elements.push({ tag: 'hr' })
    elements.push({ tag: 'div', text: { tag: 'lark_md', content: block } })
  }
  elements.push({
    tag: 'action',
    actions: [
      {
        tag: 'button',
        text: { tag: 'plain_text', content: '📂 打开日志 / 筛选导出' },
        type: 'primary',
        multi_url: {
          url: DESK_URL,
          pc_url: DESK_URL,
          android_url: DESK_URL,
          ios_url: DESK_URL,
        },
      },
    ],
  })
  elements.push({
    tag: 'note',
    elements: [
      {
        tag: 'plain_text',
        content:
          '📊 维度：商品 · Region · LP · Server · Asset type · Brand · 告警类型 · 反馈占比 · 聚类',
      },
    ],
  })
  return {
    config: { wide_screen_mode: true },
    header: {
      template: summary.empty ? 'green' : 'orange',
      title: { tag: 'plain_text', content: title.slice(0, 50) },
    },
    elements,
  }
}

/** Sample fixture for dry runs / selftests. */
export function samplePriceAlarmHistory(now = Date.now()): PaHistoryEvent[] {
  const h = (hoursAgo: number) => now - hoursAgo * 3600_000
  return [
    {
      kind: 'alarm',
      at: h(1),
      symbol: 'XAUUSD',
      key: '2::XAUUSD',
      alarmType: 'spread',
      region: 'Hong Kong',
      lp: 'Kitco',
      server: '2 · AU',
      brand: 'Vantage',
      assetType: 'Gold Spot',
      assetClass: 'commodity',
      spreadPct: 1.2,
      thresholdPct: 0.5,
    },
    {
      kind: 'alarm',
      at: h(2),
      symbol: 'XAUUSD',
      key: '2::XAUUSD',
      alarmType: 'spread',
      region: 'Hong Kong',
      lp: 'Kitco',
      server: '2 · AU',
      brand: 'Vantage',
      assetType: 'Gold Spot',
      assetClass: 'commodity',
      spreadPct: 1.4,
      thresholdPct: 0.5,
    },
    {
      kind: 'alarm',
      at: h(3),
      symbol: 'AAPLUSD',
      key: '2::AAPLUSD',
      alarmType: 'stale_price',
      region: 'New York',
      lp: 'Nasdaq',
      server: '2 · AU',
      brand: 'Vantage',
      assetType: '245 US Stock',
      assetClass: 'equity',
    },
    {
      kind: 'alarm',
      at: h(5),
      symbol: 'AAPLUSD',
      key: '2::AAPLUSD',
      alarmType: 'stale_price',
      region: 'New York',
      lp: 'Nasdaq',
      server: '2 · AU',
      brand: 'Vantage',
      assetType: '245 US Stock',
      assetClass: 'equity',
    },
    {
      kind: 'alarm',
      at: h(5.2),
      symbol: 'AAPLUSD',
      key: '2::AAPLUSD',
      alarmType: 'stale_price',
      region: 'New York',
      lp: 'Nasdaq',
      server: '2 · AU',
      brand: 'Vantage',
      assetType: '245 US Stock',
      assetClass: 'equity',
    },
    {
      kind: 'alarm',
      at: h(8),
      symbol: 'BTCUSD',
      key: '1::BTCUSD',
      alarmType: 'no_market',
      region: 'Singapore',
      lp: 'Binance',
      server: '1 · VT',
      brand: 'Bybit',
      assetType: 'Crypto',
      assetClass: 'crypto',
    },
    {
      kind: 'feedback',
      at: h(1.5),
      symbol: 'XAUUSD',
      key: '2::XAUUSD',
      alarmType: 'spread',
      feedback: 'correct',
      region: 'Hong Kong',
      brand: 'Vantage',
    },
    {
      kind: 'feedback',
      at: h(4),
      symbol: 'AAPLUSD',
      key: '2::AAPLUSD',
      alarmType: 'stale_price',
      feedback: 'wrong',
      region: 'New York',
      brand: 'Vantage',
    },
    {
      kind: 'feedback',
      at: h(4.5),
      symbol: 'AAPLUSD',
      key: '2::AAPLUSD',
      alarmType: 'stale_price',
      feedback: 'suspect',
      region: 'New York',
      brand: 'Vantage',
    },
  ]
}
