import type { AppLang } from '../i18n/messages'
import { isZh, normalizeZhScript, zhFromHans } from '../i18n/zh'
/** Client-side ingest + profiling for Alert Optimize / General analysis. */

/** EN passthrough; Chinese copy authored in Simplified, converted for 繁中. */
export function aoCopy(lang: AppLang, en: string, hans: string): string {
  if (!isZh(lang)) return en
  return zhFromHans(lang, hans)
}

/** Normalize a built string into the active Chinese script (no-op for EN). */
export function aoNormalize(lang: AppLang, text: string): string {
  if (!text || !isZh(lang)) return text
  return normalizeZhScript(text, lang)
}

function localizeAnalysisResult(lang: AppLang, result: AnalysisResult): AnalysisResult {
  if (!isZh(lang)) return result
  const n = (s: string) => aoNormalize(lang, s)
  return {
    ...result,
    readback: result.readback.map(n),
    charts: result.charts.map((c) => ({ ...c, title: n(c.title) })),
    answer: n(result.answer),
    dataIssues: result.dataIssues.map(n),
    assumptions: result.assumptions.map(n),
    preprocessNotes: result.preprocessNotes.map(n),
    optimizeSuggestions: result.optimizeSuggestions.map(n),
    reportMarkdown: n(result.reportMarkdown),
  }
}

/**
 * Preprocess-agent strategy only — there is **no analysis quota**.
 * Every row can be scanned; only the in-memory working set is sampled for LLM/charts.
 */
export const AO_PREPROCESS = {
  /** Rows kept in RAM for row-level reasoning / charts after full scan. */
  sampleRows: 3_000,
  /** Max columns kept after priority selection (stats still note original width). */
  workColumns: 64,
  /** Numeric reservoir size per column for percentile estimates while streaming. */
  numericReservoir: 5_000,
  /** Emit preprocess narrative when raw rows exceed this. */
  giantRowThreshold: 3_000,
  /** Alert-name dropdown options (UI convenience only). */
  maxAlertNameOptions: 500,
  /**
   * Only for single-string paste already resident in the DOM — if larger, agent
   * still scans via line walk but may skip holding the raw preview.
   */
  previewChars: 800,
} as const

/**
 * Soft size hint only — not a hard ingest/analysis quota.
 * Above this, UI asks the user to refine retrieve filters; they may still continue.
 */
export const AO_SIZE_WARN_BYTES = 100 * 1024 * 1024

export function formatAoBytes(n: number): string {
  if (!Number.isFinite(n) || n < 0) return '0 B'
  if (n < 1024) return `${Math.round(n)} B`
  if (n < 1024 * 1024) return `${(n / 1024).toFixed(1)} KB`
  return `${(n / (1024 * 1024)).toFixed(2)} MB`
}

export function exceedsAoSizeWarn(bytes: number): boolean {
  return Number.isFinite(bytes) && bytes > AO_SIZE_WARN_BYTES
}

/** True when we should pause and offer compress-to-continue options. */
export function needsLargeDataOptimize(datasets: IngestedDataset[]): boolean {
  if (!datasets.length) return false
  const bytes = estimateDatasetsBytes(datasets)
  if (exceedsAoSizeWarn(bytes)) return true
  const workRows = datasets.reduce((n, d) => n + d.rowCount, 0)
  if (workRows > AO_PREPROCESS.sampleRows) return true
  const rawRows = datasets.reduce(
    (n, d) => n + (d.preprocess?.originalRowCount || d.rowCount),
    0,
  )
  // Auto-preprocess may already have sampled; still ask the user to pick an optimize
  // option once before retrieve/ask, unless they already applied user_compress_*.
  const alreadyUserCompressed = datasets.every((d) =>
    (d.preprocess?.methods || []).some((m) => m.startsWith('user_compress_')),
  )
  if (rawRows > AO_PREPROCESS.sampleRows && !alreadyUserCompressed) return true
  return false
}

export type AoCompressOptionId =
  | 'sample_3k'
  | 'sample_1k'
  | 'recent_time'
  | 'key_columns'
  | 'drop_sparse'
  | 'continue_full'

export type AoCompressOption = {
  id: AoCompressOptionId
  label: string
  detail: string
  /** Rough expected working-set size after apply (hint only). */
  effectHint: string
}

function findTimeCol(columns: string[]): string | undefined {
  return columns.find((c) => TIME_COL.test(c))
}

function parseRowTime(v: string): number {
  const t = Date.parse(v)
  if (Number.isFinite(t)) return t
  const n = Number(v)
  if (Number.isFinite(n)) {
    // Heuristic: seconds vs ms
    return n < 1e12 ? n * 1000 : n
  }
  return Number.NaN
}

function reservoirSampleRows(
  rows: Record<string, string>[],
  cap: number,
): Record<string, string>[] {
  if (rows.length <= cap) return rows.slice()
  const bag: Record<string, string>[] = []
  for (let i = 0; i < rows.length; i++) {
    reservoirPush(bag, rows[i]!, i + 1, cap)
  }
  return bag
}

function keepRecentByTime(
  rows: Record<string, string>[],
  timeCol: string,
  cap: number,
): Record<string, string>[] {
  if (rows.length <= cap) return rows.slice()
  const indexed = rows.map((r, i) => ({ r, i, t: parseRowTime(r[timeCol] || '') }))
  const dated = indexed.filter((x) => Number.isFinite(x.t))
  if (dated.length < Math.min(20, rows.length * 0.2)) {
    // Time unusable — fall back to last N physical rows
    return rows.slice(-cap)
  }
  dated.sort((a, b) => b.t - a.t || b.i - a.i)
  return dated.slice(0, cap).map((x) => x.r)
}

function dropSparseColumns(
  columns: string[],
  rows: Record<string, string>[],
  emptyPct = 0.8,
): string[] {
  if (!rows.length) return columns.slice()
  return columns.filter((c) => {
    if (PRIORITY_COL.test(c) || TIME_COL.test(c) || ALERT_NAME_COLS.test(c)) return true
    let empty = 0
    for (const r of rows) {
      if (!(r[c] || '').trim()) empty++
    }
    return empty / rows.length < emptyPct
  })
}

/** Options shown when data is too large — user must pick one to compress (or continue full). */
export function buildLargeDataCompressOptions(
  datasets: IngestedDataset[],
  lang: AppLang,
): AoCompressOption[] {
  const zh = lang !== 'en'
  const rows = datasets.reduce((n, d) => n + d.rowCount, 0)
  const cols = [...new Set(datasets.flatMap((d) => d.columns))]
  const bytes = estimateDatasetsBytes(datasets)
  const hasTime = datasets.some((d) => findTimeCol(d.columns))
  const out: AoCompressOption[] = [
    {
      id: 'sample_3k',
      label: zh ? '均匀抽样至约 3,000 行' : 'Uniform sample ≈ 3,000 rows',
      detail: zh
        ? '对各表做水库抽样，保留代表性行，适合快速问答与阈值粗调。'
        : 'Reservoir-sample each table for representative rows — good for quick Q&A and coarse threshold tuning.',
      effectHint: zh
        ? `当前约 ${rows.toLocaleString()} 行 → ≤ 3,000 行／表`
        : `~${rows.toLocaleString()} rows → ≤ 3,000 / table`,
    },
    {
      id: 'sample_1k',
      label: zh ? '更强压缩：抽样至约 1,000 行' : 'Stronger: sample ≈ 1,000 rows',
      detail: zh
        ? '更小工作集，速度更快；极端尾部可能被抽稀。'
        : 'Smaller working set, faster; extreme tails may thin out.',
      effectHint: zh
        ? `当前约 ${rows.toLocaleString()} 行 → ≤ 1,000 行／表`
        : `~${rows.toLocaleString()} rows → ≤ 1,000 / table`,
    },
  ]
  if (hasTime) {
    out.push({
      id: 'recent_time',
      label: zh ? '只保留最近时段（按时间列）' : 'Keep most recent by time column',
      detail: zh
        ? '按检测到的时间列保留最新约 3,000 行，偏近期行情／告警。'
        : 'Keep the newest ≈ 3,000 rows by detected time column — bias to recent market/alerts.',
      effectHint: zh ? '每表保留时间序最近 ≤ 3,000 行' : '≤ 3,000 newest rows / table',
    })
  }
  out.push({
    id: 'key_columns',
    label: zh ? '只保留关键列再抽样' : 'Keep key columns, then sample',
    detail: zh
      ? '优先保留告警／阈值／数值／标注／时间等列，再抽样到约 3,000 行。'
      : 'Prefer alert/threshold/value/label/time columns, then sample to ≈ 3,000 rows.',
    effectHint: zh
      ? `列 ${cols.length} → 优先列；行 → ≤ 3,000`
      : `${cols.length} cols → priority cols; rows → ≤ 3,000`,
  })
  out.push({
    id: 'drop_sparse',
    label: zh ? '去掉高缺失列后再抽样' : 'Drop sparse columns, then sample',
    detail: zh
      ? '删除空值比例过高的非关键列，再均匀抽样，减小宽度与体积。'
      : 'Drop non-key columns with very high empty rates, then uniform sample.',
    effectHint: zh ? '瘦表 + ≤ 3,000 行／表' : 'Slimmer table + ≤ 3,000 rows / table',
  })
  out.push({
    id: 'continue_full',
    label: zh ? '不压缩，仍用完整数据继续' : 'Continue with full data (no compress)',
    detail: zh
      ? `体积约 ${formatAoBytes(bytes)} — 可能变慢或内存压力大，仅在你接受风险时选择。`
      : `About ${formatAoBytes(bytes)} — may be slow or memory-heavy; only if you accept the risk.`,
    effectHint: zh ? '不改行数／列数' : 'No row/column reduction',
  })
  return out.map((o) => ({
    ...o,
    label: aoNormalize(lang, o.label),
    detail: aoNormalize(lang, o.detail),
    effectHint: aoNormalize(lang, o.effectHint),
  }))
}

/** Apply a user-chosen compress option; returns new datasets (immutable). */
export function compressDatasetsForContinue(
  datasets: IngestedDataset[],
  optionId: AoCompressOptionId,
  lang: AppLang,
): { datasets: IngestedDataset[]; note: string } {
  const zh = lang !== 'en'
  if (optionId === 'continue_full') {
    return {
      datasets,
      note: aoCopy(
        lang,
        'User continued with full working set (no compress).',
        '用户选择不压缩，继续使用完整工作集。',
      ),
    }
  }

  const cap = optionId === 'sample_1k' ? 1_000 : 3_000
  const next = datasets.map((ds) => {
    const originalRowCount = ds.preprocess?.originalRowCount || ds.rowCount
    const originalColCount = ds.preprocess?.originalColCount || ds.columns.length
    let columns = ds.columns.slice()
    let rows = ds.rows.slice()
    const methods: string[] = [...(ds.preprocess?.methods || [])]
    const notes: string[] = [...(ds.preprocess?.notes || [])]

    if (optionId === 'key_columns') {
      const pick = prioritizeColumns(columns, Math.min(24, AO_PREPROCESS.workColumns))
      columns = pick.kept
      rows = projectRows(rows, columns)
      methods.push('user_compress_key_columns', ...pick.methods)
      notes.push(...pick.notes)
    } else if (optionId === 'drop_sparse') {
      columns = dropSparseColumns(columns, rows)
      rows = projectRows(rows, columns)
      methods.push('user_compress_drop_sparse')
      notes.push(
        zh
          ? `用户压缩：去掉高缺失列后保留 ${columns.length}/${originalColCount} 列`
          : `User compress: kept ${columns.length}/${originalColCount} cols after dropping sparse ones`,
      )
    }

    if (optionId === 'recent_time') {
      const tCol = findTimeCol(columns)
      if (tCol) {
        rows = keepRecentByTime(rows, tCol, cap)
        methods.push('user_compress_recent_time')
        notes.push(
          zh
            ? `用户压缩：按 \`${tCol}\` 保留最近 ${rows.length.toLocaleString()} 行`
            : `User compress: kept newest ${rows.length.toLocaleString()} rows by \`${tCol}\``,
        )
      } else {
        rows = reservoirSampleRows(rows, cap)
        methods.push('user_compress_sample_fallback')
        notes.push(
          zh
            ? '用户压缩：未找到可用时间列，已回退均匀抽样'
            : 'User compress: no usable time column — fell back to uniform sample',
        )
      }
    } else {
      rows = reservoirSampleRows(rows, cap)
      methods.push(optionId === 'sample_1k' ? 'user_compress_sample_1k' : 'user_compress_sample_3k')
      notes.push(
        zh
          ? `用户压缩：均匀抽样至 ${rows.length.toLocaleString()} 行（上限 ${cap.toLocaleString()}）`
          : `User compress: uniform sample to ${rows.length.toLocaleString()} rows (cap ${cap.toLocaleString()})`,
      )
    }

    const rawPreview = [
      columns.join(','),
      ...rows.slice(0, 5).map((r) => columns.map((c) => r[c] || '').join(',')),
    ].join('\n')

    return {
      ...ds,
      columns,
      rows,
      rowCount: rows.length,
      rawPreview: rawPreview.slice(0, AO_PREPROCESS.previewChars),
      issues: [
        ...ds.issues,
        zh
          ? `已按优化项压缩：${optionId}（原始 ${originalRowCount.toLocaleString()} 行 → ${rows.length.toLocaleString()} 行）`
          : `Compressed via ${optionId} (raw ${originalRowCount.toLocaleString()} → ${rows.length.toLocaleString()} rows)`,
      ],
      preprocess: {
        triggered: true,
        originalRowCount,
        scannedRowCount: ds.preprocess?.scannedRowCount || originalRowCount,
        keptRowCount: rows.length,
        originalColCount,
        keptColCount: columns.length,
        methods: [...new Set(methods)],
        columnStats: ds.preprocess?.columnStats?.filter((s) => columns.includes(s.name)) || [],
        notes,
      },
    }
  })

  const note = aoNormalize(
    lang,
    zh
      ? `已应用压缩「${optionId}」，工作集已缩小，可继续检索／提问。`
      : `Applied compress “${optionId}”; working set reduced — continue retrieve / ask.`,
  )
  return { datasets: next, note }
}

/** @deprecated Use AO_PREPROCESS — kept so older imports/smoke keep compiling. */
export const AO_LIMITS = {
  sampleRows: AO_PREPROCESS.sampleRows,
  maxRowsPerDataset: AO_PREPROCESS.sampleRows,
  maxColumns: AO_PREPROCESS.workColumns,
  maxScanRows: Number.MAX_SAFE_INTEGER,
  maxBytesPerIngest: Number.MAX_SAFE_INTEGER,
  maxHardBytes: Number.MAX_SAFE_INTEGER,
  maxDatasetsGeneral: Number.MAX_SAFE_INTEGER,
  maxDatasetsPerSlot: Number.MAX_SAFE_INTEGER,
  maxAlertNameOptions: AO_PREPROCESS.maxAlertNameOptions,
  giantRowThreshold: AO_PREPROCESS.giantRowThreshold,
} as const

export type ColumnAggStats = {
  name: string
  n: number
  min: number
  max: number
  mean: number
  p50: number
  p90: number
  p99: number
}

export type PreprocessMeta = {
  triggered: boolean
  originalRowCount: number
  scannedRowCount: number
  keptRowCount: number
  originalColCount: number
  keptColCount: number
  methods: string[]
  columnStats: ColumnAggStats[]
  notes: string[]
}

export type DeskMode = 'alert_optimize' | 'general'

/** Three slots for 告警优化 (none individually required; ≥1 overall). */
export type AlertDataSlot = 'underlying' | 'alert_logs' | 'human_labels'

export type OptimizeDirectionId =
  | 'threshold'
  | 'window'
  | 'scan_freq'
  | 'unmonitored'
  | 'false_positive'
  | 'coverage'

export const OPTIMIZE_DIRECTIONS: {
  id: OptimizeDirectionId
  en: string
  zh: string
}[] = [
  { id: 'threshold', en: 'Optimize thresholds', zh: '优化阈值' },
  { id: 'window', en: 'Optimize observation window', zh: '优化观察窗口' },
  { id: 'scan_freq', en: 'Optimize scan frequency', zh: '优化扫描频率' },
  { id: 'unmonitored', en: 'Discover unmonitored risks', zh: '发现未监控风险' },
  { id: 'false_positive', en: 'Cut false positives', zh: '降低误报' },
  { id: 'coverage', en: 'Improve alert coverage', zh: '提升告警覆盖' },
]

export type DataSourceKind = 'csv' | 'api' | 'json'

/** API pull cadence — user must set explicitly (manual = on-demand only). */
export type AoApiPullFrequency =
  | 'manual'
  | '1m'
  | '5m'
  | '15m'
  | '30m'
  | '1h'
  | '6h'
  | '24h'

export const AO_API_FREQUENCY_OPTIONS: {
  id: AoApiPullFrequency
  en: string
  zh: string
  ms: number | null
}[] = [
  { id: 'manual', en: 'Manual only', zh: '仅手动拉取', ms: null },
  { id: '1m', en: 'Every 1 minute', zh: '每 1 分钟', ms: 60_000 },
  { id: '5m', en: 'Every 5 minutes', zh: '每 5 分钟', ms: 5 * 60_000 },
  { id: '15m', en: 'Every 15 minutes', zh: '每 15 分钟', ms: 15 * 60_000 },
  { id: '30m', en: 'Every 30 minutes', zh: '每 30 分钟', ms: 30 * 60_000 },
  { id: '1h', en: 'Every 1 hour', zh: '每 1 小时', ms: 60 * 60_000 },
  { id: '6h', en: 'Every 6 hours', zh: '每 6 小时', ms: 6 * 60 * 60_000 },
  { id: '24h', en: 'Every 24 hours', zh: '每 24 小时', ms: 24 * 60 * 60_000 },
]

export type AoApiSourceConfig = {
  id: string
  url: string
  name: string
  headersJson: string
  /** Empty until user confirms a frequency. */
  frequency: AoApiPullFrequency | ''
  /**
   * Field allowlist (comma / space / newline separated).
   * Empty = keep all fields (user should still confirm intentionally).
   */
  fieldFilter: string
  /** True once user saved/confirmed filter (even if empty = all fields). */
  fieldFilterConfirmed: boolean
  /** Optional row filters sent as query params and applied to the returned rows. */
  symbol?: string
  dateFrom?: string
  dateTo?: string
  lastColumns?: string[]
  datasetId?: string
  lastFetchedAt?: number
  lastError?: string
}

export function aoApiFrequencyMs(freq: AoApiPullFrequency | ''): number | null {
  if (!freq) return null
  return AO_API_FREQUENCY_OPTIONS.find((o) => o.id === freq)?.ms ?? null
}

export function aoApiFrequencyLabel(freq: AoApiPullFrequency | '', lang: AppLang): string {
  if (!freq) return lang === 'en' ? '(unset)' : '（未设置）'
  const row = AO_API_FREQUENCY_OPTIONS.find((o) => o.id === freq)
  if (!row) return freq
  return lang === 'en' ? row.en : row.zh
}

/** Parse allowlist; null means “all fields”. */
export function parseAoApiFieldFilter(raw: string): string[] | null {
  const parts = raw
    .split(/[,，;\s\n]+/)
    .map((s) => s.trim())
    .filter(Boolean)
  return parts.length ? [...new Set(parts)] : null
}

/** Project dataset to allowlisted fields (case-insensitive match on headers). */
export function applyAoApiFieldFilter(
  dataset: IngestedDataset,
  fieldFilter: string,
): IngestedDataset {
  const allow = parseAoApiFieldFilter(fieldFilter)
  if (!allow?.length) return dataset
  const lower = new Map(dataset.columns.map((c) => [c.toLowerCase(), c]))
  const kept: string[] = []
  const missing: string[] = []
  for (const a of allow) {
    const hit = lower.get(a.toLowerCase())
    if (hit) kept.push(hit)
    else missing.push(a)
  }
  if (!kept.length) {
    return {
      ...dataset,
      issues: [
        ...dataset.issues,
        `API field filter matched no columns (wanted: ${allow.join(', ')})`,
      ],
    }
  }
  const rows = dataset.rows.map((r) => {
    const next: Record<string, string> = {}
    for (const c of kept) next[c] = r[c] ?? ''
    return next
  })
  const issues = [...dataset.issues]
  if (missing.length) {
    issues.push(`API field filter missing columns: ${missing.join(', ')}`)
  }
  issues.push(`API field filter kept ${kept.length}/${dataset.columns.length} columns`)
  return {
    ...dataset,
    columns: kept,
    rows,
    rowCount: rows.length,
    issues,
    preprocess: dataset.preprocess
      ? {
          ...dataset.preprocess,
          keptColCount: kept.length,
          methods: [...new Set([...(dataset.preprocess.methods || []), 'api_field_filter'])],
          notes: [
            ...(dataset.preprocess.notes || []),
            `API field filter: ${kept.join(', ')}`,
          ],
        }
      : dataset.preprocess,
  }
}

export function withAoApiQuery(
  url: string,
  filter: { symbol?: string; dateFrom?: string; dateTo?: string },
): string {
  const symbol = filter.symbol?.trim() || ''
  const dateFrom = filter.dateFrom?.trim() || ''
  const dateTo = filter.dateTo?.trim() || ''
  if (!symbol && !dateFrom && !dateTo) return url
  try {
    const u = new URL(url)
    if (symbol) u.searchParams.set('symbol', symbol)
    if (dateFrom) u.searchParams.set('start', dateFrom)
    if (dateTo) u.searchParams.set('end', dateTo)
    return u.toString()
  } catch {
    return url
  }
}

function rowDay(raw: string): string | null {
  const s = raw.trim()
  if (!s) return null
  const m = s.match(/^(\d{4}-\d{2}-\d{2})/)
  if (m) return m[1]!
  const t = Date.parse(s)
  if (!Number.isFinite(t)) return null
  return new Date(t).toISOString().slice(0, 10)
}

/** Keep rows matching symbol and an inclusive start/end date when those columns exist. */
export function applyAoApiQueryFilter(
  dataset: IngestedDataset,
  filter: { symbol?: string; dateFrom?: string; dateTo?: string },
): IngestedDataset {
  const symbol = filter.symbol?.trim() || ''
  const dateFrom = filter.dateFrom?.trim() || ''
  const dateTo = filter.dateTo?.trim() || ''
  if (!symbol && !dateFrom && !dateTo) return dataset
  const symbolCol = dataset.columns.find((c) => /^(symbol|instrument|pair|ticker|合约|品種|品种)$/i.test(c))
  const timeCol = dataset.columns.find((c) => TIME_COL.test(c))
  const issues = [...dataset.issues]
  if (symbol && !symbolCol) issues.push(`API symbol filter: no symbol column for ${symbol}`)
  if ((dateFrom || dateTo) && !timeCol) issues.push('API date filter: no time column')
  if ((symbol && !symbolCol) || ((dateFrom || dateTo) && !timeCol && !symbolCol)) {
    return { ...dataset, issues }
  }
  const rows = dataset.rows.filter((row) => {
    if (symbol && symbolCol) {
      if ((row[symbolCol] || '').trim().toLowerCase() !== symbol.toLowerCase()) return false
    }
    if ((dateFrom || dateTo) && timeCol) {
      const day = rowDay(row[timeCol] || '')
      if (!day) return false
      if (dateFrom && day < dateFrom) return false
      if (dateTo && day > dateTo) return false
    }
    return true
  })
  issues.push(
    `API query filter ${dataset.rowCount} → ${rows.length}` +
      (symbol ? ` symbol=${symbol}` : '') +
      (dateFrom || dateTo ? ` ${dateFrom || '…'}→${dateTo || '…'}` : ''),
  )
  return { ...dataset, rows, rowCount: rows.length, issues }
}

export function apiSourceSettingsReady(cfg: Pick<AoApiSourceConfig, 'frequency' | 'fieldFilterConfirmed'>): boolean {
  return Boolean(cfg.frequency) && cfg.fieldFilterConfirmed
}

export type IngestedDataset = {
  id: string
  name: string
  kind: DataSourceKind
  sourceLabel: string
  fetchedAt: number
  columns: string[]
  rows: Record<string, string>[]
  rawPreview: string
  rowCount: number
  issues: string[]
  /** Present when ingested under 告警优化 slots. */
  slot?: AlertDataSlot
  /** Giant-data preprocess agent output (sample + aggregates). */
  preprocess?: PreprocessMeta
  /** Link back to editable API pull settings. */
  apiSourceId?: string
}

export type ColumnProfile = {
  name: string
  nonEmpty: number
  empty: number
  unique: number
  numericCount: number
  sample: string[]
  min?: number
  max?: number
  mean?: number
  p50?: number
  p90?: number
  p99?: number
}

/** Inferred role of a free-form table (replaces fixed three-slot UX). */
export type TablePurposeKind =
  | 'alert_logs'
  | 'underlying'
  | 'human_labels'
  | 'time_series'
  | 'generic'

export type DatasetRowPreview = {
  headers: string[]
  /** First up to 5 working-set rows (always after ingest). */
  top: Record<string, string>[]
  /** Last up to 5 working-set rows (always after ingest). */
  bottom: Record<string, string>[]
}

export type DatasetTableProfile = {
  datasetId: string
  name: string
  kind: DataSourceKind
  sourceLabel: string
  purposeKind: TablePurposeKind
  purpose: string
  headers: string[]
  rowCount: number
  originalRowCount: number
  columnCount: number
  /** Human-readable capacity (bytes est + raw→work rows). */
  capacityLabel: string
  capacityBytesEst: number
  missingOverallPct: number
  missing: { column: string; empty: number; total: number; pct: number }[]
  columns: ColumnProfile[]
  summaryLines: string[]
  /** Always present after upload: top 5 + bottom 5 working-set rows. */
  rowPreview: DatasetRowPreview
}

export type RetrieveOp =
  | 'eq'
  | 'neq'
  | 'contains'
  | 'gt'
  | 'gte'
  | 'lt'
  | 'lte'
  | 'between'
  | 'in'
  | 'empty'
  | 'not_empty'

export type RetrieveCondition = {
  id: string
  datasetId: string
  column: string
  op: RetrieveOp
  value: string
  valueTo?: string
  enabled: boolean
  fieldKind: 'numeric' | 'categorical' | 'text' | 'time' | 'boolean'
  /** Suggested categorical values (top-N). */
  suggestions?: string[]
  hint?: string
}

export type ChartKind = 'bar' | 'line' | 'pie' | 'radar' | 'heatmap'

export type ChartSpec = {
  id: string
  /** Plain-language title, not a raw file · column string. */
  title: string
  subtitle?: string
  kindLabel?: string
  kind: ChartKind
  /** Category / time / axis names. */
  labels: string[]
  values: number[]
  xLabel?: string
  yLabel?: string
  /** Counts and rates start at 0. Prices and large levels do not. */
  zeroBased?: boolean
  /** Radar: one polygon per series. `labels` are the axes. */
  series?: { name: string; values: number[] }[]
  /** Heatmap counts. `labels` unused. */
  heat?: { rows: string[]; cols: string[]; values: number[][] }
}

/**
 * Pick a chart from the shape of the data before drawing.
 * Shares → pie, ordered series → line, matrix → heatmap, multi-metric profile → radar, bins → bar.
 */
export function chooseChartKind(input: {
  role: 'series' | 'share' | 'distribution' | 'matrix' | 'profile' | 'compare'
  n: number
}): ChartKind {
  if (input.role === 'matrix') return 'heatmap'
  if (input.role === 'profile') return 'radar'
  if (input.role === 'share' && input.n >= 2 && input.n <= 8) return 'pie'
  if (input.role === 'series' && input.n >= 4) return 'line'
  return 'bar'
}

export type AnalysisResult = {
  readback: string[]
  charts: ChartSpec[]
  answer: string
  dataIssues: string[]
  assumptions: string[]
  /** What the preprocess agent did on giant inputs. */
  preprocessNotes: string[]
  /** Concrete optimization suggestions (post-preprocess). */
  optimizeSuggestions: string[]
  reportMarkdown: string
}

export type AoFollowUpTurn = {
  role: 'user' | 'assistant'
  content: string
  at: number
}

export type StatusStep = {
  id: string
  label: string
  state: 'pending' | 'running' | 'done' | 'error'
  detail?: string
}

function splitCsvLine(line: string): string[] {
  const out: string[] = []
  let cur = ''
  let inQ = false
  for (let i = 0; i < line.length; i++) {
    const ch = line[i]!
    if (ch === '"') {
      if (inQ && line[i + 1] === '"') {
        cur += '"'
        i++
      } else {
        inQ = !inQ
      }
      continue
    }
    if (ch === ',' && !inQ) {
      out.push(cur.trim())
      cur = ''
      continue
    }
    cur += ch
  }
  out.push(cur.trim())
  return out
}

/**
 * No ingest quota — return the full text. `truncated` stays for API compat (always false).
 */
export function clampIngestText(text: string): { text: string; issues: string[]; truncated: boolean } {
  return { text, issues: [], truncated: false }
}

type NumAcc = {
  n: number
  sum: number
  min: number
  max: number
  reservoir: number[]
}

function emptyNumAcc(): NumAcc {
  return { n: 0, sum: 0, min: Infinity, max: -Infinity, reservoir: [] }
}

function pushNum(acc: NumAcc, v: number, reservoirCap = AO_PREPROCESS.numericReservoir) {
  acc.n += 1
  acc.sum += v
  if (v < acc.min) acc.min = v
  if (v > acc.max) acc.max = v
  if (acc.reservoir.length < reservoirCap) {
    acc.reservoir.push(v)
  } else {
    const j = Math.floor(Math.random() * acc.n)
    if (j < reservoirCap) acc.reservoir[j] = v
  }
}

function finalizeNumAcc(name: string, acc: NumAcc): ColumnAggStats | null {
  if (acc.n < 2 || !Number.isFinite(acc.min) || !Number.isFinite(acc.max)) return null
  const sorted = acc.reservoir.slice().sort((a, b) => a - b)
  return {
    name,
    n: acc.n,
    min: acc.min,
    max: acc.max,
    mean: acc.sum / acc.n,
    p50: percentile(sorted, 0.5),
    p90: percentile(sorted, 0.9),
    p99: percentile(sorted, 0.99),
  }
}

/** Reservoir sample — uniform over rows seen so far. */
function reservoirPush<T>(bag: T[], item: T, seen: number, cap: number) {
  if (bag.length < cap) {
    bag.push(item)
    return
  }
  const j = Math.floor(Math.random() * seen)
  if (j < cap) bag[j] = item
}

const PRIORITY_COL =
  /^(alert|rule|name|value|threshold|label|valid|severity|ts|time|timestamp|price|mark|index|depth|spread|funding|告警|规则|阈值|门限|有效|标注|时间)/i

function prioritizeColumns(columns: string[], maxKeep: number): { kept: string[]; methods: string[]; notes: string[] } {
  if (columns.length <= maxKeep) {
    return { kept: columns, methods: [], notes: [] }
  }
  const priority = columns.filter((c) => PRIORITY_COL.test(c))
  const rest = columns.filter((c) => !PRIORITY_COL.test(c))
  const kept = [...priority, ...rest].slice(0, maxKeep)
  return {
    kept,
    methods: ['column_priority'],
    notes: [
      `Preprocess: kept ${kept.length}/${columns.length} columns (priority: alert/value/threshold/label/time + others)`,
    ],
  }
}

function projectRows(rows: Record<string, string>[], cols: string[]): Record<string, string>[] {
  return rows.map((r) => {
    const next: Record<string, string> = {}
    for (const c of cols) next[c] = r[c] ?? ''
    return next
  })
}

/**
 * Preprocess agent: full-scan aggregates + RAM working-set sample.
 * No row quota — every provided row is eligible for the scan/reservoir.
 */
export function runPreprocessAgent(args: {
  columns: string[]
  rows: Record<string, string>[]
  /** True row count before any earlier windowing (optional). */
  originalRowCount?: number
  /** Optional precomputed numeric stats from a streaming pass. */
  columnStats?: ColumnAggStats[]
  streamNote?: string
}): { columns: string[]; rows: Record<string, string>[]; preprocess: PreprocessMeta } {
  const originalRowCount = args.originalRowCount ?? args.rows.length
  const originalColCount = args.columns.length
  const methods: string[] = []
  const notes: string[] = []

  if (args.streamNote) {
    methods.push('stream_scan')
    notes.push(args.streamNote)
  }

  const colPick = prioritizeColumns(args.columns, AO_PREPROCESS.workColumns)
  methods.push(...colPick.methods)
  notes.push(...colPick.notes)
  const columns = colPick.kept
  const rows = projectRows(args.rows, columns)

  let columnStats = args.columnStats?.filter((s) => columns.includes(s.name)) || []
  if (!columnStats.length) {
    const numAcc = new Map<string, NumAcc>()
    for (const c of columns) numAcc.set(c, emptyNumAcc())
    for (const r of rows) {
      for (const c of columns) {
        const n = toNum(r[c] || '')
        if (n != null) pushNum(numAcc.get(c)!, n)
      }
    }
    for (const c of columns) {
      const st = finalizeNumAcc(c, numAcc.get(c)!)
      if (st) columnStats.push(st)
    }
  }
  if (columnStats.length) {
    methods.push('numeric_summary')
    notes.push(
      `Preprocess: full-scan min/max/mean/P50/P90/P99 for ${columnStats.length} numeric column(s)`,
    )
  }

  const needSample =
    originalRowCount > AO_PREPROCESS.giantRowThreshold || rows.length > AO_PREPROCESS.sampleRows
  let kept = rows
  if (needSample && rows.length > AO_PREPROCESS.sampleRows) {
    const bag: Record<string, string>[] = []
    for (let i = 0; i < rows.length; i++) {
      reservoirPush(bag, rows[i]!, i + 1, AO_PREPROCESS.sampleRows)
    }
    kept = bag
    methods.push('reservoir_sample')
    notes.push(
      `Preprocess: reservoir working set ${kept.length.toLocaleString()} of ${originalRowCount.toLocaleString()} rows (uniform) — analysis uses full-scan percentiles + this sample`,
    )
  }

  const triggered =
    methods.length > 0 ||
    originalRowCount > AO_PREPROCESS.giantRowThreshold ||
    originalColCount > AO_PREPROCESS.workColumns

  if (!triggered) {
    methods.push('passthrough')
    notes.push('Preprocess: full set fits in working memory — no downsample')
  }

  return {
    columns,
    rows: kept,
    preprocess: {
      triggered: methods[0] !== 'passthrough' || originalRowCount > AO_PREPROCESS.giantRowThreshold,
      originalRowCount,
      scannedRowCount: originalRowCount,
      keptRowCount: kept.length,
      originalColCount,
      keptColCount: columns.length,
      methods: [...new Set(methods.filter((m) => m !== 'passthrough' || methods.length === 1))],
      columnStats,
      notes,
    },
  }
}

/** Human-readable preprocess + optimization bullets for reports. */
export function formatPreprocessNotes(
  datasets: IngestedDataset[],
  lang: AppLang,
): { preprocessNotes: string[]; optimizeSuggestions: string[] } {
  const zh = lang !== 'en'
  const preprocessNotes: string[] = []
  const optimizeSuggestions: string[] = []

  for (const ds of datasets) {
    const pp = ds.preprocess
    if (!pp?.triggered && !(pp && pp.notes.length)) continue
    if (!pp) continue
    preprocessNotes.push(
      zh
        ? `**${ds.name}**：原始约 **${pp.originalRowCount.toLocaleString()}** 行 × **${pp.originalColCount}** 列 → 分析工作集 **${pp.keptRowCount.toLocaleString()}** 行 × **${pp.keptColCount}** 列；方法：${pp.methods.join('、') || 'passthrough'}。`
        : `**${ds.name}**: raw ~**${pp.originalRowCount.toLocaleString()}** rows × **${pp.originalColCount}** cols → working set **${pp.keptRowCount.toLocaleString()}** × **${pp.keptColCount}**; methods: ${pp.methods.join(', ') || 'passthrough'}.`,
    )
    for (const n of pp.notes) preprocessNotes.push(`- ${n}`)
    for (const st of pp.columnStats.slice(0, 6)) {
      preprocessNotes.push(
        zh
          ? `- 数值列 \`${st.name}\`（n=${st.n.toLocaleString()}）：min=${fmtNum(st.min)} · P50=${fmtNum(st.p50)} · P90=${fmtNum(st.p90)} · P99=${fmtNum(st.p99)} · max=${fmtNum(st.max)} · mean=${fmtNum(st.mean)}`
          : `- Numeric \`${st.name}\` (n=${st.n.toLocaleString()}): min=${fmtNum(st.min)} · P50=${fmtNum(st.p50)} · P90=${fmtNum(st.p90)} · P99=${fmtNum(st.p99)} · max=${fmtNum(st.max)} · mean=${fmtNum(st.mean)}`,
      )
      const span = st.max - st.min
      const upper = st.p99 - st.p50
      if (Number.isFinite(span) && span > 0 && upper / span > 0.4) {
        optimizeSuggestions.push(
          zh
            ? `**${ds.name}.${st.name}** 右尾偏厚（P99−P50 占全距 ${(
                (upper / span) *
                100
              ).toFixed(0)}%）— 阈值建议先试 **P90=${fmtNum(st.p90)}** 或 **P95≈${fmtNum(
                st.p90 + (st.p99 - st.p90) * 0.5,
              )}**，再按误报／漏报回调。`
            : `**${ds.name}.${st.name}** has a heavy right tail (P99−P50 is ${(
                (upper / span) *
                100
              ).toFixed(0)}% of range) — trial threshold at **P90=${fmtNum(st.p90)}** or mid P90–P99, then tune on FP/FN.`,
        )
      } else if (st.n >= 20) {
        optimizeSuggestions.push(
          zh
            ? `**${ds.name}.${st.name}** 分布相对集中 — 可用 **P95 邻域（≈${fmtNum(st.p90)}–${fmtNum(st.p99)}）** 做门限 A/B，避免只看 max=${fmtNum(st.max)} 被极端值带偏。`
            : `**${ds.name}.${st.name}** is relatively concentrated — A/B thresholds near **P90–P99 (${fmtNum(st.p90)}–${fmtNum(st.p99)})**; don’t anchor on max=${fmtNum(st.max)} alone.`,
        )
      }
    }
  }

  if (!preprocessNotes.length) {
    preprocessNotes.push(
      zh
        ? '未触发巨型数据预处理 — 工作集可直接全量画像。'
        : 'No giant-data preprocess triggered — working set profiled in full.',
    )
  }
  if (!optimizeSuggestions.length) {
    optimizeSuggestions.push(
      zh
        ? '补齐 value／threshold／标注列后，可对触发值分位数做阈值与误报联合优化。'
        : 'After value/threshold/label columns are present, jointly tune thresholds on fire-value percentiles vs FP labels.',
    )
  }
  return { preprocessNotes, optimizeSuggestions }
}

/**
 * Full-scan CSV: walk every non-empty data line for percentiles; keep only a
 * reservoir working set in RAM. No row analysis quota.
 */
export function parseCsvText(text: string, name: string): IngestedDataset {
  const issues: string[] = []
  const body = text.replace(/^\uFEFF/, '')
  const lines = body.split(/\r?\n/)
  const nonEmpty = lines.filter((l) => l.trim().length)
  if (!nonEmpty.length) {
    return {
      id: `csv_${Date.now()}`,
      name,
      kind: 'csv',
      sourceLabel: name,
      fetchedAt: Date.now(),
      columns: [],
      rows: [],
      rawPreview: body.slice(0, AO_PREPROCESS.previewChars),
      rowCount: 0,
      issues: ['CSV is empty'],
    }
  }
  const header = splitCsvLine(nonEmpty[0]!)
  if (header.length < 1) issues.push('No header columns detected')
  const columnsAll = header.map((h, i) => h || `col_${i + 1}`)
  const colPick = prioritizeColumns(columnsAll, AO_PREPROCESS.workColumns)
  const columns = colPick.kept

  const numAcc = new Map<string, NumAcc>()
  for (const c of columns) numAcc.set(c, emptyNumAcc())
  const bag: Record<string, string>[] = []
  let seen = 0
  let skippedEmpty = 0
  for (let li = 1; li < nonEmpty.length; li++) {
    const cells = splitCsvLine(nonEmpty[li]!)
    if (cells.every((c) => !c)) {
      skippedEmpty++
      continue
    }
    seen++
    const row: Record<string, string> = {}
    columns.forEach((c) => {
      const idx = columnsAll.indexOf(c)
      row[c] = idx >= 0 ? cells[idx] ?? '' : ''
    })
    for (const c of columns) {
      const n = toNum(row[c] || '')
      if (n != null) pushNum(numAcc.get(c)!, n)
    }
    reservoirPush(bag, row, seen, AO_PREPROCESS.sampleRows)
  }

  const columnStats: ColumnAggStats[] = []
  for (const c of columns) {
    const st = finalizeNumAcc(c, numAcc.get(c)!)
    if (st) columnStats.push(st)
  }

  const pre = runPreprocessAgent({
    columns,
    rows: bag,
    originalRowCount: seen,
    columnStats,
    streamNote:
      seen > AO_PREPROCESS.sampleRows
        ? `Preprocess: streamed all ${seen.toLocaleString()} CSV rows for aggregates; RAM working set ${bag.length.toLocaleString()}`
        : undefined,
  })
  // Merge column_priority notes from first pass
  for (const n of colPick.notes) {
    if (!pre.preprocess.notes.includes(n)) pre.preprocess.notes.unshift(n)
  }
  for (const m of colPick.methods) {
    if (!pre.preprocess.methods.includes(m)) pre.preprocess.methods.unshift(m)
  }
  pre.preprocess.originalColCount = columnsAll.length
  if (!pre.rows.length && seen === 0) issues.push('CSV has a header but no data rows')

  return {
    id: `csv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    kind: 'csv',
    sourceLabel: name,
    fetchedAt: Date.now(),
    columns: pre.columns,
    rows: pre.rows,
    rawPreview: body.slice(0, AO_PREPROCESS.previewChars),
    rowCount: pre.rows.length,
    issues,
    preprocess: {
      ...pre.preprocess,
      triggered:
        pre.preprocess.triggered ||
        seen > AO_PREPROCESS.giantRowThreshold ||
        columnsAll.length > AO_PREPROCESS.workColumns,
      scannedRowCount: seen,
      originalRowCount: seen,
    },
  }
}

/** Stream a File without loading the whole blob as one string when possible. */
export async function parseCsvFile(file: File, name = file.name): Promise<IngestedDataset> {
  // Prefer stream for large files; fall back to text() for small / unsupported.
  if (typeof file.stream === 'function' && file.size > 4_000_000) {
    try {
      const reader = file.stream().pipeThrough(new TextDecoderStream()).getReader()
      let pending = ''
      let header: string[] | null = null
      let columnsAll: string[] = []
      let columns: string[] = []
      const numAcc = new Map<string, NumAcc>()
      const bag: Record<string, string>[] = []
      let seen = 0
      let preview = ''
      for (;;) {
        const { done, value } = await reader.read()
        if (done) break
        pending += value
        if (preview.length < AO_PREPROCESS.previewChars) {
          preview = (preview + value).slice(0, AO_PREPROCESS.previewChars)
        }
        const parts = pending.split(/\r?\n/)
        pending = parts.pop() || ''
        for (const line of parts) {
          if (!line.trim()) continue
          if (!header) {
            header = splitCsvLine(line)
            columnsAll = header.map((h, i) => h || `col_${i + 1}`)
            columns = prioritizeColumns(columnsAll, AO_PREPROCESS.workColumns).kept
            for (const c of columns) numAcc.set(c, emptyNumAcc())
            continue
          }
          const cells = splitCsvLine(line)
          if (cells.every((c) => !c)) continue
          seen++
          const row: Record<string, string> = {}
          columns.forEach((c) => {
            const idx = columnsAll.indexOf(c)
            row[c] = idx >= 0 ? cells[idx] ?? '' : ''
          })
          for (const c of columns) {
            const n = toNum(row[c] || '')
            if (n != null) pushNum(numAcc.get(c)!, n)
          }
          reservoirPush(bag, row, seen, AO_PREPROCESS.sampleRows)
        }
      }
      if (pending.trim()) {
        if (!header) {
          header = splitCsvLine(pending)
          columnsAll = header.map((h, i) => h || `col_${i + 1}`)
          columns = prioritizeColumns(columnsAll, AO_PREPROCESS.workColumns).kept
          for (const c of columns) numAcc.set(c, emptyNumAcc())
        } else {
          const cells = splitCsvLine(pending)
          if (!cells.every((c) => !c)) {
            seen++
            const row: Record<string, string> = {}
            columns.forEach((c) => {
              const idx = columnsAll.indexOf(c)
              row[c] = idx >= 0 ? cells[idx] ?? '' : ''
            })
            for (const c of columns) {
              const n = toNum(row[c] || '')
              if (n != null) pushNum(numAcc.get(c)!, n)
            }
            reservoirPush(bag, row, seen, AO_PREPROCESS.sampleRows)
          }
        }
      }
      const columnStats: ColumnAggStats[] = []
      for (const c of columns) {
        const st = finalizeNumAcc(c, numAcc.get(c)!)
        if (st) columnStats.push(st)
      }
      const pre = runPreprocessAgent({
        columns,
        rows: bag,
        originalRowCount: seen,
        columnStats,
        streamNote: `Preprocess: streamed file “${name}” (${(file.size / 1e6).toFixed(1)}MB) — scanned ${seen.toLocaleString()} rows, working set ${bag.length.toLocaleString()}`,
      })
      pre.preprocess.originalColCount = columnsAll.length || columns.length
      return {
        id: `csv_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
        name,
        kind: 'csv',
        sourceLabel: name,
        fetchedAt: Date.now(),
        columns: pre.columns,
        rows: pre.rows,
        rawPreview: preview,
        rowCount: pre.rows.length,
        issues: [],
        preprocess: { ...pre.preprocess, triggered: true, scannedRowCount: seen, originalRowCount: seen },
      }
    } catch {
      /* fall through to text() */
    }
  }
  const text = await file.text()
  return parseCsvText(text, name)
}

export function parseJsonPayload(raw: unknown, name: string, sourceLabel: string): IngestedDataset {
  const issues: string[] = []
  let rows: Record<string, string>[] = []
  let columns: string[] = []

  let originalRowCount = 0
  const asRows = (arr: unknown[]): void => {
    const objs = arr.filter((x) => x && typeof x === 'object' && !Array.isArray(x)) as Record<
      string,
      unknown
    >[]
    if (!objs.length) {
      issues.push('JSON array has no object rows')
      return
    }
    originalRowCount = objs.length
    const colSet = new Set<string>()
    // Sample keys from head + scattered rows so wide schemas are still discovered
    const keyProbe = Math.min(objs.length, 500)
    for (let i = 0; i < keyProbe; i++) {
      Object.keys(objs[i]!).forEach((k) => colSet.add(k))
    }
    columns = [...colSet]
    const bag: Record<string, string>[] = []
    for (let i = 0; i < objs.length; i++) {
      const o = objs[i]!
      const row: Record<string, string> = {}
      for (const c of columns) row[c] = o[c] == null ? '' : String(o[c]).slice(0, 4000)
      reservoirPush(bag, row, i + 1, AO_PREPROCESS.sampleRows)
    }
    rows = bag
  }

  if (Array.isArray(raw)) {
    asRows(raw)
  } else if (raw && typeof raw === 'object') {
    const obj = raw as Record<string, unknown>
    const listKey = ['data', 'rows', 'items', 'records', 'alerts', 'list', 'result'].find((k) =>
      Array.isArray(obj[k]),
    )
    if (listKey) {
      asRows(obj[listKey] as unknown[])
    } else {
      columns = Object.keys(obj)
      const row: Record<string, string> = {}
      for (const c of columns) row[c] = obj[c] == null ? '' : String(obj[c])
      rows = [row]
      originalRowCount = 1
      issues.push('JSON root is a single object — treated as one row')
    }
  } else {
    issues.push('Unsupported JSON shape')
  }

  const pre = runPreprocessAgent({
    columns,
    rows,
    originalRowCount: originalRowCount || rows.length,
  })

  let preview = ''
  try {
    preview =
      typeof raw === 'string'
        ? raw.slice(0, 600)
        : JSON.stringify(raw, (_k, v) => {
            if (Array.isArray(v) && v.length > 20) return v.slice(0, 20)
            return v
          }).slice(0, 600)
  } catch {
    preview = ''
  }

  return {
    id: `api_${Date.now()}_${Math.random().toString(36).slice(2, 6)}`,
    name,
    kind: 'api',
    sourceLabel,
    fetchedAt: Date.now(),
    columns: pre.columns,
    rows: pre.rows,
    rawPreview: preview,
    rowCount: pre.rows.length,
    issues,
    preprocess: pre.preprocess,
  }
}

export function profileColumns(dataset: IngestedDataset): ColumnProfile[] {
  const aggByName = new Map((dataset.preprocess?.columnStats || []).map((s) => [s.name, s]))
  return dataset.columns.map((name) => {
    const vals = dataset.rows.map((r) => (r[name] || '').trim())
    const nonEmpty = vals.filter(Boolean)
    const nums = nonEmpty
      .map((v) => Number(String(v).replace(/,/g, '')))
      .filter((n) => Number.isFinite(n))
    const unique = new Set(nonEmpty).size
    const profile: ColumnProfile = {
      name,
      nonEmpty: nonEmpty.length,
      empty: vals.length - nonEmpty.length,
      unique,
      numericCount: nums.length,
      sample: nonEmpty.slice(0, 5),
    }
    const agg = aggByName.get(name)
    if (agg) {
      profile.min = agg.min
      profile.max = agg.max
      profile.mean = agg.mean
      profile.p50 = agg.p50
      profile.p90 = agg.p90
      profile.p99 = agg.p99
      profile.numericCount = Math.max(profile.numericCount, agg.n)
    } else if (nums.length >= 2) {
      const sorted = nums.slice().sort((a, b) => a - b)
      profile.min = sorted[0]
      profile.max = sorted[sorted.length - 1]
      profile.mean = nums.reduce((a, b) => a + b, 0) / nums.length
      profile.p50 = percentile(sorted, 0.5)
      profile.p90 = percentile(sorted, 0.9)
      profile.p99 = percentile(sorted, 0.99)
    }
    return profile
  })
}

const TIME_COL =
  /^(ts|time|timestamp|datetime|date|created[_\s-]?at|updated[_\s-]?at|fired[_\s-]?at|event[_\s-]?time|时间|時間|日期|触发时间|觸發時間)$/i
const BOOLISH_COL =
  /^(valid|is[_\s-]?valid|label|human[_\s-]?label|effective|ok|pass|是否有效|有效|标注|人工标注|误报|誤報)$/i
const VALUE_COL =
  /^(value|trigger[_\s-]?value|metric[_\s-]?value|bps|gap|depth|spread|threshold|阈值|閥值|数值|數值)$/i
const ALERT_NAME_COLS =
  /^(alert[_\s-]?name|alert|rule|rule[_\s-]?name|name|告警名|告警名称|规则|规则名|metric|指标)$/i
const LABEL_VALID_COLS =
  /^(valid|is[_\s-]?valid|label|human[_\s-]?label|effective|是否有效|有效|标注|人工标注)$/i

function estimateDatasetBytes(ds: IngestedDataset): number {
  if (ds.rawPreview && ds.rawPreview.length > 200) {
    const ratio =
      (ds.preprocess?.originalRowCount || ds.rowCount) / Math.max(1, ds.rowCount)
    return Math.max(ds.rawPreview.length, Math.round(ds.rawPreview.length * Math.min(ratio, 50)))
  }
  const header = ds.columns.join(',').length + 1
  const sample = ds.rows
    .slice(0, 40)
    .map((r) => ds.columns.map((c) => r[c] || '').join(','))
    .join('\n')
  const avg = sample.length / Math.max(1, Math.min(40, ds.rows.length))
  const orig = ds.preprocess?.originalRowCount || ds.rowCount
  return Math.round(header + avg * orig)
}

function formatBytes(n: number): string {
  return formatAoBytes(n)
}

function fmtHintNum(n: number): string {
  if (!Number.isFinite(n)) return ''
  const abs = Math.abs(n)
  if (abs >= 100) return String(Math.round(n))
  const rounded = Number(n.toPrecision(4))
  return String(rounded)
}

/** Best-effort byte estimate across datasets (raw preview / row samples). */
export function estimateDatasetsBytes(datasets: IngestedDataset[]): number {
  return datasets.reduce((n, d) => n + estimateDatasetBytes(d), 0)
}

/** Infer what a free-form table is for from headers + name (no fixed slots). */
export function inferTablePurpose(
  columns: string[],
  name: string,
  lang: AppLang,
): { kind: TablePurposeKind; purpose: string } {
  const zh = lang !== 'en'
  const blob = [...columns, name].join(' ').toLowerCase()
  const hasAlert = columns.some((c) => ALERT_NAME_COLS.test(c)) || /alert|告警|报警|rule|severity/.test(blob)
  const hasLabel = columns.some((c) => LABEL_VALID_COLS.test(c) || BOOLISH_COL.test(c))
  const hasValue = columns.some((c) => VALUE_COL.test(c))
  const hasTime = columns.some((c) => TIME_COL.test(c))
  const hasUnderlying =
    /depth|spread|mark|index|funding|price|mid|bid|ask|底层|底層|行情|盘口|盤口/.test(blob)

  const hasThreshold = columns.some((c) => /threshold|阈值|閥值|门限|門限/i.test(c))
  // Logs that also carry a valid/FP column stay alert logs, and say so.
  if (hasAlert && (hasValue || hasThreshold || hasTime || /severity|trigger|fire|触发/.test(blob))) {
    return {
      kind: 'alert_logs',
      purpose: zh
        ? `告警日志表 — 含规则／告警名与触发相关字段${hasLabel ? '，并带有效／误报标注，可对照阈值与误报' : ''}，记录告警历史。`
        : `Alert-log table — rule/alert name plus fire-related fields${hasLabel ? ' and valid/FP labels' : ''}.`,
    }
  }
  if (hasLabel && (hasAlert || /label|标注|標註|valid|误报/.test(blob))) {
    return {
      kind: 'human_labels',
      purpose: zh
        ? '人工标注表 — 含有效／误报等标注字段，用于核对告警是否成立。'
        : 'Human-label table — valid/FP-style fields for checking whether alerts were real.',
    }
  }
  if (hasUnderlying || (hasValue && hasTime && !hasAlert)) {
    return {
      kind: 'underlying',
      purpose: zh
        ? '底层／行情指标表 — 含价格、深度、价差或阈值配置类字段。'
        : 'Underlying / market-metrics table — price, depth, spread, or threshold-config fields.',
    }
  }
  if (hasTime && columns.length >= 2) {
    return {
      kind: 'time_series',
      purpose: zh
        ? '时序表 — 含时间列与度量字段，可按时间切片检索。'
        : 'Time-series table — timestamp plus measures; sliceable by time.',
    }
  }
  return {
    kind: 'generic',
    purpose: zh
      ? '通用数据表 — 按表头与样本自动画像；可用检索工具按列过滤。'
      : 'Generic table — profiled from headers/samples; filterable via the retrieve tool.',
  }
}

function classifyColumnField(
  col: ColumnProfile,
  rowCount: number,
): RetrieveCondition['fieldKind'] {
  if (TIME_COL.test(col.name)) return 'time'
  if (BOOLISH_COL.test(col.name) || (col.unique <= 3 && col.numericCount < col.nonEmpty * 0.5)) {
    const samples = col.sample.map((s) => s.toLowerCase())
    if (
      samples.some((s) =>
        /^(true|false|yes|no|y|n|0|1|有效|无效|無效|误报|誤報|pass|fail)$/.test(s),
      )
    ) {
      return 'boolean'
    }
  }
  const numericRatio = col.numericCount / Math.max(1, col.nonEmpty)
  if (numericRatio >= 0.7 && col.nonEmpty >= Math.max(3, Math.floor(rowCount * 0.3))) {
    return 'numeric'
  }
  if (col.unique >= 2 && col.unique <= 24 && col.unique <= Math.max(2, col.nonEmpty * 0.5)) {
    return 'categorical'
  }
  return 'text'
}

const ROW_PREVIEW_N = 5

/** Always keep top-N and bottom-N working-set rows for post-ingest preview. */
export function peekDatasetRows(
  dataset: IngestedDataset,
  n: number = ROW_PREVIEW_N,
): DatasetRowPreview {
  const headers = dataset.columns.slice()
  const rows = dataset.rows
  if (!rows.length) {
    return { headers, top: [], bottom: [] }
  }
  const take = Math.max(1, Math.min(n, rows.length))
  const top = rows.slice(0, take).map((r) => {
    const out: Record<string, string> = {}
    for (const h of headers) out[h] = r[h] ?? ''
    return out
  })
  const bottom = rows.slice(Math.max(0, rows.length - take)).map((r) => {
    const out: Record<string, string> = {}
    for (const h of headers) out[h] = r[h] ?? ''
    return out
  })
  return { headers, top, bottom }
}

/** Auto profile after ingest: headers, purpose, rows, capacity, missing, … */
export function buildDatasetTableProfile(
  dataset: IngestedDataset,
  lang: AppLang,
): DatasetTableProfile {
  const zh = lang !== 'en'
  const columns = profileColumns(dataset)
  const { kind: purposeKind, purpose } = inferTablePurpose(dataset.columns, dataset.name, lang)
  const originalRowCount = dataset.preprocess?.originalRowCount || dataset.rowCount
  const capacityBytesEst = estimateDatasetBytes(dataset)
  const missing = columns
    .map((c) => {
      const total = c.empty + c.nonEmpty
      const pct = total ? Math.round((c.empty / total) * 100) : 0
      return { column: c.name, empty: c.empty, total, pct }
    })
    .filter((m) => m.empty > 0)
    .sort((a, b) => b.pct - a.pct)
  const missingCells = missing.reduce((n, m) => n + m.empty, 0)
  const totalCells = Math.max(1, dataset.rowCount * Math.max(1, dataset.columns.length))
  const missingOverallPct = Math.round((missingCells / totalCells) * 100)
  const capacityLabel = zh
    ? `${formatBytes(capacityBytesEst)} · 原始 ${originalRowCount.toLocaleString()} 行 → 工作集 ${dataset.rowCount.toLocaleString()} 行 × ${dataset.columns.length} 列`
    : `${formatBytes(capacityBytesEst)} · raw ${originalRowCount.toLocaleString()} rows → work ${dataset.rowCount.toLocaleString()} × ${dataset.columns.length} cols`
  const rowPreview = peekDatasetRows(dataset, ROW_PREVIEW_N)

  const summaryLines = [
    zh
      ? `**表头（${dataset.columns.length}）**：${dataset.columns.join(' · ') || '（无）'}`
      : `**Headers (${dataset.columns.length})**: ${dataset.columns.join(' · ') || '(none)'}`,
    zh ? `**表用途**：${purpose}` : `**Purpose**: ${purpose}`,
    zh
      ? `**行数**：工作集 **${dataset.rowCount.toLocaleString()}**；原始扫描 **${originalRowCount.toLocaleString()}**`
      : `**Rows**: working set **${dataset.rowCount.toLocaleString()}**; raw scan **${originalRowCount.toLocaleString()}**`,
    zh ? `**数据容量**：${capacityLabel}` : `**Capacity**: ${capacityLabel}`,
    missing.length
      ? zh
        ? `**缺失**：整体空单元格约 **${missingOverallPct}%**；缺失最多的列：${missing
            .slice(0, 5)
            .map((m) => `${m.column}(${m.pct}%)`)
            .join('、')}`
        : `**Missing**: ~**${missingOverallPct}%** empty cells; worst columns: ${missing
            .slice(0, 5)
            .map((m) => `${m.column}(${m.pct}%)`)
            .join(', ')}`
      : zh
        ? '**缺失**：未发现空值列。'
        : '**Missing**: no empty columns detected.',
    zh
      ? `**行预览**：始终展示前 **${rowPreview.top.length}** 行 + 后 **${rowPreview.bottom.length}** 行。`
      : `**Row preview**: always show top **${rowPreview.top.length}** + bottom **${rowPreview.bottom.length}** rows.`,
  ]

  return {
    datasetId: dataset.id,
    name: dataset.name,
    kind: dataset.kind,
    sourceLabel: dataset.sourceLabel,
    purposeKind,
    purpose: aoNormalize(lang, purpose),
    headers: dataset.columns.slice(),
    rowCount: dataset.rowCount,
    originalRowCount,
    columnCount: dataset.columns.length,
    capacityLabel,
    capacityBytesEst,
    missingOverallPct,
    missing,
    columns,
    summaryLines: summaryLines.map((line) => aoNormalize(lang, line)),
    rowPreview,
  }
}

export function buildDatasetTableProfiles(
  datasets: IngestedDataset[],
  lang: AppLang,
): DatasetTableProfile[] {
  return datasets.map((d) => buildDatasetTableProfile(d, lang))
}

/** Auto-generate retrieve conditions from headers + column features. */
export function buildRetrieveConditions(
  dataset: IngestedDataset,
  lang: AppLang,
): RetrieveCondition[] {
  const zh = lang !== 'en'
  const profiles = profileColumns(dataset)
  const out: RetrieveCondition[] = []
  let n = 0
  for (const col of profiles) {
    if (!col.name) continue
    const fieldKind = classifyColumnField(col, dataset.rowCount)
    const id = `${dataset.id}_c${n++}`
    if (fieldKind === 'numeric' && col.min != null && col.max != null) {
      const lo = col.p50 != null ? col.min : col.min
      const hi = col.p90 != null ? col.p90 : col.max
      out.push({
        id,
        datasetId: dataset.id,
        column: col.name,
        op: 'between',
        value: String(Number(lo.toPrecision(6))),
        valueTo: String(Number(hi.toPrecision(6))),
        enabled: false,
        fieldKind,
        hint: zh
          ? `数值列 · 建议区间 min…P90（${fmtHintNum(col.min)}…${fmtHintNum(col.p90 ?? col.max)}）`
          : `Numeric · suggested min…P90 (${fmtHintNum(col.min)}…${fmtHintNum(col.p90 ?? col.max)})`,
      })
      continue
    }
    if (fieldKind === 'categorical' || fieldKind === 'boolean') {
      const counts = new Map<string, number>()
      for (const r of dataset.rows) {
        const v = (r[col.name] || '').trim()
        if (!v) continue
        counts.set(v, (counts.get(v) || 0) + 1)
      }
      const top = [...counts.entries()].sort((a, b) => b[1] - a[1]).slice(0, 12)
      const suggestions = top.map(([k]) => k)
      out.push({
        id,
        datasetId: dataset.id,
        column: col.name,
        op: suggestions.length <= 6 ? 'in' : 'eq',
        value: suggestions[0] || '',
        enabled: false,
        fieldKind,
        suggestions,
        hint: zh
          ? `类别列 · ${col.unique} 个取值；可多选（逗号分隔）`
          : `Categorical · ${col.unique} values; multi-select via commas`,
      })
      continue
    }
    if (fieldKind === 'time') {
      const samples = col.sample.filter(Boolean).sort()
      out.push({
        id,
        datasetId: dataset.id,
        column: col.name,
        op: 'between',
        value: samples[0] || '',
        valueTo: samples[samples.length - 1] || '',
        enabled: false,
        fieldKind,
        hint: zh ? '时间列 · 按字符串区间过滤（ISO／日志时间）' : 'Time · string-range filter (ISO / log timestamps)',
      })
      continue
    }
    if (col.empty > 0) {
      out.push({
        id: `${id}_miss`,
        datasetId: dataset.id,
        column: col.name,
        op: 'not_empty',
        value: '',
        enabled: false,
        fieldKind: 'text',
        hint: zh
          ? `文本列 · 空值 ${col.empty}；可筛非空`
          : `Text · ${col.empty} empty; filter non-empty`,
      })
    }
    if (col.sample[0]) {
      out.push({
        id,
        datasetId: dataset.id,
        column: col.name,
        op: 'contains',
        value: col.sample[0].slice(0, 40),
        enabled: false,
        fieldKind: 'text',
        hint: zh ? '文本列 · 包含匹配' : 'Text · contains match',
      })
    }
  }
  return out.slice(0, 48).map((c) => ({
    ...c,
    hint: c.hint ? aoNormalize(lang, c.hint) : c.hint,
  }))
}

function cellMatches(raw: string, cond: RetrieveCondition): boolean {
  const v = (raw || '').trim()
  const target = (cond.value || '').trim()
  switch (cond.op) {
    case 'empty':
      return !v
    case 'not_empty':
      return Boolean(v)
    case 'eq':
      return v.toLowerCase() === target.toLowerCase()
    case 'neq':
      return v.toLowerCase() !== target.toLowerCase()
    case 'contains':
      return v.toLowerCase().includes(target.toLowerCase())
    case 'in': {
      const parts = target.split(/[,|]/).map((s) => s.trim().toLowerCase()).filter(Boolean)
      return parts.includes(v.toLowerCase())
    }
    case 'gt':
    case 'gte':
    case 'lt':
    case 'lte':
    case 'between': {
      const num = Number(String(v).replace(/,/g, ''))
      const a = Number(String(target).replace(/,/g, ''))
      if (cond.op === 'between') {
        const b = Number(String(cond.valueTo || '').replace(/,/g, ''))
        if (!Number.isFinite(num)) {
          // lexical fallback for time/text ranges
          if (!v) return false
          const lo = target
          const hi = (cond.valueTo || '').trim()
          return (!lo || v >= lo) && (!hi || v <= hi)
        }
        const lo = Number.isFinite(a) ? a : -Infinity
        const hi = Number.isFinite(b) ? b : Infinity
        return num >= lo && num <= hi
      }
      if (!Number.isFinite(num) || !Number.isFinite(a)) return false
      if (cond.op === 'gt') return num > a
      if (cond.op === 'gte') return num >= a
      if (cond.op === 'lt') return num < a
      return num <= a
    }
    default:
      return true
  }
}

/** Apply enabled retrieve conditions (AND within a dataset). */
export function applyRetrieveConditions(
  datasets: IngestedDataset[],
  conditions: RetrieveCondition[],
): IngestedDataset[] {
  const byDs = new Map<string, RetrieveCondition[]>()
  for (const c of conditions) {
    if (!c.enabled) continue
    const list = byDs.get(c.datasetId) || []
    list.push(c)
    byDs.set(c.datasetId, list)
  }
  if (!byDs.size) return datasets
  return datasets.map((ds) => {
    const conds = byDs.get(ds.id)
    if (!conds?.length) return ds
    const rows = ds.rows.filter((row) =>
      conds.every((c) => cellMatches(row[c.column] || '', c)),
    )
    return {
      ...ds,
      rows,
      rowCount: rows.length,
      issues:
        rows.length === ds.rows.length
          ? ds.issues
          : [...ds.issues, `retrieve: ${ds.rows.length} → ${rows.length} rows`],
    }
  })
}

function numericValues(ds: IngestedDataset, col: string): number[] {
  const out: number[] = []
  for (const r of ds.rows) {
    const raw = String(r[col] ?? '').trim()
    if (!raw) continue
    const n = Number(raw.replace(/,/g, ''))
    if (Number.isFinite(n)) out.push(n)
  }
  return out
}

function buildHistogram(values: number[], buckets = 8): { labels: string[]; values: number[] } {
  if (values.length < 4) return { labels: [], values: [] }
  let min = values[0]!
  let max = values[0]!
  for (const v of values) {
    if (v < min) min = v
    if (v > max) max = v
  }
  if (min === max) {
    return { labels: [String(min)], values: [values.length] }
  }
  const width = (max - min) / buckets
  const counts = Array.from({ length: buckets }, () => 0)
  for (const v of values) {
    let i = Math.floor((v - min) / width)
    if (i >= buckets) i = buckets - 1
    if (i < 0) i = 0
    counts[i]!++
  }
  const labels = counts.map((_, i) => {
    const a = min + i * width
    const b = min + (i + 1) * width
    const fmt = (x: number) =>
      Math.abs(x) >= 100 ? x.toFixed(0) : Math.abs(x) >= 1 ? x.toFixed(1) : x.toFixed(2)
    return `${fmt(a)}–${fmt(b)}`
  })
  return { labels, values: counts }
}

/** Before/after row-count bar for retrieve / compress steps. */
export function buildCompareRowsChart(args: {
  id: string
  title: string
  beforeLabel: string
  afterLabel: string
  before: number
  after: number
}): ChartSpec {
  return {
    id: args.id,
    title: args.title,
    kind: 'bar',
    labels: [args.beforeLabel, args.afterLabel],
    values: [args.before, args.after],
  }
}

const CHART_COL_LABEL: Record<string, { en: string; zh: string }> = {
  trigger_value: { en: 'Trigger value', zh: '触发值' },
  threshold: { en: 'Threshold', zh: '阈值' },
  mark_price: { en: 'Mark price', zh: '标记价' },
  index_price: { en: 'Index price', zh: '指数价' },
  funding_bps: { en: 'Funding (bps)', zh: '资金费（bps）' },
  open_interest_usd: { en: 'Open interest (USD)', zh: '持仓量（USD）' },
  spread_bps: { en: 'Spread (bps)', zh: '买卖价差（bps）' },
  depth_usd: { en: 'Book depth (USD)', zh: '盘口深度（USD）' },
  valid: { en: 'Valid / false positive', zh: '是否有效' },
  alert_name: { en: 'Alert type', zh: '告警类型' },
  symbol: { en: 'Contract', zh: '合约' },
  contract_type: { en: 'Contract type', zh: '合约类型' },
  ts: { en: 'Time', zh: '时间' },
}

function chartColLabel(name: string, lang: AppLang): string {
  const row = CHART_COL_LABEL[name]
  if (row) return aoCopy(lang, row.en, row.zh)
  return name.replace(/_/g, ' ')
}

function chartKindLabel(kind: ChartKind, lang: AppLang): string {
  if (kind === 'line') return aoCopy(lang, 'Line chart', '折线图')
  if (kind === 'pie') return aoCopy(lang, 'Pie chart', '饼图')
  if (kind === 'radar') return aoCopy(lang, 'Radar chart', '雷达图')
  if (kind === 'heatmap') return aoCopy(lang, 'Heatmap', '热力图')
  return aoCopy(lang, 'Bar chart', '柱状图')
}

function shortTimeLabel(raw: string): string {
  const m = raw.match(/(\d{4})-(\d{2})-(\d{2})T(\d{2}:\d{2})/)
  if (m) return `${m[2]}-${m[3]} ${m[4]}`
  const t = raw.match(/T(\d{2}:\d{2})/)
  if (t) return t[1]
  return raw.length > 12 ? `${raw.slice(0, 10)}…` : raw
}

function finishChart(lang: AppLang, spec: ChartSpec): ChartSpec {
  return {
    ...spec,
    title: aoNormalize(lang, spec.title),
    subtitle: spec.subtitle ? aoNormalize(lang, spec.subtitle) : spec.subtitle,
    kindLabel: aoNormalize(lang, spec.kindLabel || chartKindLabel(spec.kind, lang)),
    xLabel: spec.xLabel ? aoNormalize(lang, spec.xLabel) : spec.xLabel,
    yLabel: spec.yLabel ? aoNormalize(lang, spec.yLabel) : spec.yLabel,
  }
}

/**
 * Charts for every analysis step that can be visualized.
 * The kind is chosen from the data shape, then titled in desk language.
 */
export function buildCharts(datasets: IngestedDataset[], lang: AppLang = 'zh-Hans'): ChartSpec[] {
  const zh = lang !== 'en'
  const charts: ChartSpec[] = []
  if (!datasets.length) return charts

  if (datasets.length > 1) {
    const rowKind = chooseChartKind({ role: 'compare', n: datasets.length })
    charts.push(
      finishChart(lang, {
        id: 'ao_dataset_rows',
        title: zh ? '各表行数' : 'Rows per table',
        subtitle: zh ? '每张已上传表有多少行' : 'How many rows each uploaded table has',
        kind: rowKind,
        kindLabel: chartKindLabel(rowKind, lang),
        labels: datasets.map((d) => d.name.replace(/\.csv$/i, '').slice(0, 18)),
        values: datasets.map((d) => d.rowCount),
        xLabel: zh ? '数据表' : 'Table',
        yLabel: zh ? '行数' : 'Rows',
        zeroBased: true,
      }),
    )
  }

  for (const ds of datasets) {
    const profiles = profileColumns(ds)
    const timeCol = ds.columns.find((c) => TIME_COL.test(c))
    const missing = profiles
      .map((p) => {
        const total = p.empty + p.nonEmpty
        const pct = total ? Math.round((p.empty / total) * 100) : 0
        return { name: p.name, pct, empty: p.empty }
      })
      .filter((m) => m.empty > 0)
      .sort((a, b) => b.pct - a.pct)
      .slice(0, 8)
    if (missing.length >= 2) {
      const kind = chooseChartKind({ role: 'distribution', n: missing.length })
      charts.push(
        finishChart(lang, {
          id: `${ds.id}_missing_pct`,
          title: zh ? '各字段缺失率' : 'Missing rate by field',
          subtitle: zh ? '空单元格占该列的百分比' : 'Empty cells as a percent of the column',
          kind,
          kindLabel: chartKindLabel(kind, lang),
          labels: missing.map((m) => chartColLabel(m.name, lang)),
          values: missing.map((m) => m.pct),
          xLabel: zh ? '字段' : 'Field',
          yLabel: zh ? '缺失率 %' : 'Missing %',
          zeroBased: true,
        }),
      )
    }

    const linePriority = [
      'trigger_value',
      'mark_price',
      'funding_bps',
      'spread_bps',
      'depth_usd',
      'index_price',
      'open_interest_usd',
    ]
    let lines = 0
    for (const name of linePriority) {
      if (!ds.columns.includes(name) || !timeCol || lines >= 3) continue
      const pairs: { label: string; value: number }[] = []
      for (const row of ds.rows) {
        const raw = String(row[name] ?? '').trim()
        if (!raw) continue
        const n = Number(raw.replace(/,/g, ''))
        if (!Number.isFinite(n)) continue
        pairs.push({ label: shortTimeLabel(String(row[timeCol] || '')), value: n })
      }
      if (pairs.length < 4) continue
      const lo = Math.min(...pairs.map((p) => p.value))
      const hi = Math.max(...pairs.map((p) => p.value))
      if (lo === hi) continue
      const metric = chartColLabel(name, lang)
      const kind = chooseChartKind({ role: 'series', n: pairs.length })
      const nearZero = lo >= 0 && lo <= hi * 0.25
      charts.push(
        finishChart(lang, {
          id: `${ds.id}_line_${name}`,
          title: zh ? `${metric}随时间` : `${metric} over time`,
          subtitle: zh ? `横轴是时间，纵轴是${metric}` : `Time on the horizontal axis, ${metric} on the vertical`,
          kind,
          kindLabel: chartKindLabel(kind, lang),
          labels: pairs.map((p) => p.label),
          values: pairs.map((p) => p.value),
          xLabel: chartColLabel(timeCol, lang),
          yLabel: metric,
          zeroBased: nearZero,
        }),
      )
      lines += 1
    }

    const triggerVals = ds.columns.includes('trigger_value') ? numericValues(ds, 'trigger_value') : []
    const hist = buildHistogram(triggerVals, 6)
    if (hist.values.length >= 2 && hist.values.some((v) => v > 0)) {
      const kind = chooseChartKind({ role: 'distribution', n: hist.values.length })
      charts.push(
        finishChart(lang, {
          id: `${ds.id}_hist_trigger`,
          title: zh ? '触发值分布' : 'Trigger-value distribution',
          subtitle: zh ? '每个区间里有多少笔告警' : 'How many alerts fall in each bin',
          kind,
          kindLabel: chartKindLabel(kind, lang),
          labels: hist.labels,
          values: hist.values,
          xLabel: zh ? '触发值区间' : 'Trigger bin',
          yLabel: zh ? '笔数' : 'Count',
          zeroBased: true,
        }),
      )
    }

    for (const catName of ['valid', 'alert_name', 'contract_type', 'symbol']) {
      if (!ds.columns.includes(catName)) continue
      const counts = new Map<string, number>()
      for (const row of ds.rows) {
        const v = (row[catName] || '').trim() || (zh ? '（空）' : '(empty)')
        counts.set(v, (counts.get(v) || 0) + 1)
      }
      const entries = [...counts.entries()].sort((a, b) => b[1] - a[1])
      if (entries.length < 2 || entries.length > 8) continue
      const metric = chartColLabel(catName, lang)
      const kind = chooseChartKind({ role: 'share', n: entries.length })
      charts.push(
        finishChart(lang, {
          id: `${ds.id}_share_${catName}`,
          title: zh ? `${metric}占比` : `${metric} share`,
          subtitle: zh ? '各类占全部行的比例' : 'Share of rows in each category',
          kind,
          kindLabel: chartKindLabel(kind, lang),
          labels: entries.map(([k]) => k),
          values: entries.map(([, v]) => v),
        }),
      )
    }

    if (ds.columns.includes('alert_name') && ds.columns.includes('valid')) {
      const rowKeys = [...new Set(ds.rows.map((r) => (r.alert_name || '').trim()).filter(Boolean))]
      const colKeys = [...new Set(ds.rows.map((r) => (r.valid || '').trim() || (zh ? '（空）' : '(empty)')))]
      if (rowKeys.length >= 2 && colKeys.length >= 2) {
        const grid = rowKeys.map((rk) =>
          colKeys.map(
            (ck) =>
              ds.rows.filter(
                (r) => (r.alert_name || '').trim() === rk && ((r.valid || '').trim() || (zh ? '（空）' : '(empty)')) === ck,
              ).length,
          ),
        )
        const kind = chooseChartKind({ role: 'matrix', n: rowKeys.length * colKeys.length })
        charts.push(
          finishChart(lang, {
            id: `${ds.id}_heat_alert_valid`,
            title: zh ? '告警类型 × 是否有效' : 'Alert type × valid label',
            subtitle: zh ? '颜色越深，笔数越多' : 'Darker cells mean more rows',
            kind,
            kindLabel: chartKindLabel(kind, lang),
            labels: [],
            values: [],
            xLabel: chartColLabel('valid', lang),
            yLabel: chartColLabel('alert_name', lang),
            heat: { rows: rowKeys, cols: colKeys, values: grid },
          }),
        )
      }
    }

    const radarMetrics = ['trigger_value', 'funding_bps', 'spread_bps', 'depth_usd'].filter((c) =>
      ds.columns.includes(c),
    )
    const alertCol = ds.columns.includes('alert_name') ? 'alert_name' : ''
    if (radarMetrics.length >= 3 && alertCol) {
      const groups = [...new Set(ds.rows.map((r) => (r[alertCol] || '').trim()).filter(Boolean))].slice(0, 4)
      if (groups.length >= 1) {
        const means = groups.map((g) => {
          const rows = ds.rows.filter((r) => (r[alertCol] || '').trim() === g)
          return radarMetrics.map((m) => {
            const nums = rows
              .map((r) => Number(String(r[m] ?? '').replace(/,/g, '')))
              .filter((n) => Number.isFinite(n))
            if (!nums.length) return 0
            return nums.reduce((a, b) => a + b, 0) / nums.length
          })
        })
        const series = groups.map((name, gi) => ({
          name,
          values: radarMetrics.map((_, mi) => {
            const col = means.map((row) => row[mi]!)
            const lo = Math.min(...col)
            const hi = Math.max(...col)
            if (hi === lo) return 60
            return Math.round(((means[gi]![mi]! - lo) / (hi - lo)) * 100)
          }),
        }))
        const kind = chooseChartKind({ role: 'profile', n: radarMetrics.length })
        charts.push(
          finishChart(lang, {
            id: `${ds.id}_radar_alerts`,
            title: zh ? '各告警的指标轮廓' : 'Alert metric profile',
            subtitle: zh
              ? '每条轴都按该指标的最小～最大缩放到 0–100，便于比较形状'
              : 'Each axis is scaled 0–100 from that metric’s min to max',
            kind,
            kindLabel: chartKindLabel(kind, lang),
            labels: radarMetrics.map((m) => chartColLabel(m, lang)),
            values: series[0]?.values || [],
            series,
          }),
        )
      }
    }
  }

  return charts.slice(0, 9)
}

export function slotLabel(slot: AlertDataSlot, lang: AppLang): string {
  if (slot === 'underlying') return aoCopy(lang, 'Underlying data', '底层数据')
  if (slot === 'alert_logs') return aoCopy(lang, 'Alert logs', '告警日志')
  return aoCopy(lang, 'Human labels (valid?)', '人工标注（是否有效）')
}

export function directionLabel(id: OptimizeDirectionId, lang: AppLang): string {
  const row = OPTIMIZE_DIRECTIONS.find((d) => d.id === id)
  if (!row) return id
  return aoCopy(lang, row.en, row.zh)
}

/** Pull candidate alert names from any ingested rows/columns. */
export function extractAlertNames(datasets: IngestedDataset[]): string[] {
  const names = new Set<string>()
  for (const ds of datasets) {
    const cols = ds.columns.filter((c) => ALERT_NAME_COLS.test(c))
    const useCols = cols.length ? cols : []
    for (const row of ds.rows) {
      for (const c of useCols) {
        const v = (row[c] || '').trim()
        if (v) names.add(v.slice(0, 80))
      }
      if (!useCols.length) {
        // Fallback: first non-numeric-looking short string column sample
        for (const c of ds.columns.slice(0, 4)) {
          const v = (row[c] || '').trim()
          if (v && !/^-?\d+(\.\d+)?$/.test(v) && v.length <= 64) names.add(v)
        }
      }
    }
  }
  return [...names].sort((a, b) => a.localeCompare(b)).slice(0, AO_PREPROCESS.maxAlertNameOptions)
}

/** @deprecated No dataset-count analysis quota — always false. */
export function wouldExceedDatasetCap(_args: {
  mode: DeskMode
  currentCount: number
  slot?: AlertDataSlot
}): boolean {
  return false
}

export function totalRowCount(datasets: IngestedDataset[]): number {
  return datasets.reduce((n, d) => n + d.rowCount, 0)
}

function filterByAlertName(datasets: IngestedDataset[], alertName: string): IngestedDataset[] {
  const want = alertName.trim().toLowerCase()
  if (!want) return datasets
  return datasets.map((ds) => {
    const cols = ds.columns.filter((c) => ALERT_NAME_COLS.test(c))
    if (!cols.length) return ds
    const rows = ds.rows.filter((r) =>
      cols.some((c) => (r[c] || '').trim().toLowerCase() === want),
    )
    if (!rows.length) return { ...ds, rows: [], rowCount: 0, issues: [...ds.issues, `No rows for alert "${alertName}"`] }
    return { ...ds, rows, rowCount: rows.length }
  })
}

function summarizeLabels(ds: IngestedDataset | undefined, zh: boolean): string | null {
  if (!ds || !ds.rowCount) return null
  const col = ds.columns.find((c) => LABEL_VALID_COLS.test(c))
  if (!col) {
    return zh
      ? `标注集 **${ds.name}** 有 ${ds.rowCount} 行，但未识别到「是否有效」列（valid / label / 有效…）。`
      : `Label set **${ds.name}** has ${ds.rowCount} rows, but no valid/label column detected.`
  }
  let yes = 0
  let no = 0
  let other = 0
  for (const r of ds.rows) {
    const v = (r[col] || '').trim().toLowerCase()
    if (/^(1|true|yes|y|有效|true_positive|tp)$/i.test(v)) yes++
    else if (/^(0|false|no|n|无效|误报|false_positive|fp)$/i.test(v)) no++
    else other++
  }
  return zh
    ? `人工标注列 **${col}**：有效 **${yes}**／无效（误报） **${no}**／其他 **${other}**（共 ${ds.rowCount}）。`
    : `Human label column **${col}**: valid **${yes}** / invalid (FP) **${no}** / other **${other}** (n=${ds.rowCount}).`
}

const VALUE_COLS =
  /^(value|val|metric[_\s-]?value|trigger[_\s-]?value|observed|actual|gap|bps|deviation|dev|depth|spread|premium)$/i
const THRESHOLD_COLS =
  /^(threshold|thresh|limit|cfg[_\s-]?threshold|config[_\s-]?threshold|配置阈值|阈值|门限)$/i

function toNum(v: string): number | null {
  const n = Number(String(v || '').replace(/,/g, ''))
  return Number.isFinite(n) ? n : null
}

function percentile(sorted: number[], p: number): number {
  if (!sorted.length) return NaN
  if (sorted.length === 1) return sorted[0]!
  const idx = (sorted.length - 1) * p
  const lo = Math.floor(idx)
  const hi = Math.ceil(idx)
  if (lo === hi) return sorted[lo]!
  const w = idx - lo
  return sorted[lo]! * (1 - w) + sorted[hi]! * w
}

function fmtNum(n: number): string {
  if (!Number.isFinite(n)) return '—'
  const a = Math.abs(n)
  if (a >= 1000) return n.toFixed(1)
  if (a >= 10) return n.toFixed(2)
  if (a >= 1) return n.toFixed(3)
  return n.toFixed(4)
}

function pickCol(columns: string[], re: RegExp): string | undefined {
  return columns.find((c) => re.test(c))
}

function collectNums(datasets: IngestedDataset[], colRe: RegExp): { col: string; values: number[] } | null {
  for (const ds of datasets) {
    const col = pickCol(ds.columns, colRe)
    if (!col) continue
    const values: number[] = []
    for (const r of ds.rows) {
      const n = toNum(r[col] || '')
      if (n != null) values.push(n)
    }
    if (values.length >= 2) return { col, values }
  }
  return null
}

type LabelStats = { col: string; valid: number; invalid: number; other: number; total: number }

function labelStats(datasets: IngestedDataset[]): LabelStats | null {
  for (const ds of datasets) {
    const col = pickCol(ds.columns, LABEL_VALID_COLS)
    if (!col) continue
    let valid = 0
    let invalid = 0
    let other = 0
    for (const r of ds.rows) {
      const v = (r[col] || '').trim().toLowerCase()
      if (/^(1|true|yes|y|有效|true_positive|tp)$/i.test(v)) valid++
      else if (/^(0|false|no|n|无效|误报|false_positive|fp)$/i.test(v)) invalid++
      else other++
    }
    if (valid + invalid + other > 0) {
      return { col, valid, invalid, other, total: valid + invalid + other }
    }
  }
  return null
}

/** Join log rows to label validity by alert/rule name when possible. */
function labeledValueSplit(
  logs: IngestedDataset[],
  labels: IngestedDataset[],
  valueCol: string,
): { tp: number[]; fp: number[] } {
  const tp: number[] = []
  const fp: number[] = []
  const labelMap = new Map<string, boolean>()
  for (const ds of labels) {
    const nameCol = pickCol(ds.columns, ALERT_NAME_COLS)
    const labCol = pickCol(ds.columns, LABEL_VALID_COLS)
    if (!nameCol || !labCol) continue
    for (const r of ds.rows) {
      const key = (r[nameCol] || '').trim().toLowerCase()
      if (!key) continue
      const v = (r[labCol] || '').trim().toLowerCase()
      if (/^(1|true|yes|y|有效|true_positive|tp)$/i.test(v)) labelMap.set(key, true)
      else if (/^(0|false|no|n|无效|误报|false_positive|fp)$/i.test(v)) labelMap.set(key, false)
    }
  }
  for (const ds of logs) {
    const nameCol = pickCol(ds.columns, ALERT_NAME_COLS)
    for (const r of ds.rows) {
      const n = toNum(r[valueCol] || '')
      if (n == null) continue
      const key = nameCol ? (r[nameCol] || '').trim().toLowerCase() : ''
      if (key && labelMap.has(key)) {
        if (labelMap.get(key)) tp.push(n)
        else fp.push(n)
      }
    }
  }
  return { tp, fp }
}

/**
 * Concrete 「优化阈值」bullets with how-to + data support.
 * Returned as a markdown-ish block (title + `-` bullets).
 */
export function buildThresholdOptimizeBullets(args: {
  logs: IngestedDataset[]
  underlying: IngestedDataset[]
  labels: IngestedDataset[]
  alertName: string
  lang: AppLang
}): string {
  const zh = args.lang !== 'en'
  const focus = args.alertName.trim()
    ? zh
      ? `告警「${args.alertName.trim()}」`
      : `alert “${args.alertName.trim()}”`
    : zh
      ? '全体告警'
      : 'all alerts'

  const bullets: string[] = []
  const valueHit = collectNums(args.logs.length ? args.logs : [...args.logs, ...args.underlying], VALUE_COLS)
  const threshHit = collectNums(
    [...args.logs, ...args.underlying],
    THRESHOLD_COLS,
  )
  const labs = labelStats(args.labels)

  if (!valueHit && !threshHit) {
    bullets.push(
      zh
        ? `**补齐字段后再调参** — 当前日志／底层中未识别到 \`value\`／\`threshold\` 列，无法给出数值阈值。**数据支持：** 可用列需包含 value/threshold（或 阈值／门限）。`
        : `**Backfill columns before tuning** — no \`value\`/\`threshold\` columns detected.**Data:** need value/threshold (or 阈值) fields.`,
    )
    bullets.push(
      zh
        ? `**临时动作** — 先按人工标注误报率收紧触发条件（若有标注）；否则导出含触发值与配置阈值的告警日志后重跑。`
        : `**Interim** — tighten via human FP labels if present; otherwise re-export logs with trigger value + config threshold and re-run.`,
    )
  } else {
    const values = valueHit?.values.slice().sort((a, b) => a - b) || []
    const thresholds = threshHit?.values.slice().sort((a, b) => a - b) || []
    const vCol = valueHit?.col
    const tCol = threshHit?.col
    const n = values.length
    const vMin = values[0]
    const vMax = values[values.length - 1]
    const vP50 = percentile(values, 0.5)
    const vP75 = percentile(values, 0.75)
    const vP90 = percentile(values, 0.9)
    const vP95 = percentile(values, 0.95)
    const tMed = thresholds.length ? percentile(thresholds, 0.5) : NaN
    const tMode = thresholds.length ? thresholds[Math.floor(thresholds.length / 2)]! : NaN

    if (values.length) {
      bullets.push(
        zh
          ? `**看触发值分布再定阈值** — 对 ${focus} 的触发值（列 \`${vCol}\`，n=${n}）先用分位数：P50=${fmtNum(vP50)}，P75=${fmtNum(vP75)}，P90=${fmtNum(vP90)}，P95=${fmtNum(vP95)}（min=${fmtNum(vMin!)}，max=${fmtNum(vMax!)}）。**数据支持：** 来自告警日志／底层数值列 \`${vCol}\`。`
          : `**Anchor on fire-value percentiles** — for ${focus}, column \`${vCol}\` (n=${n}): P50=${fmtNum(vP50)}, P75=${fmtNum(vP75)}, P90=${fmtNum(vP90)}, P95=${fmtNum(vP95)} (min=${fmtNum(vMin!)}, max=${fmtNum(vMax!)}).**Data:** numeric column \`${vCol}\` from logs/underlying.`,
      )
    }

    if (thresholds.length && values.length) {
      const thr = tMed
      const above = values.filter((v) => v >= thr).length
      const barely = values.filter((v) => v >= thr && v < thr * 1.05).length
      const barelyPct = Math.round((barely / Math.max(1, values.length)) * 100)
      const slack = values.map((v) => (v - thr) / Math.max(Math.abs(thr), 1e-9))
      const slackMed = percentile(slack.slice().sort((a, b) => a - b), 0.5)

      if (barelyPct >= 30 || slackMed < 0.08) {
        const suggest = fmtNum(vP75)
        bullets.push(
          zh
            ? `**上调阈值（过敏）** — 将配置阈值从约 **${fmtNum(thr)}**（列 \`${tCol}\` 中位）上调到约 **${suggest}**（触发值 P75），减少贴线误触发。**数据支持：** ${barely}/${values.length}（${barelyPct}%）次触发仅超出阈值 <5%；中位相对余量 ${(slackMed * 100).toFixed(1)}%。`
            : `**Raise threshold (too sensitive)** — move config ~**${fmtNum(thr)}** (median \`${tCol}\`) up to ~**${suggest}** (P75 of fire values).**Data:** ${barely}/${values.length} (${barelyPct}%) fires within <5% of threshold; median relative slack ${(slackMed * 100).toFixed(1)}%.`,
        )
      } else if (slackMed > 0.5 && above === values.length) {
        const suggest = fmtNum(Math.max(thr, vP50))
        bullets.push(
          zh
            ? `**核对是否过宽** — 当前阈值约 **${fmtNum(thr)}**，但触发值中位余量 ${(slackMed * 100).toFixed(0)}%，多数事件远超门限；若漏报可接受可维持，否则可试探收到 **${suggest}**（P50）并观察召回。**数据支持：** 阈值列 \`${tCol}\` n=${thresholds.length}；触发值相对余量中位 ${(slackMed * 100).toFixed(1)}%。`
            : `**Check if too loose** — threshold ~**${fmtNum(thr)}** but median slack ${(slackMed * 100).toFixed(0)}%; keep if misses OK, else trial **${suggest}** (P50) and watch recall.**Data:** \`${tCol}\` n=${thresholds.length}; median relative slack ${(slackMed * 100).toFixed(1)}%.`,
        )
      } else {
        bullets.push(
          zh
            ? `**阈值与触发值基本匹配** — 配置中位阈值 **${fmtNum(thr)}**（\`${tCol}\`）相对触发值余量中位 ${(slackMed * 100).toFixed(1)}%；可微调 ±5–10% 做 A/B。**数据支持：** 触发值 n=${values.length}，阈值样本 n=${thresholds.length}。`
            : `**Threshold roughly aligned** — median config **${fmtNum(thr)}** (\`${tCol}\`) vs fire values; median slack ${(slackMed * 100).toFixed(1)}%; A/B ±5–10%.**Data:** values n=${values.length}, threshold samples n=${thresholds.length}.`,
        )
      }
      void tMode
    } else if (values.length && !thresholds.length) {
      bullets.push(
        zh
          ? `**写入明确配置阈值** — 日志仅有触发值、无阈值列；建议后管将阈值设为 **${fmtNum(vP90)}**（P90）作初值，再按误报／漏报回调。**数据支持：** 仅 \`${vCol}\` 可算分位；缺 threshold／阈值 列。`
          : `**Set an explicit config threshold** — only fire values present; start admin threshold at **${fmtNum(vP90)}** (P90), then tune on FP/FN.**Data:** \`${vCol}\` percentiles only; no threshold column.`,
      )
    }

    if (labs && labs.total > 0) {
      const fpRate = labs.invalid / Math.max(1, labs.valid + labs.invalid)
      const fpPct = Math.round(fpRate * 100)
      if (valueHit) {
        const { tp, fp } = labeledValueSplit(args.logs, args.labels, valueHit.col)
        const tpS = tp.slice().sort((a, b) => a - b)
        const fpS = fp.slice().sort((a, b) => a - b)
        if (tpS.length >= 2 && fpS.length >= 1) {
          const cut = percentile(fpS, 0.9)
          const tpP10 = percentile(tpS, 0.1)
          const tpP25 = percentile(tpS, 0.25)
          const rawSuggest = cut <= tpP25 ? (cut + tpP25) / 2 : Math.max(cut, tpP10)
          const suggest = fmtNum(rawSuggest)
          bullets.push(
            zh
              ? `**按有效／误报分离阈值** — 建议阈值设为 **${suggest}**（优先抬过误报团簇 P90=${fmtNum(cut)}，并参考有效值 P10=${fmtNum(tpP10)}／P25=${fmtNum(tpP25)}）。**数据支持：** 标注列 \`${labs.col}\` 有效 ${labs.valid}／误报 ${labs.invalid}（误报率 ${fpPct}%）；误报触发值 n=${fpS.length}；有效触发值 n=${tpS.length}。`
              : `**Separate TP/FP with the cut** — set threshold to **${suggest}** (clear FP cluster P90=${fmtNum(cut)}; TP P10=${fmtNum(tpP10)} / P25=${fmtNum(tpP25)}).**Data:** labels \`${labs.col}\` valid ${labs.valid} / FP ${labs.invalid} (FP rate ${fpPct}%); FP values n=${fpS.length}; TP n=${tpS.length}.`,
          )
        } else {
          bullets.push(
            zh
              ? `**结合误报率收紧** — 人工标注误报率 **${fpPct}%**（有效 ${labs.valid}／误报 ${labs.invalid}，列 \`${labs.col}\`）。若 >30%，将阈值至少上调到触发值 **P75=${fmtNum(vP75)}** 后再复盘。**数据支持：** 标注样本 n=${labs.total}；触发值 P75=${fmtNum(vP75)}。`
              : `**Tighten using FP rate** — human FP rate **${fpPct}%** (valid ${labs.valid} / FP ${labs.invalid}, col \`${labs.col}\`). If >30%, raise at least to fire-value **P75=${fmtNum(vP75)}** then re-review.**Data:** labels n=${labs.total}; value P75=${fmtNum(vP75)}.`,
          )
        }
      } else {
        bullets.push(
          zh
            ? `**按误报率定性调参** — 标注误报率 **${fpPct}%**（\`${labs.col}\`：有效 ${labs.valid}／误报 ${labs.invalid}）。缺触发值列时，先对误报主导规则统一上调 10–20% 配置阈值。**数据支持：** 仅标注集 n=${labs.total}。`
            : `**Qualitative tighten from FP rate** — FP **${fpPct}%** (\`${labs.col}\`: valid ${labs.valid} / FP ${labs.invalid}). Without value column, raise config 10–20% on FP-heavy rules.**Data:** labels only n=${labs.total}.`,
        )
      }
    } else {
      bullets.push(
        zh
          ? `**补人工标注以验证** — 尚无「是否有效」标注；上述分位建议为暂定。标注 ≥30 条后再用有效／误报分布锁定阈值。**数据支持：** 人工标注槽为空或缺少 valid/有效 列。`
          : `**Add human labels to validate** — no validity labels yet; percentile suggestions are provisional. Label ≥30 rows then lock via TP/FP split.**Data:** human-label slot empty or missing valid column.`,
      )
    }

    if (args.underlying.some((d) => d.rowCount > 0) && values.length) {
      const uVal = collectNums(args.underlying, VALUE_COLS)
      if (uVal && uVal.values.length >= 5) {
        const uSorted = uVal.values.slice().sort((a, b) => a - b)
        const uP99 = percentile(uSorted, 0.99)
        bullets.push(
          zh
            ? `**与底层分布对齐** — 底层列 \`${uVal.col}\` P99=${fmtNum(uP99)}（n=${uVal.values.length}）。若告警阈值远低于底层 P99，易在正常噪声带误报；建议阈值 ≥ max(告警触发 P75, 底层 P99×0.9)。**数据支持：** 底层 \`${uVal.col}\` vs 告警触发 \`${vCol}\`。`
            : `**Align with underlying distribution** — underlying \`${uVal.col}\` P99=${fmtNum(uP99)} (n=${uVal.values.length}). Thresholds far below underlying P99 false-fire in noise; prefer ≥ max(alert P75, underlying P99×0.9).**Data:** underlying \`${uVal.col}\` vs alert \`${vCol}\`.`,
        )
      }
    }

    bullets.push(
      zh
        ? `**落地步骤** — ① 在后管把该规则阈值改为建议值；② 灰度 24–72h；③ 对比告警量、误报率、漏报投诉；④ 有回归则回滚并记录。**数据支持：** 变更前后各用同一套日志＋标注口径复跑本页。`
        : `**Rollout** — ① set admin threshold to the suggested value; ② canary 24–72h; ③ compare volume / FP / miss complaints; ④ roll back if regresses.**Data:** re-run this page with the same log+label schema before/after.`,
    )
  }

  const title = zh ? `### 优化阈值（${focus}）` : `### Optimize thresholds (${focus})`
  return [title, ...bullets.map((b) => `- ${b}`)].join('\n')
}

function directionGuidance(
  id: OptimizeDirectionId,
  zh: boolean,
  ctx: {
    hasUnderlying: boolean
    hasLogs: boolean
    hasLabels: boolean
    alertName: string
    logs: IngestedDataset[]
    underlying: IngestedDataset[]
    labels: IngestedDataset[]
    lang: AppLang
  },
): string {
  const focus = ctx.alertName
    ? zh
      ? `针对告警「${ctx.alertName}」`
      : `For alert “${ctx.alertName}”`
    : zh
      ? '在全体告警范围'
      : 'Across all alerts'
  switch (id) {
    case 'threshold':
      return buildThresholdOptimizeBullets({
        logs: ctx.logs,
        underlying: ctx.underlying,
        labels: ctx.labels,
        alertName: ctx.alertName,
        lang: ctx.lang,
      })
    case 'window':
      return zh
        ? `${focus}：评估观察窗口是否导致漏报（窗口过短）或粘滞告警（窗口过长）；建议用事件间距分布重估窗口。`
        : `${focus}: check if the observation window causes misses (too short) or sticky alerts (too long); re-estimate from inter-event gaps.`
    case 'scan_freq':
      return zh
        ? `${focus}：对比底层采样频率与扫描频率；若底层变化快于扫描，建议提高扫描或改事件驱动；反之可降频减噪。`
        : `${focus}: compare underlying sample rate vs scan cadence; raise scan / go event-driven if series moves faster; else lower cadence to cut noise.`
    case 'unmonitored':
      return zh
        ? `${focus}：在底层字段中找告警日志未覆盖的异常形态（长尾尖刺、单源失效、费率突变等），输出「建议新增监控」清单。`
        : `${focus}: find underlying anomalies not covered by alert logs (tail spikes, single-source loss, funding jumps) and list “suggested new monitors”.`
    case 'false_positive':
      return zh
        ? `${focus}：${ctx.hasLabels ? '用人工标注直接算精确率／误报率' : '无标注时用短时重复触发与自愈回落作误报代理'}，优先收紧误报主导的规则。`
        : `${focus}: ${ctx.hasLabels ? 'compute precision/FP from labels' : 'proxy FP via short burst+self-heal without labels'}; tighten FP-dominated rules first.`
    case 'coverage':
      return zh
        ? `${focus}：对照底层风险维度与现有告警规则覆盖，标出缺口（品种／时段／源／指标）。`
        : `${focus}: map underlying risk dimensions vs current rules; mark coverage gaps (symbol / session / source / metric).`
    default:
      return ''
  }
}

function profileDatasets(
  datasets: IngestedDataset[],
  zh: boolean,
): { readback: string[]; dataIssues: string[] } {
  const readback: string[] = []
  const dataIssues: string[] = []
  for (const ds of datasets) {
    const slot = ds.slot ? slotLabel(ds.slot, zh ? 'zh-Hans' : 'en') : null
    const profiles = profileColumns(ds)
    readback.push(
      zh
        ? `${slot ? `【${slot}】` : ''}数据集 **${ds.name}**（${ds.kind} · ${ds.sourceLabel}）：**${ds.rowCount}** 行 × **${ds.columns.length}** 列；列：${ds.columns.slice(0, 12).join(', ')}${ds.columns.length > 12 ? '…' : ''}`
        : `${slot ? `[${slot}] ` : ''}Dataset **${ds.name}** (${ds.kind} · ${ds.sourceLabel}): **${ds.rowCount}** rows × **${ds.columns.length}** cols; columns: ${ds.columns.slice(0, 12).join(', ')}${ds.columns.length > 12 ? '…' : ''}`,
    )
    for (const p of profiles.slice(0, 8)) {
      if (p.empty > 0) {
        const pct = Math.round((p.empty / Math.max(1, p.empty + p.nonEmpty)) * 100)
        if (pct >= 20) {
          dataIssues.push(
            zh
              ? `${ds.name}.${p.name} 空值约 **${pct}%**（${p.empty}/${p.empty + p.nonEmpty}）`
              : `${ds.name}.${p.name} ~**${pct}%** empty (${p.empty}/${p.empty + p.nonEmpty})`,
          )
        }
      }
    }
    for (const issue of ds.issues) dataIssues.push(`${ds.name}: ${issue}`)
  }
  return { readback, dataIssues }
}

function buildReport(args: {
  zh: boolean
  title: string
  readback: string[]
  charts: ChartSpec[]
  answer: string
  dataIssues: string[]
  assumptions: string[]
  preprocessNotes?: string[]
  optimizeSuggestions?: string[]
  pathSteps?: string[]
}): string {
  const { zh } = args
  return [
    `# ${args.title}`,
    '',
    ...(args.pathSteps?.length
      ? [zh ? '## 排查路径' : '## Investigation path', ...args.pathSteps.map((x) => `- ${x}`), '']
      : []),
    zh ? '## 数据预处理（Agent）' : '## Data preprocessing (agent)',
    ...(args.preprocessNotes?.length
      ? args.preprocessNotes.map((x) => (x.startsWith('-') || x.startsWith('**') ? x : `- ${x}`))
      : [zh ? '- 未触发' : '- none']),
    '',
    zh ? '## 我读到了什么' : '## What I read',
    ...args.readback.map((x) => `- ${x}`),
    '',
    zh ? '## 图表' : '## Charts',
    args.charts.length
      ? args.charts.map((c) => `- ${c.title}: ${c.labels.length} points (${c.kind})`).join('\n')
      : zh
        ? '- （无可绘制数值／类别列）'
        : '- (no plottable numeric/category columns)',
    '',
    zh ? '## 分析结论' : '## Answer',
    args.answer,
    '',
    zh ? '## 优化建议' : '## Optimization suggestions',
    ...(args.optimizeSuggestions?.length
      ? args.optimizeSuggestions.map((x) => (x.startsWith('-') || x.startsWith('**') ? `- ${x.replace(/^-+\s*/, '')}` : `- ${x}`))
      : [zh ? '- （暂无）' : '- (none)']),
    '',
    zh ? '## 数据问题' : '## Data issues',
    ...(args.dataIssues.length ? args.dataIssues.map((x) => `- ${x}`) : [zh ? '- 无' : '- none']),
    '',
    zh ? '## 假设' : '## Assumptions',
    ...args.assumptions.map((x) => `- ${x}`),
    '',
    zh ? `生成时间：${new Date().toISOString()}` : `Generated: ${new Date().toISOString()}`,
  ].join('\n')
}

/** 通用分析 — free-form CSV/API + question. */
export function analyzeLocally(args: {
  datasets: IngestedDataset[]
  question: string
  lang: AppLang
}): AnalysisResult {
  const zh = args.lang !== 'en'
  const { readback, dataIssues } = profileDatasets(args.datasets, zh)
  if (!args.datasets.length) {
    dataIssues.push(zh ? '未提供任何 CSV 或 API 数据。' : 'No CSV or API data provided.')
  }

  const { preprocessNotes, optimizeSuggestions } = formatPreprocessNotes(args.datasets, args.lang)
  const charts = buildCharts(args.datasets, args.lang)
  const assumptions: string[] = [
    zh
      ? 'CSV 首行视为表头；数值列按可解析数字统计；API JSON 优先取 data/rows/items 等数组字段。'
      : 'CSV first row is treated as header; numeric stats use parseable numbers; JSON prefers data/rows/items arrays.',
    zh
      ? '预处理 Agent 对每一行做全量扫描（min/max/P50/P90/P99），仅把 RAM 工作集做水库抽样供图表／推理。'
      : 'Preprocess agent full-scans every row (min/max/P50/P90/P99); only the RAM working set is reservoir-sampled for charts/reasoning.',
    zh
      ? '图表最多画 24 点／10 类；分位数来自全量扫描的数值水库估计。'
      : 'Charts draw ≤24 points / ≤10 categories; percentiles are estimated from the full-scan numeric reservoir.',
  ]
  if (!args.question.trim()) {
    assumptions.push(
      zh ? '未提供具体问题 — 给出数据概览与明显质量问题。' : 'No question provided — overview + data-quality notes only.',
    )
  }

  const q = args.question.trim()
  const rawRows = args.datasets.reduce(
    (n, d) => n + (d.preprocess?.originalRowCount || d.rowCount),
    0,
  )
  const workRows = args.datasets.reduce((n, d) => n + d.rowCount, 0)
  const answerParts: string[] = []
  if (q) {
    answerParts.push(
      zh
        ? `针对问题「${q.slice(0, 200)}」：基于 **${args.datasets.length}** 个数据集（原始约 **${rawRows.toLocaleString()}** 行 → 工作集 **${workRows.toLocaleString()}** 行）完成审阅。`
        : `For “${q.slice(0, 200)}”: reviewed **${args.datasets.length}** dataset(s) (raw ~**${rawRows.toLocaleString()}** rows → working set **${workRows.toLocaleString()}**).`,
    )
  } else {
    answerParts.push(
      zh
        ? '已完成摄入、预处理与画像。请补充具体分析问题以得到更定向的结论。'
        : 'Ingest + preprocess + profiling complete. Add a concrete question for a directed conclusion.',
    )
  }

  answerParts.push(
    zh
      ? '**预处理说明：** 见下方「数据预处理（Agent）」——若触发了抽样／分位数汇总，结论基于工作集 + 扫描窗口统计，并已据此给出优化建议。'
      : '**Preprocess:** see “Data preprocessing (agent)” below — if sampling/percentile summaries ran, conclusions use the working set + scan-window stats, with optimization suggestions derived from them.',
  )

  const blob = [
    q,
    ...args.datasets.flatMap((d) => d.columns),
    ...args.datasets.flatMap((d) => d.rows.slice(0, 20).flatMap((r) => Object.values(r))),
  ]
    .join('\n')
    .toLowerCase()

  if (/alert|告警|报警|阈值|threshold|severity|p0|p1/.test(blob)) {
    answerParts.push(
      zh
        ? '数据中出现告警／阈值相关字段。建议核对：触发条件是否过宽、是否与后管配置一致、是否存在重复告警或时钟漂移。'
        : 'Alert/threshold-like fields are present. Check: trigger width, admin-config alignment, duplicate fires, and clock skew.',
    )
  }
  if (/depth|深度|spread|价差|mark|index|funding/.test(blob)) {
    answerParts.push(
      zh
        ? '见到盘口／指数／资金费率类字段 — 分析时应同时看绝对阈值与相对波动（相对自身均值／友商）。'
        : 'Book/index/funding-like fields found — prefer relative (vs own mean / peers) alongside absolute thresholds.',
    )
  }
  if (dataIssues.length) {
    answerParts.push(
      zh
        ? '在修复下方 **数据问题** 之前，结论应标为暂定。'
        : 'Conclusions are provisional until the **data issues** below are addressed.',
    )
  } else {
    answerParts.push(
      zh
        ? '未发现严重空值／结构问题；可在图表与分位数建议上进一步细化。'
        : 'No severe emptiness/structure issues; charts and percentile suggestions can support a deeper follow-up.',
    )
  }

  const answer = answerParts.join('\n\n')
  return localizeAnalysisResult(args.lang, {
    readback,
    charts,
    answer,
    dataIssues,
    assumptions,
    preprocessNotes,
    optimizeSuggestions,
    reportMarkdown: buildReport({
      zh,
      title: zh ? '通用分析报告' : 'General analysis report',
      readback,
      charts,
      answer,
      dataIssues,
      assumptions,
      preprocessNotes,
      optimizeSuggestions,
    }),
  })
}

/** Infer slot-like buckets from free-form tables (purpose / legacy slot tag). */
function bucketDatasetsByPurpose(
  datasets: IngestedDataset[],
  lang: AppLang,
): {
  underlying: IngestedDataset[]
  alert_logs: IngestedDataset[]
  human_labels: IngestedDataset[]
  other: IngestedDataset[]
} {
  const underlying: IngestedDataset[] = []
  const alert_logs: IngestedDataset[] = []
  const human_labels: IngestedDataset[] = []
  const other: IngestedDataset[] = []
  for (const d of datasets) {
    if (d.slot === 'underlying') {
      underlying.push(d)
      continue
    }
    if (d.slot === 'alert_logs') {
      alert_logs.push(d)
      continue
    }
    if (d.slot === 'human_labels') {
      human_labels.push(d)
      continue
    }
    const { kind } = inferTablePurpose(d.columns, d.name, lang)
    if (kind === 'underlying' || kind === 'time_series') underlying.push(d)
    else if (kind === 'alert_logs') alert_logs.push(d)
    else if (kind === 'human_labels') human_labels.push(d)
    else other.push(d)
  }
  return { underlying, alert_logs, human_labels, other }
}

/** 告警优化 — free-form CSV/API + optional alert name + multi-select directions. */
export function analyzeAlertOptimize(args: {
  datasets: IngestedDataset[]
  alertName: string
  directions: OptimizeDirectionId[]
  notes: string
  lang: AppLang
}): AnalysisResult {
  const zh = args.lang !== 'en'
  const scoped = filterByAlertName(args.datasets, args.alertName)
  const tableProfiles = buildDatasetTableProfiles(scoped, args.lang)
  const { readback: baseReadback, dataIssues } = profileDatasets(scoped, zh)
  const readback = [
    ...tableProfiles.flatMap((p) => p.summaryLines),
    ...baseReadback,
  ]

  const bySlot = bucketDatasetsByPurpose(scoped, args.lang)
  // Untagged generic tables still participate in threshold math via "other".
  const hasUnderlying =
    bySlot.underlying.some((d) => d.rowCount > 0) || bySlot.other.some((d) => d.rowCount > 0)
  const hasLogs = bySlot.alert_logs.some((d) => d.rowCount > 0)
  const hasLabels = bySlot.human_labels.some((d) => d.rowCount > 0)

  if (!scoped.some((d) => d.rowCount > 0)) {
    dataIssues.push(zh ? '未提供任何可用数据行。' : 'No usable data rows provided.')
  }

  for (const ds of bySlot.human_labels) {
    const s = summarizeLabels(ds, zh)
    if (s) readback.push(s)
  }

  const { preprocessNotes, optimizeSuggestions } = formatPreprocessNotes(scoped, args.lang)
  const charts = buildCharts(scoped, args.lang)
  const dirs =
    args.directions.length > 0
      ? args.directions
      : (['threshold', 'false_positive'] as OptimizeDirectionId[])

  const pathSteps = zh
    ? [
        '摄入：任意 CSV／API（可多表）',
        '自动画像：表头／用途／行数／容量／缺失',
        '检索工具：按表头与特征生成条件并过滤',
        '预处理 Agent：巨型数据 → 抽样 + min/max/P50/P90/P99',
        args.alertName ? `锁定告警名称：${args.alertName}` : '未指定告警名称 — 按全体规则汇总',
        `选定优化方向：${dirs.map((d) => directionLabel(d, args.lang)).join('、')}`,
        '按方向输出建议',
      ]
    : [
        'Ingest: any CSV / API (multi-table OK)',
        'Auto profile: headers / purpose / rows / capacity / missing',
        'Retrieve tool: conditions from headers + features',
        'Preprocess agent: giant data → sample + min/max/P50/P90/P99',
        args.alertName ? `Focus alert: ${args.alertName}` : 'No alert name — aggregate across rules',
        `Directions: ${dirs.map((d) => directionLabel(d, 'en')).join(', ')}`,
        'Emit direction recommendations',
      ]

  const assumptions: string[] = [
    zh
      ? '任意 CSV／API 均可摄入（可多表）；表用途由列名自动推断，无需按固定栏位上传。'
      : 'Any CSV/API tables are accepted (multi-table OK); purpose is inferred from headers — no fixed upload slots.',
    zh
      ? '告警名称按下拉所选过滤（匹配 alert/rule/告警名 等列）；未选则分析全体。'
      : 'Alert name filters rows via alert/rule/name columns when set; otherwise all rows are used.',
    zh
      ? '未勾选优化方向时，默认按「优化阈值 + 降低误报」路径执行。'
      : 'If no directions are checked, default path is threshold + false-positive reduction.',
    zh
      ? '每一行都参与预处理扫描；分位数来自全量扫描水库，行级推理用工作集样本。'
      : 'Every row participates in the preprocess scan; percentiles come from the full-scan reservoir, row-level reasoning uses the working-set sample.',
  ]

  const logs = bySlot.alert_logs.length ? bySlot.alert_logs : bySlot.other
  const underlying = bySlot.underlying.length ? bySlot.underlying : bySlot.other
  const ctx = {
    hasUnderlying,
    hasLogs: hasLogs || bySlot.other.some((d) => d.rowCount > 0),
    hasLabels,
    alertName: args.alertName.trim(),
    logs,
    underlying,
    labels: bySlot.human_labels,
    lang: args.lang,
  }
  const rawRows = scoped.reduce((n, d) => n + (d.preprocess?.originalRowCount || d.rowCount), 0)
  const workRows = scoped.reduce((n, d) => n + d.rowCount, 0)
  const answerParts: string[] = [
    zh
      ? `按排查路径完成告警优化审阅（有效集 **${scoped.filter((d) => d.rowCount).length}**；原始约 **${rawRows.toLocaleString()}** 行 → 工作集 **${workRows.toLocaleString()}** 行）。`
      : `Completed alert-optimize review (**${scoped.filter((d) => d.rowCount).length}** active sets; raw ~**${rawRows.toLocaleString()}** → working set **${workRows.toLocaleString()}** rows).`,
  ]
  answerParts.push(
    zh
      ? '**表画像：** 见上方「表头／用途／行数／容量／缺失」；检索条件可在分析前收窄行集。'
      : '**Table profile:** see headers/purpose/rows/capacity/missing above; retrieve conditions can narrow rows before analysis.',
  )
  answerParts.push(
    zh
      ? '**预处理说明：** 见「数据预处理（Agent）」；阈值／误报建议会结合扫描得到的分位数与抽样行。'
      : '**Preprocess:** see “Data preprocessing (agent)”; threshold/FP suggestions incorporate scan-window percentiles and sampled rows.',
  )
  if (args.notes.trim()) {
    answerParts.push(
      zh
        ? `附加说明：「${args.notes.trim().slice(0, 240)}」`
        : `Operator notes: “${args.notes.trim().slice(0, 240)}”`,
    )
  }
  for (const id of dirs) {
    answerParts.push(directionGuidance(id, zh, ctx))
  }

  const answer = answerParts.join('\n\n')
  return localizeAnalysisResult(args.lang, {
    readback,
    charts,
    answer,
    dataIssues,
    assumptions,
    preprocessNotes,
    optimizeSuggestions,
    reportMarkdown: buildReport({
      zh,
      title: zh ? '告警优化分析报告' : 'Alert optimization report',
      readback,
      charts,
      answer,
      dataIssues,
      assumptions,
      preprocessNotes,
      optimizeSuggestions,
      pathSteps,
    }),
  })
}

export function initialStatusSteps(
  lang: AppLang,
  mode: DeskMode = 'general',
): StatusStep[] {
  const zh = lang !== 'en'
  // Shared path: ingest → profile → optional retrieve → grounded Q&A
  void mode
  const steps: StatusStep[] = [
    { id: 'ingest', label: zh ? '1. 摄入 CSV／API 数据' : '1. Ingest CSV / API data', state: 'pending' },
    {
      id: 'profile',
      label: zh ? '2. 自动画像（表头／用途／容量／缺失）' : '2. Auto profile (headers / purpose / capacity / missing)',
      state: 'pending',
    },
    {
      id: 'retrieve',
      label: zh ? '3. 检索过滤（可跳过）' : '3. Retrieve filters (skippable)',
      state: 'pending',
    },
    {
      id: 'question',
      label: zh ? '4. 就已上传数据提问' : '4. Ask about uploaded data',
      state: 'pending',
    },
    {
      id: 'draft',
      label: zh ? '5. 作答并生成报告' : '5. Answer and build the report',
      state: 'pending',
    },
  ]
  return steps.map((s) => ({ ...s, label: aoNormalize(lang, s.label) }))
}

const META_QUESTION =
  /表头|欄位|字段|列名|行数|行數|多少\s*行|有几行|有幾行|容量|缺失|空值|用途|这张表|這張表|数据表|數據表|header|columns?|row\s*count|how many rows|missing|null\s*rate|empty\s*rate|purpose|schema|profile|summary|概览|概覽|字段统计|欄位統計|分布|列分布/i

export type AoQuestionId =
  | 'threshold_real_risk'
  | 'quote_depth_anomaly'
  | 'mm_quality'
  | 'fp_check'
  | 'table_overview'

export type AoSuggestedQuestion = {
  id: AoQuestionId
  /** Short chip label shown before the user types. */
  label: string
  /** Full question filled into the ask box / sent on select. */
  question: string
  /** Default report template for this preset question. */
  templateId: AoReportTemplateId
  /** One-line blurb: which report this question opens. */
  templateBlurb: string
}

/** Preset question → base report template (before follow-up customization). */
export const AO_QUESTION_TEMPLATE: Record<AoQuestionId, AoReportTemplateId> = {
  threshold_real_risk: 'threshold_optimize',
  quote_depth_anomaly: 'quote_depth',
  mm_quality: 'mm_quality',
  fp_check: 'false_positive',
  table_overview: 'data_profile',
}

export function aoQuestionTemplateBlurb(id: AoQuestionId, lang: AppLang): string {
  const tid = AO_QUESTION_TEMPLATE[id]
  const name = aoReportTemplateLabel(tid, lang)
  return aoCopy(
    lang,
    `Report template: ${name}`,
    `对应报告模板：${name}`,
  )
}

/**
 * Common questions shown before free-form ask — grounded on uploaded headers when present.
 * Each preset maps to a report template; follow-ups customize that template later.
 */
export function buildSuggestedQuestions(
  datasets: IngestedDataset[],
  lang: AppLang,
): AoSuggestedQuestion[] {
  const zh = lang !== 'en'
  if (!datasets.length) return []

  const cols = [...new Set(datasets.flatMap((d) => d.columns))]
  const purposes = new Set(
    datasets.map((d) => inferTablePurpose(d.columns, d.name, lang).kind),
  )
  const alertCol =
    pickCol(cols, ALERT_NAME_COLS) ||
    pickCol(cols, /alert|rule|告警|规则/i)
  const thrCol = pickCol(cols, /threshold|阈值|閥值|门限|門限/i)
  const valCol = pickCol(cols, VALUE_COL) || pickCol(cols, /trigger|value|bps|gap|metric/i)
  const labelCol = pickCol(cols, LABEL_VALID_COLS) || pickCol(cols, BOOLISH_COL)
  const depthCol = pickCol(cols, /depth|深度/i)
  const spreadCol = pickCol(cols, /spread|价差|價差|quote|报价|報價|bid|ask/i)
  const timeCol = pickCol(cols, TIME_COL)
  const headerHint = cols.slice(0, 6).join('、')

  const out: AoSuggestedQuestion[] = []

  out.push({
    id: 'threshold_real_risk',
    templateId: 'threshold_optimize',
    templateBlurb: aoQuestionTemplateBlurb('threshold_real_risk', lang),
    label: zh ? '告警阈值优化' : 'Alert threshold',
    question: zh
      ? [
          '【告警阈值优化】根据已上传表（表头：',
          headerHint,
          '），我设置的阈值有没有捕捉到真实风险？',
          thrCol ? `请对照列 \`${thrCol}\`` : '',
          valCol ? ` 与触发／观测列 \`${valCol}\`` : '',
          alertCol ? `，按 \`${alertCol}\` 分组` : '',
          labelCol ? `，并结合标注列 \`${labelCol}\`` : '',
          ' 说明阈值是否过紧／过松，依据表内数据回答，勿编造。',
        ].join('')
      : [
          '[Alert threshold] Using the uploaded tables (headers: ',
          cols.slice(0, 6).join(', '),
          '), did my configured threshold catch real risk?',
          thrCol ? ` Compare \`${thrCol}\`` : '',
          valCol ? ` vs fire/observed \`${valCol}\`` : '',
          alertCol ? `, group by \`${alertCol}\`` : '',
          labelCol ? `, with labels in \`${labelCol}\`` : '',
          '. Answer only from the data; do not invent.',
        ].join(''),
  })

  out.push({
    id: 'quote_depth_anomaly',
    templateId: 'quote_depth',
    templateBlurb: aoQuestionTemplateBlurb('quote_depth_anomaly', lang),
    label: zh ? '报价／深度异常' : 'Quote / depth anomaly',
    question: zh
      ? [
          '【报价／深度异常】请用已上传的历史数据发现异常点：',
          depthCol ? `深度相关列 \`${depthCol}\`` : '深度／盘口相关字段',
          spreadCol ? `、报价／价差列 \`${spreadCol}\`` : valCol ? `、数值列 \`${valCol}\`` : '',
          timeCol ? `，按时间列 \`${timeCol}\` 看尖刺／断点／离群` : '，找出尖刺、断点或离群值',
          '。只依据表内行回答，列出可核对的异常样本。',
        ].join('')
      : [
          '[Quote / depth anomaly] Find anomaly points in the uploaded history: ',
          depthCol ? `depth column \`${depthCol}\`` : 'depth / book fields',
          spreadCol ? `, quote/spread \`${spreadCol}\`` : valCol ? `, numeric \`${valCol}\`` : '',
          timeCol ? `, using time \`${timeCol}\` for spikes/gaps/outliers` : ' — spikes, gaps, outliers',
          '. Cite rows from the table only; do not invent.',
        ].join(''),
  })

  out.push({
    id: 'mm_quality',
    templateId: 'mm_quality',
    templateBlurb: aoQuestionTemplateBlurb('mm_quality', lang),
    label: zh ? '做市质量达标？' : 'MM quality OK?',
    question: zh
      ? [
          '【做市质量】根据已上传数据，做市质量有没有达标？',
          '请结合表头 ',
          headerHint,
          ' 中与价差／深度／报价／有效性相关的列',
          spreadCol ? `（如 \`${spreadCol}\`` : '',
          depthCol ? `${spreadCol ? '、' : '（如 '}\`${depthCol}\`` : '',
          spreadCol || depthCol ? '）' : '',
          labelCol ? `，以及标注 \`${labelCol}\`` : '',
          '，用表内统计说明是否达标；缺列则明确说缺什么，勿编造。',
        ].join('')
      : [
          '[Market-making quality] Based on the uploaded data, is MM quality on target? ',
          'Use headers ',
          cols.slice(0, 6).join(', '),
          ' (spread/depth/quote/validity)',
          spreadCol ? ` e.g. \`${spreadCol}\`` : '',
          depthCol ? `, \`${depthCol}\`` : '',
          labelCol ? `, labels \`${labelCol}\`` : '',
          '. State gaps explicitly; do not invent metrics.',
        ].join(''),
  })

  // Always offer FP check — still useful without an explicit label column.
  out.push({
    id: 'fp_check',
    templateId: 'false_positive',
    templateBlurb: aoQuestionTemplateBlurb('fp_check', lang),
    label: zh ? '误报／有效核对' : 'FP / valid check',
    question: zh
      ? `结合标注列${labelCol ? ` \`${labelCol}\`` : '（若有）'}与告警字段${alertCol ? ` \`${alertCol}\`` : ''}，当前误报与有效告警各占多少？阈值是否需要上调？只依据上传表回答。`
      : `Using labels${labelCol ? ` \`${labelCol}\`` : ' (if any)'} and alert fields${alertCol ? ` \`${alertCol}\`` : ''}, what are FP vs valid shares, and should thresholds rise? Answer from uploaded tables only.`,
  })

  out.push({
    id: 'table_overview',
    templateId: 'data_profile',
    templateBlurb: aoQuestionTemplateBlurb('table_overview', lang),
    label: zh ? '表头／缺失概览' : 'Headers / missing',
    question: zh
      ? '这张表的表头有哪些？用途是什么？行数与缺失最多的列分别是什么？'
      : 'What are the headers and purpose of this table? Row count and columns with the most missing values?',
  })

  void purposes
  return out.map((q) => ({
    ...q,
    label: aoNormalize(lang, q.label),
    question: aoNormalize(lang, q.question),
    templateBlurb: aoNormalize(lang, q.templateBlurb),
  }))
}

/** Detect follow-up themes so the report can be customized (not a rigid template dump). */
export type AoFollowUpTheme =
  | 'threshold'
  | 'false_positive'
  | 'quote_depth'
  | 'mm_quality'
  | 'coverage'
  | 'data_profile'
  | 'window_scan'

export function deriveFollowUpThemes(followUps: AoFollowUpTurn[]): AoFollowUpTheme[] {
  const blob = followUps
    .filter((t) => t.role === 'user')
    .map((t) => t.content)
    .join('\n')
  if (!blob.trim()) return []
  const themes: AoFollowUpTheme[] = []
  if (/阈值|閥值|threshold|过紧|过松|過緊|過鬆|p50|p90|分位/.test(blob)) themes.push('threshold')
  if (/误报|誤報|false\s*positive|\bfp\b|有效告警|标注|標註|valid/.test(blob)) {
    themes.push('false_positive')
  }
  if (/深度|价差|價差|报价|報價|spread|depth|盘口|盤口|尖刺|离群|離群/.test(blob)) {
    themes.push('quote_depth')
  }
  if (/做市|mm\b|market\s*mak|质量|質量|达标|達標/.test(blob)) themes.push('mm_quality')
  if (/覆盖|覆蓋|未监控|未監控|漏报|漏報|coverage/.test(blob)) themes.push('coverage')
  if (/表头|表頭|缺失|空值|行数|行數|用途|header|missing|schema/.test(blob)) {
    themes.push('data_profile')
  }
  if (/窗口|window|扫描|掃描|scan\s*freq|频率|頻率/.test(blob)) themes.push('window_scan')
  return [...new Set(themes)]
}

export function followUpThemeLabel(theme: AoFollowUpTheme, lang: AppLang): string {
  switch (theme) {
    case 'threshold':
      return aoCopy(lang, 'Threshold tightness', '阈值松紧')
    case 'false_positive':
      return aoCopy(lang, 'False-positive / labels', '误报／标注')
    case 'quote_depth':
      return aoCopy(lang, 'Quote / depth anomalies', '报价／深度异常')
    case 'mm_quality':
      return aoCopy(lang, 'Market-making quality', '做市质量')
    case 'coverage':
      return aoCopy(lang, 'Coverage gaps', '覆盖缺口')
    case 'data_profile':
      return aoCopy(lang, 'Schema / missingness', '表头／缺失')
    case 'window_scan':
      return aoCopy(lang, 'Window / scan frequency', '窗口／扫描频率')
  }
}

export function followUpThemeFocusBullets(theme: AoFollowUpTheme, lang: AppLang): string[] {
  const zh = lang !== 'en'
  switch (theme) {
    case 'threshold':
      return [
        zh
          ? '追问要求复核阈值相对分位／触发值是否过紧或过松。'
          : 'Follow-ups ask to re-check thresholds vs percentiles / triggers.',
      ]
    case 'false_positive':
      return [
        zh
          ? '追问强调误报与有效标注对照，避免只抬阈值。'
          : 'Follow-ups emphasize FP vs valid labels — not only raising thresholds.',
      ]
    case 'quote_depth':
      return [
        zh
          ? '追问要求列出可核对的深度／报价尖刺与离群样本。'
          : 'Follow-ups require citeable depth/quote spikes and outliers.',
      ]
    case 'mm_quality':
      return [
        zh
          ? '追问围绕做市质量是否达标（价差／深度／有效性）。'
          : 'Follow-ups center on whether MM quality (spread/depth/validity) is on target.',
      ]
    case 'coverage':
      return [
        zh
          ? '追问要求标出未监控但波动异常的字段／时段。'
          : 'Follow-ups ask to flag unmonitored but volatile fields/periods.',
      ]
    case 'data_profile':
      return [
        zh
          ? '追问回到表头、行数与缺失质量，结论需标明数据缺口。'
          : 'Follow-ups return to headers/rows/missingness — note data gaps in conclusions.',
      ]
    case 'window_scan':
      return [
        zh
          ? '追问关心观察窗口与扫描频率是否匹配波动节奏。'
          : 'Follow-ups care whether observation windows / scan frequency match volatility.',
      ]
  }
}

export type QuestionScopeResult = {
  inScope: boolean
  matched: string[]
  reason: string
}

const AO_OFF_TOPIC =
  /比特币|比特幣|\bbtc\b|\beth\b|写一首诗|寫一首詩|天气预报|天氣預報|彩票|星座运势|星座運勢|无关八卦/i

const AO_FOLLOW_UP_REF =
  /那|这个|這個|上面|刚才|剛才|继续|繼續|为什么|為什麼|为何|為何|详细|詳細|展开|展開|同上|再讲|再说|再看|呢\s*[？?]?$|吗\s*[？?]?$|what about|why\b|how about|and then|more detail|explain|based on|根据上面|基於上面|基于上面|刚才说的|剛才說的|上一问|上一問/i

export type AssessScopeOpts = {
  /** True after at least one in-thread answer — allow short referential follow-ups. */
  conversationStarted?: boolean
}

/** Question must be about uploaded tables — otherwise refuse (no inventing). */
export function assessQuestionScope(
  question: string,
  datasets: IngestedDataset[],
  lang: AppLang,
  opts?: AssessScopeOpts,
): QuestionScopeResult {
  const zh = lang !== 'en'
  const q = question.trim()
  if (!datasets.length) {
    return {
      inScope: false,
      matched: [],
      reason: zh ? '尚未上传任何数据，无法作答。' : 'No datasets uploaded yet.',
    }
  }
  if (!q) {
    return {
      inScope: false,
      matched: [],
      reason: zh ? '请先输入与已上传数据相关的问题。' : 'Enter a question about the uploaded data.',
    }
  }
  if (AO_OFF_TOPIC.test(q)) {
    return {
      inScope: false,
      matched: [],
      reason: zh
        ? '问题与已上传数据无关，无法作答。'
        : 'Question is unrelated to the uploaded data.',
    }
  }
  const metaHit = META_QUESTION.test(q)
  if (opts?.conversationStarted && AO_FOLLOW_UP_REF.test(q) && !metaHit) {
    return {
      inScope: true,
      matched: ['follow_up'],
      reason: zh
        ? '追问承接上一轮数据问答，继续依据已上传表回答。'
        : 'Follow-up continues the prior data Q&A; still grounded on uploaded tables.',
    }
  }

  const matched = new Set<string>()
  const qNorm = q.toLowerCase()
  for (const ds of datasets) {
    if (ds.name && qNorm.includes(ds.name.toLowerCase())) matched.add(ds.name)
    for (const col of ds.columns) {
      if (!col) continue
      const c = col.toLowerCase()
      if (c.length >= 2 && qNorm.includes(c)) matched.add(col)
      // camel/snake fragment
      const parts = col.split(/[_\s-]+/).filter((p) => p.length >= 3)
      for (const p of parts) {
        if (qNorm.includes(p.toLowerCase())) matched.add(col)
      }
    }
    for (const row of ds.rows.slice(0, 80)) {
      for (const col of ds.columns.slice(0, 12)) {
        const v = (row[col] || '').trim()
        if (v.length >= 3 && v.length <= 64 && qNorm.includes(v.toLowerCase())) {
          matched.add(`${col}=${v}`)
        }
      }
    }
    const purpose = inferTablePurpose(ds.columns, ds.name, lang)
    if (purpose.kind !== 'generic' && qNorm.includes(purpose.kind.replace('_', ' '))) {
      matched.add(purpose.kind)
    }
  }

  // Alert-optimize / MM domain words only count when data has related columns/purpose
  const domainHit =
    /阈值|threshold|误报|false\s*pos|告警|alert|规则|rule|标注|label|valid|bps|depth|spread|报价|報價|做市|异常|異常|真实风险|真實風險|达标|達標|盘口|盤口/i.test(
      q,
    ) &&
    datasets.some((d) => {
      const blob = d.columns.join(' ').toLowerCase()
      return /alert|rule|threshold|valid|label|bps|depth|spread|bid|ask|mid|price|quote|告警|阈值|标注|深度|价差|價差|报价|報價|做市/.test(
        blob,
      )
    })
  if (domainHit) matched.add('domain')

  // Canned suggested topics stay in-scope once any table is uploaded (still answered from data only)
  if (
    /捕捉到真实风险|捕捉到真實風險|历史数据发现异常|歷史數據發現異常|做市质量|做市質量|告警阈值优化|告警閾值優化|报价.*深度|報價.*深度/i.test(
      q,
    )
  ) {
    matched.add('suggested')
  }

  if (metaHit) matched.add('meta')

  if (matched.size) {
    const names = [...matched].filter((m) => m !== 'meta')
    const shown = (names.length ? names : [...matched]).slice(0, 6)
    return {
      inScope: true,
      matched: [...matched].slice(0, 12),
      reason: metaHit && !names.length
        ? zh
          ? '问题涉及表结构／质量／概览。'
          : 'Question covers table structure / quality / overview.'
        : zh
          ? `问题命中已上传字段／样本：${shown.join('、')}`
          : `Question matches uploaded fields/samples: ${shown.join(', ')}`,
    }
  }

  return {
    inScope: false,
    matched: [],
    reason: zh
      ? '问题超出已上传数据范围。请围绕表头、字段值、行数／缺失／用途提问；不要问无关主题。'
      : 'Out of scope for uploaded data. Ask about headers, field values, rows/missing/purpose — not unrelated topics.',
  }
}

function groundedStatsAnswer(
  question: string,
  datasets: IngestedDataset[],
  lang: AppLang,
): string {
  const zh = lang !== 'en'
  const profiles = buildDatasetTableProfiles(datasets, lang)
  const parts: string[] = [
    zh
      ? '以下仅依据已上传数据（不编造未出现的字段／数值）：'
      : 'Answer grounded only in uploaded data (no invented fields/values):',
  ]
  for (const p of profiles) {
    parts.push(`### ${p.name}`)
    for (const line of p.summaryLines) parts.push(`- ${line}`)
  }

  // If a specific column is named, add its profile
  const qNorm = question.toLowerCase()
  for (const ds of datasets) {
    const cols = profileColumns(ds)
    for (const c of cols) {
      if (!qNorm.includes(c.name.toLowerCase())) continue
      parts.push(
        zh
          ? `- **${c.name}**：非空 ${c.nonEmpty}／空 ${c.empty}；唯一值 ${c.unique}${c.min != null ? `；min ${c.min} max ${c.max} p50 ${c.p50} p90 ${c.p90}` : ''}`
          : `- **${c.name}**: non-empty ${c.nonEmpty} / empty ${c.empty}; unique ${c.unique}${c.min != null ? `; min ${c.min} max ${c.max} p50 ${c.p50} p90 ${c.p90}` : ''}`,
      )
      if (c.sample.length) {
        parts.push(
          zh
            ? `  - 样本：${c.sample.slice(0, 5).join(' · ')}`
            : `  - samples: ${c.sample.slice(0, 5).join(' · ')}`,
        )
      }
    }
  }

  parts.push(
    zh
      ? '\n_若还需要某一列的具体过滤结果，请先在检索工具勾选条件，或把列名写进问题。_'
      : '\n_For filtered column results, enable retrieve conditions or name the column in the question._',
  )
  return parts.join('\n')
}

/** Topic verdicts computed only from cells that exist on the uploaded rows. */
function groundedTopicSupplement(
  question: string,
  datasets: IngestedDataset[],
  lang: AppLang,
): string {
  const zh = lang !== 'en'
  const wantsThreshold =
    /阈值是否|阈值有没有|有没有捕捉|过紧|過緊|过松|過鬆|真实风险|真實風險|configured threshold|should thresholds/i.test(
      question,
    )
  const wantsFp = /误报|誤報|false\s*positive|有效核对|有效核對/.test(question)
  const wantsDepth = /深度|价差|價差|报价|報價|\bspread\b|\bdepth\b|尖刺|离群|離群/.test(question)
  const wantsMm = /做市|达标|達標|质量|質量/.test(question)
  if (!wantsThreshold && !wantsFp && !wantsDepth && !wantsMm) return ''

  const blocks: string[] = []
  for (const ds of datasets) {
    const nameCol = pickCol(ds.columns, ALERT_NAME_COLS)
    const trigCol =
      pickCol(ds.columns, /^trigger[_\s-]?value$/i) || pickCol(ds.columns, VALUE_COL)
    const thrCol = pickCol(ds.columns, /threshold|阈值|閥值|门限|門限/i)
    const labCol = pickCol(ds.columns, LABEL_VALID_COLS)
    const depthCol = pickCol(ds.columns, /depth|深度/i)
    const spreadCol = pickCol(ds.columns, /spread|价差|價差/i)

    if (wantsThreshold && trigCol && thrCol) {
      const groups = new Map<
        string,
        { n: number; above: number; below: number; fp: number; ok: number; slacks: number[] }
      >()
      for (const row of ds.rows) {
        const key = nameCol ? (row[nameCol] || '').trim() || '（空告警名）' : ds.name
        const bucket = groups.get(key) || { n: 0, above: 0, below: 0, fp: 0, ok: 0, slacks: [] }
        bucket.n += 1
        const tvRaw = String(row[trigCol] ?? '').trim()
        const thRaw = String(row[thrCol] ?? '').trim()
        const tv = tvRaw ? Number(tvRaw.replace(/,/g, '')) : Number.NaN
        const th = thRaw ? Number(thRaw.replace(/,/g, '')) : Number.NaN
        if (Number.isFinite(tv) && Number.isFinite(th) && th !== 0) {
          if (tv >= th) bucket.above += 1
          else bucket.below += 1
          bucket.slacks.push((tv - th) / Math.abs(th))
        }
        const lab = labCol ? (row[labCol] || '').trim() : ''
        if (/误报|誤報|false|invalid|无效|無效/i.test(lab)) bucket.fp += 1
        else if (/有效|true|valid|pass/i.test(lab)) bucket.ok += 1
        groups.set(key, bucket)
      }
      const lines = [...groups.entries()].map(([name, s]) => {
        const med = s.slacks.length
          ? percentile(s.slacks.slice().sort((a, b) => a - b), 0.5)
          : Number.NaN
        const fpRate = s.fp / Math.max(1, s.fp + s.ok)
        let verdict = zh ? '可核对样本不足' : 'not enough paired samples'
        if (s.slacks.length) {
          if (fpRate >= 0.4 && med < 0.35) {
            verdict = zh
              ? '偏紧：误报占比高，且触发值贴近该行阈值'
              : 'tight: high FP share and triggers sit close to the row threshold'
          } else if (med > 0.8 && s.below === 0) {
            verdict = zh
              ? '可能过松：触发值普遍远高于该行阈值'
              : 'possibly loose: triggers sit far above the row threshold'
          } else {
            verdict = zh
              ? '大致匹配：触发相对该行阈值有余量'
              : 'roughly aligned: triggers have slack vs the row threshold'
          }
        }
        const slackTxt = Number.isFinite(med) ? `${(med * 100).toFixed(0)}%` : '—'
        return zh
          ? `- **${name}**：n=${s.n}，触发≥阈值 ${s.above}，低于阈值 ${s.below}，有效 ${s.ok}／误报 ${s.fp}，中位相对余量 ${slackTxt} → ${verdict}`
          : `- **${name}**: n=${s.n}, trigger≥threshold ${s.above}, below ${s.below}, valid ${s.ok} / FP ${s.fp}, median slack ${slackTxt} → ${verdict}`
      })
      blocks.push(
        (zh
          ? `### 阈值对照（同一行 \`${trigCol}\` vs \`${thrCol}\`）`
          : `### Threshold check (same row \`${trigCol}\` vs \`${thrCol}\`)`) +
          `\n${lines.join('\n')}`,
      )
    }
    if (wantsFp && labCol) {
      let fp = 0
      let ok = 0
      const byName = new Map<string, { fp: number; ok: number }>()
      for (const row of ds.rows) {
        const lab = (row[labCol] || '').trim()
        const key = nameCol ? (row[nameCol] || '').trim() || '（空）' : ds.name
        const bucket = byName.get(key) || { fp: 0, ok: 0 }
        if (/误报|誤報|false|invalid|无效|無效/i.test(lab)) {
          fp += 1
          bucket.fp += 1
        } else if (/有效|true|valid|pass/i.test(lab)) {
          ok += 1
          bucket.ok += 1
        }
        byName.set(key, bucket)
      }
      const lines = [...byName.entries()].map(([name, s]) => {
        const pct = Math.round((s.fp / Math.max(1, s.fp + s.ok)) * 100)
        return zh
          ? `- **${name}**：有效 ${s.ok}，误报 ${s.fp}（误报占比 ${pct}%）`
          : `- **${name}**: valid ${s.ok}, FP ${s.fp} (${pct}% FP)`
      })
      blocks.push(
        (zh
          ? `### 误报／有效（列 \`${labCol}\`，合计有效 ${ok}／误报 ${fp}）`
          : `### FP vs valid (\`${labCol}\`, valid ${ok} / FP ${fp})`) + `\n${lines.join('\n')}`,
      )
    }

    if ((wantsDepth || wantsMm) && (depthCol || spreadCol)) {
      const spikeLines: string[] = []
      for (const col of [depthCol, spreadCol].filter(Boolean) as string[]) {
        const nums = ds.rows
          .map((row, i) => {
            const raw = String(row[col] ?? '').trim()
            if (!raw) return null
            const v = Number(raw.replace(/,/g, ''))
            const when = ds.columns.includes('ts') ? String(row.ts || '') : ''
            const alert = ds.columns.includes('alert_name') ? String(row.alert_name || '') : ''
            return Number.isFinite(v) ? { i, v, when, alert } : null
          })
          .filter((x): x is { i: number; v: number; when: string; alert: string } => Boolean(x))
          .sort((a, b) => a.v - b.v)
        if (nums.length < 3) continue
        const p90 = percentile(nums.map((x) => x.v), 0.9)
        const hi = nums.filter((x) => x.v >= p90).slice(-3)
        spikeLines.push(
          zh
            ? `- \`${col}\` P90=${fmtHintNum(p90)}；偏高样本：${hi
                .map((x) => `${x.alert || '行' + (x.i + 1)} ${x.when ? shortTimeLabel(x.when) + ' ' : ''}${fmtHintNum(x.v)}`)
                .join('、')}`
            : `- \`${col}\` P90=${fmtHintNum(p90)}; high samples: ${hi
                .map((x) => `${x.alert || 'row ' + (x.i + 1)} ${x.when ? shortTimeLabel(x.when) + ' ' : ''}${fmtHintNum(x.v)}`)
                .join(', ')}`,
        )
      }
      if (spikeLines.length) {
        blocks.push((zh ? '### 深度／价差里偏高的样本' : '### High depth / spread samples') + `\n${spikeLines.join('\n')}`)
      }
    }
    if (wantsMm && (depthCol || spreadCol || labCol)) {
      const med = (col: string | undefined) => {
        if (!col) return null
        const nums = numericValues(ds, col).slice().sort((a, b) => a - b)
        if (!nums.length) return null
        return percentile(nums, 0.5)
      }
      const spreadMed = med(spreadCol)
      const depthMed = med(depthCol)
      let ok = 0
      let fp = 0
      if (labCol) {
        for (const row of ds.rows) {
          const lab = (row[labCol] || '').trim()
          if (/误报|誤報|false|invalid|无效|無效/i.test(lab)) fp += 1
          else if (/有效|true|valid|pass/i.test(lab)) ok += 1
        }
      }
      const labeled = ok + fp
      const okPct = labeled ? Math.round((ok / labeled) * 100) : null
      blocks.push(
        zh
          ? [
              '### 做市质量（只看表内价差、深度、有效标注）',
              spreadMed != null ? `- 价差中位 ${fmtHintNum(spreadMed)} bps` : '- 没有价差列，无法判断价差是否达标',
              depthMed != null ? `- 深度中位 ${fmtHintNum(depthMed)} USD` : '- 没有深度列，无法判断深度是否达标',
              okPct != null ? `- 已标注里有效 ${ok}、误报 ${fp}（有效 ${okPct}%）` : '- 没有有效／误报标注，不能判断质量达标',
              okPct != null && okPct < 60
                ? '- 结论：有效占比低于 60%，不能算达标。'
                : okPct != null
                  ? '- 结论：有效占比不低于 60%，价差和深度见上面两个中位数，供你对照内部标准。'
                  : '',
            ]
              .filter(Boolean)
              .join('\n')
          : [
              '### MM quality (spread, depth, labels only)',
              spreadMed != null ? `- Median spread ${fmtHintNum(spreadMed)} bps` : '- No spread column',
              depthMed != null ? `- Median depth ${fmtHintNum(depthMed)} USD` : '- No depth column',
              okPct != null ? `- Labels: valid ${ok}, FP ${fp} (${okPct}% valid)` : '- No valid/FP labels',
            ].join('\n'),
      )
    }
  }
  return blocks.join('\n\n')
}

/** Step-③ grounded Q&A: refuse out-of-scope; never invent. */
export function answerUploadedDataQuestion(args: {
  question: string
  datasets: IngestedDataset[]
  lang: AppLang
  priorResult?: AnalysisResult | null
  conversationStarted?: boolean
}): { ok: boolean; outOfScope: boolean; answer: string; scope: QuestionScopeResult } {
  const zh = args.lang !== 'en'
  const scope = assessQuestionScope(args.question, args.datasets, args.lang, {
    conversationStarted: args.conversationStarted,
  })
  if (!scope.inScope) {
    return {
      ok: false,
      outOfScope: true,
      scope,
      answer: aoNormalize(
        args.lang,
        zh
          ? [
              '**超出已上传数据范围** — 我不会编造答案。',
              scope.reason,
              '',
              '可以这样问：',
              '- 这张表的表头有哪些？用途是什么？',
              '- 某列（写出列名）缺失多少／分布如何？',
              '- 按已有字段统计行数、取值或异常。',
            ].join('\n')
          : [
              '**Out of scope for uploaded data** — I will not invent an answer.',
              scope.reason,
              '',
              'Try asking:',
              '- What are the headers / purpose of this table?',
              '- For a named column: missing rate / distribution?',
              '- Counts or values grounded in existing fields.',
            ].join('\n'),
      ),
    }
  }

  const topic = groundedTopicSupplement(args.question, args.datasets, args.lang)
  const overview = /表头|表頭|用途是什么|用途是什麼|headers and purpose|缺失最多|row count/i.test(
    args.question,
  )
  const nRows = args.datasets.reduce((n, d) => n + d.rowCount, 0)
  const scopeLine = zh
    ? `依据已上传 ${args.datasets.length} 张表、共 ${nRows} 行作答，不编造表外数字。`
    : `Answered from ${args.datasets.length} uploaded table(s), ${nRows} rows. No numbers beyond the table.`
  const base = topic
    ? `${scopeLine}\n\n${topic}`
    : overview
      ? `${scopeLine}\n\n${args.datasets
          .map((d) => {
            const p = buildDatasetTableProfile(d, args.lang)
            return `### ${p.name}\n${p.summaryLines.map((line) => `- ${line}`).join('\n')}`
          })
          .join('\n\n')}`
      : groundedStatsAnswer(args.question, args.datasets, args.lang)
  // Optional: only reuse prior bullets that mention matched columns — never free invent
  let prior = ''
  if (args.priorResult?.answer) {
    const lines = args.priorResult.answer.split('\n').filter((l) => l.trim())
    const hits = lines.filter((l) =>
      scope.matched.some((m) => l.toLowerCase().includes(String(m).toLowerCase().split('=')[0]!)),
    )
    if (hits.length) {
      prior =
        (zh ? '\n\n**与问题相关的既有分析摘录（仅保留命中字段的句子）：**\n' : '\n\n**Prior analysis lines that mention matched fields:**\n') +
        hits.slice(0, 8).map((h) => (h.startsWith('-') ? h : `- ${h}`)).join('\n')
    }
  }

  return {
    ok: true,
    outOfScope: false,
    scope,
    answer: aoNormalize(args.lang, base + prior),
  }
}

/** System/user guardrail text for LLM path — must stay on uploaded data. */
export function aoGroundedAskPrompt(lang: AppLang): string {
  if (lang === 'en') {
    return 'Answer ONLY using the uploaded dataset context. If the question is outside that data, say it is out of scope and refuse. Never invent columns, numbers, or events not present in the context.'
  }
  if (lang === 'zh-Hant') {
    return '只能依據已上傳數據上下文作答。若問題超出該數據範圍，明確說明超出範圍並拒絕回答。禁止編造未出現的欄位、數值或事件。'
  }
  return '只能依据已上传数据上下文作答。若问题超出该数据范围，明确说明超出范围并拒绝回答。禁止编造未出现的字段、数值或事件。'
}

/** Compact context string for LLM / local follow-up (keeps token & memory bounded). */
export function buildAoFollowUpContext(args: {
  mode: DeskMode
  result: AnalysisResult
  datasets: IngestedDataset[]
  alertName?: string
  directions?: OptimizeDirectionId[]
  question?: string
  lang: AppLang
}): string {
  const zh = args.lang !== 'en'
  const dsLines = args.datasets.map((d) => {
    const slot = d.slot ? slotLabel(d.slot, args.lang) : d.kind
    return `- [${slot}] ${d.name}: ${d.rowCount}×${d.columns.length} cols=${d.columns.slice(0, 10).join(',')}`
  })
  return aoNormalize(
    args.lang,
    [
    zh ? `模式：${args.mode === 'alert_optimize' ? '告警优化' : '通用分析'}` : `Mode: ${args.mode}`,
    args.alertName ? (zh ? `告警名：${args.alertName}` : `Alert: ${args.alertName}`) : '',
    args.directions?.length
      ? zh
        ? `方向：${args.directions.map((d) => directionLabel(d, args.lang)).join('、')}`
        : `Directions: ${args.directions.map((d) => directionLabel(d, 'en')).join(', ')}`
      : '',
    args.question?.trim() ? (zh ? `原问题：${args.question.trim().slice(0, 240)}` : `Question: ${args.question.trim().slice(0, 240)}`) : '',
    zh ? '## 数据集' : '## Datasets',
    ...dsLines,
    zh ? '## 既有结论（截断）' : '## Prior conclusion (truncated)',
    args.result.answer.slice(0, 3500),
    zh ? '## 数据问题' : '## Data issues',
    ...(args.result.dataIssues.slice(0, 12).map((x) => `- ${x}`) || ['-']),
    zh ? '## 假设' : '## Assumptions',
    ...args.result.assumptions.slice(0, 8).map((x) => `- ${x}`),
  ]
      .filter(Boolean)
      .join('\n'),
  )
}

/**
 * Local (no-LLM) follow-up: answer from the existing analysis + light re-stats.
 * Always returns something useful so chat works offline.
 */
export function followUpAlertOptimize(args: {
  question: string
  result: AnalysisResult
  datasets: IngestedDataset[]
  lang: AppLang
  mode: DeskMode
  alertName?: string
  directions?: OptimizeDirectionId[]
  conversationStarted?: boolean
}): string {
  const zh = args.lang !== 'en'
  const grounded = answerUploadedDataQuestion({
    question: args.question,
    datasets: args.datasets,
    lang: args.lang,
    priorResult: args.result,
    conversationStarted: args.conversationStarted ?? true,
  })
  if (grounded.outOfScope) return grounded.answer

  const q = args.question.trim()
  const qLower = q.toLowerCase()
  const parts: string[] = [grounded.answer, '']

  if (/阈值|threshold|上调|下调|p75|p90|分位/i.test(q)) {
    const thr = buildThresholdOptimizeBullets({
      logs: args.datasets.filter((d) => d.slot === 'alert_logs' || !d.slot),
      underlying: args.datasets.filter((d) => d.slot === 'underlying'),
      labels: args.datasets.filter((d) => d.slot === 'human_labels'),
      alertName: args.alertName || '',
      lang: args.lang,
    })
    parts.push(
      zh
        ? '按你的追问，我重新整理了 **优化阈值** 要点：'
        : 'Re-focused **threshold optimize** bullets for your follow-up:',
    )
    parts.push(thr)
  } else if (/误报|false\s*pos|fp|有效|标注|label/i.test(qLower)) {
    const labs = args.datasets.filter((d) => d.slot === 'human_labels')
    if (!labs.length) {
      parts.push(
        zh
          ? '- **缺标注数据** — 请在「人工标注」槽补 CSV／API 后再问误报率。**数据支持：** 当前 human_labels 槽为空。'
          : '- **Missing labels** — add CSV/API to the human-labels slot.**Data:** human_labels slot empty.',
      )
    } else {
      for (const ds of labs) {
        const s = summarizeLabels(ds, zh)
        if (s) parts.push(`- ${s}`)
      }
      parts.push(
        zh
          ? '- **下一步** — 若误报率偏高，回到「优化阈值」方向，按误报团簇上调门限；或勾选「降低误报」再分析。'
          : '- **Next** — if FP rate is high, re-run with threshold direction to raise past FP clusters, or enable “cut false positives”.',
      )
    }
  } else if (/图|chart|分布|趋势/i.test(q)) {
    parts.push(
      zh
        ? `当前报告含 **${args.result.charts.length}** 张图（最多抽样 24 点／10 类）。若需更细分布，请缩小告警名称或减少行数后重跑分析。`
        : `Report has **${args.result.charts.length}** chart(s) (≤24 points / 10 categories). Narrow alert name or trim rows, then re-analyze for finer plots.`,
    )
    for (const c of args.result.charts.slice(0, 4)) {
      parts.push(`- ${c.title}: ${c.labels.slice(0, 4).join(', ')}…`)
    }
  } else if (/假设|assumption|数据问题|issue|缺口|缺失/i.test(qLower)) {
    parts.push(zh ? '**数据问题：**' : '**Data issues:**')
    for (const x of args.result.dataIssues.slice(0, 10)) parts.push(`- ${x}`)
    if (!args.result.dataIssues.length) parts.push(zh ? '- 无' : '- none')
    parts.push(zh ? '**假设：**' : '**Assumptions:**')
    for (const x of args.result.assumptions.slice(0, 10)) parts.push(`- ${x}`)
  } else {
    // Quote relevant snippets from prior answer
    const lines = args.result.answer.split('\n').filter((l) => l.trim())
    const hits = lines.filter((l) => {
      const tokens = q.replace(/[?？。！!]/g, ' ').split(/\s+/).filter((t) => t.length >= 2)
      return tokens.some((t) => l.toLowerCase().includes(t.toLowerCase()))
    })
    parts.push(
      zh
        ? '基于上一轮结论继续回答（本地规则；接上 LLM 后可做更深推理）：'
        : 'Continuing from the prior conclusion (local rules; LLM enables deeper reasoning):',
    )
    if (hits.length) {
      for (const h of hits.slice(0, 6)) parts.push(h.startsWith('-') ? h : `- ${h}`)
    } else {
      parts.push(
        zh
          ? `- 上一轮结论摘要：${args.result.answer.replace(/\s+/g, ' ').slice(0, 420)}…`
          : `- Prior answer digest: ${args.result.answer.replace(/\s+/g, ' ').slice(0, 420)}…`,
      )
      parts.push(
        zh
          ? '- 可追问：阈值怎么改、误报率、某告警名、数据缺口、落地步骤。'
          : '- You can ask: how to change thresholds, FP rate, a specific alert, data gaps, rollout steps.',
      )
    }
  }

  parts.push(
    zh
      ? `\n_追问不会改动已摄入数据；若要换数据源或方向，请调整上方输入后重新点「分析」。_`
      : `\n_Follow-ups do not mutate ingested data; change inputs above and click Analyze to refresh the base report._`,
  )
  return aoNormalize(args.lang, parts.join('\n'))
}

export function appendFollowUpsToReport(
  reportMarkdown: string,
  turns: AoFollowUpTurn[],
  lang: AppLang,
): string {
  if (!turns.length) return reportMarkdown
  const zh = lang !== 'en'
  const lines = [reportMarkdown, '', zh ? '## 追问对话' : '## Follow-up chat', '']
  for (const t of turns) {
    const who = t.role === 'user' ? (zh ? '用户' : 'User') : zh ? '助手' : 'Assistant'
    lines.push(`### ${who}`)
    lines.push(t.content)
    lines.push('')
  }
  return lines.join('\n')
}

/** Audit trail: pipeline steps + human ops (留痕). */
export type AoAuditKind = 'system' | 'human' | 'step'

export type AoAuditEntry = {
  id: string
  at: number
  kind: AoAuditKind
  /** Short action code, e.g. ingest_csv / step_retrieve / compress */
  action: string
  detail?: string
}

export const AO_AUDIT_MAX = 500

export function makeAoAuditEntry(
  kind: AoAuditKind,
  action: string,
  detail?: string,
): AoAuditEntry {
  return {
    id: `ao_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    at: Date.now(),
    kind,
    action,
    detail: detail?.slice(0, 800),
  }
}

export function pushAoAudit(
  prev: AoAuditEntry[],
  kind: AoAuditKind,
  action: string,
  detail?: string,
): AoAuditEntry[] {
  const next = [...prev, makeAoAuditEntry(kind, action, detail)]
  return next.length > AO_AUDIT_MAX ? next.slice(next.length - AO_AUDIT_MAX) : next
}

function auditKindLabel(kind: AoAuditKind, zh: boolean): string {
  if (kind === 'human') return zh ? '人工' : 'human'
  if (kind === 'step') return zh ? '步骤' : 'step'
  return zh ? '系统' : 'system'
}

export function formatAoAuditTimestamp(at: number, lang: AppLang): string {
  try {
    return new Date(at).toLocaleString(lang === 'en' ? 'en-SG' : lang === 'zh-Hant' ? 'zh-TW' : 'zh-CN', {
      hour12: false,
    })
  } catch {
    return new Date(at).toISOString()
  }
}

/** Plain-text / markdown audit log for UI + export. */
export function formatAoAuditLog(entries: AoAuditEntry[], lang: AppLang): string {
  const zh = lang !== 'en'
  if (!entries.length) {
    return zh ? '（尚无操作留痕）' : '(no audit entries yet)'
  }
  return entries
    .map((e) => {
      const ts = formatAoAuditTimestamp(e.at, lang)
      const kind = auditKindLabel(e.kind, zh)
      const detail = e.detail ? ` — ${e.detail}` : ''
      return `[${ts}] [${kind}] ${e.action}${detail}`
    })
    .join('\n')
}

export function appendAuditToReport(
  reportMarkdown: string,
  entries: AoAuditEntry[],
  lang: AppLang,
): string {
  if (!entries.length) return reportMarkdown
  const zh = lang !== 'en'
  return [
    reportMarkdown,
    '',
    zh ? '## 操作留痕日志' : '## Audit trail',
    '',
    '```',
    formatAoAuditLog(entries, lang),
    '```',
    '',
  ].join('\n')
}

/** Report template keyed by analysis type / preset question / dominant purpose. */
export type AoReportTemplateId =
  | 'alert_optimize'
  | 'threshold_optimize'
  | 'false_positive'
  | 'coverage_gap'
  | 'alert_log_review'
  | 'market_series'
  | 'label_audit'
  | 'quote_depth'
  | 'mm_quality'
  | 'data_profile'
  | 'general'

export type AoReportBundle = {
  templateId: AoReportTemplateId
  templateLabel: string
  markdown: string
  plainText: string
  fileStem: string
  /** True when follow-ups customized the base template. */
  customized: boolean
  /** Preset question that seeded the template, if any. */
  questionId?: AoQuestionId
  /** Themes detected from follow-up turns. */
  followUpThemes: AoFollowUpTheme[]
}

function dominantPurposeKind(datasets: IngestedDataset[], lang: AppLang): TablePurposeKind {
  const counts: Record<TablePurposeKind, number> = {
    alert_logs: 0,
    underlying: 0,
    human_labels: 0,
    time_series: 0,
    generic: 0,
  }
  for (const d of datasets) {
    const kind =
      d.slot === 'underlying'
        ? 'underlying'
        : d.slot === 'alert_logs'
          ? 'alert_logs'
          : d.slot === 'human_labels'
            ? 'human_labels'
            : inferTablePurpose(d.columns, d.name, lang).kind
    counts[kind] += Math.max(1, d.rowCount)
  }
  let best: TablePurposeKind = 'generic'
  let bestN = -1
  for (const k of Object.keys(counts) as TablePurposeKind[]) {
    if (counts[k] > bestN) {
      best = k
      bestN = counts[k]
    }
  }
  return best
}

export function resolveAoReportTemplate(args: {
  mode: DeskMode
  datasets: IngestedDataset[]
  directions?: OptimizeDirectionId[]
  lang: AppLang
  /** Preset question wins over mode/direction heuristics. */
  questionId?: AoQuestionId | null
}): AoReportTemplateId {
  if (args.questionId && AO_QUESTION_TEMPLATE[args.questionId]) {
    return AO_QUESTION_TEMPLATE[args.questionId]
  }
  const purpose = dominantPurposeKind(args.datasets, args.lang)
  if (args.mode === 'general') {
    if (purpose === 'human_labels') return 'label_audit'
    if (purpose === 'time_series' || purpose === 'underlying') return 'market_series'
    if (purpose === 'alert_logs') return 'alert_log_review'
    return 'general'
  }
  const dirs = args.directions?.length
    ? args.directions
    : (['threshold', 'false_positive'] as OptimizeDirectionId[])
  const set = new Set(dirs)
  if (set.has('false_positive') && !set.has('threshold') && !set.has('window')) {
    return 'false_positive'
  }
  if (set.has('threshold') || set.has('window') || set.has('scan_freq')) {
    return 'threshold_optimize'
  }
  if (set.has('unmonitored') || set.has('coverage')) return 'coverage_gap'
  if (purpose === 'human_labels') return 'label_audit'
  if (purpose === 'time_series' || purpose === 'underlying') return 'market_series'
  return 'alert_optimize'
}

export function aoReportTemplateLabel(id: AoReportTemplateId, lang: AppLang): string {
  switch (id) {
    case 'threshold_optimize':
      return aoCopy(lang, 'Threshold / window optimize report', '阈值／窗口优化报告')
    case 'false_positive':
      return aoCopy(lang, 'False-positive reduction report', '误报治理报告')
    case 'coverage_gap':
      return aoCopy(lang, 'Coverage / unmonitored-risk report', '覆盖缺口／未监控风险报告')
    case 'alert_log_review':
      return aoCopy(lang, 'Alert-log review report', '告警日志审阅报告')
    case 'market_series':
      return aoCopy(lang, 'Market / time-series report', '行情／时序分析报告')
    case 'label_audit':
      return aoCopy(lang, 'Human-label audit report', '人工标注复核报告')
    case 'quote_depth':
      return aoCopy(lang, 'Quote / depth anomaly report', '报价／深度异常报告')
    case 'mm_quality':
      return aoCopy(lang, 'Market-making quality report', '做市质量报告')
    case 'data_profile':
      return aoCopy(lang, 'Table profile / missingness report', '表画像／缺失报告')
    case 'alert_optimize':
      return aoCopy(lang, 'Alert optimization report', '告警优化综合报告')
    default:
      return aoCopy(lang, 'General analysis report', '通用数据分析报告')
  }
}

function labelKind(lab: string): 'fp' | 'ok' | 'blank' | 'other' {
  const s = lab.trim()
  if (!s) return 'blank'
  if (/误报|誤報|false|invalid|无效|無效/i.test(s)) return 'fp'
  if (/有效|true|valid|pass/i.test(s)) return 'ok'
  return 'other'
}

function asBullet(s: string): string {
  const t = s.trim()
  if (!t) return ''
  return t.startsWith('-') ? t : `- ${t}`
}

type ThrBucket = {
  n: number
  above: number
  below: number
  fpAbove: number
  fpBelow: number
  okAbove: number
  okBelow: number
  slacks: number[]
}

function thresholdBuckets(ds: IngestedDataset): {
  trigCol?: string
  thrCol?: string
  labCol?: string
  groups: Map<string, ThrBucket>
} {
  const nameCol = pickCol(ds.columns, ALERT_NAME_COLS)
  const trigCol = pickCol(ds.columns, /^trigger[_\s-]?value$/i) || pickCol(ds.columns, VALUE_COL)
  const thrCol = pickCol(ds.columns, /threshold|阈值|閥值|门限|門限/i)
  const labCol = pickCol(ds.columns, LABEL_VALID_COLS)
  const groups = new Map<string, ThrBucket>()
  if (!trigCol || !thrCol) return { trigCol, thrCol, labCol, groups }
  for (const row of ds.rows) {
    const key = nameCol ? (row[nameCol] || '').trim() || '（空告警名）' : ds.name
    const bucket = groups.get(key) || {
      n: 0,
      above: 0,
      below: 0,
      fpAbove: 0,
      fpBelow: 0,
      okAbove: 0,
      okBelow: 0,
      slacks: [],
    }
    bucket.n += 1
    const tvRaw = String(row[trigCol] ?? '').trim()
    const thRaw = String(row[thrCol] ?? '').trim()
    const tv = tvRaw ? Number(tvRaw.replace(/,/g, '')) : Number.NaN
    const th = thRaw ? Number(thRaw.replace(/,/g, '')) : Number.NaN
    const kind = labelKind(labCol ? String(row[labCol] ?? '') : '')
    if (Number.isFinite(tv) && Number.isFinite(th) && th !== 0) {
      const above = tv >= th
      if (above) bucket.above += 1
      else bucket.below += 1
      bucket.slacks.push((tv - th) / Math.abs(th))
      if (kind === 'fp') {
        if (above) bucket.fpAbove += 1
        else bucket.fpBelow += 1
      } else if (kind === 'ok') {
        if (above) bucket.okAbove += 1
        else bucket.okBelow += 1
      }
    }
    groups.set(key, bucket)
  }
  return { trigCol, thrCol, labCol, groups }
}

function slackVerdict(bucket: ThrBucket, zh: boolean): string {
  if (!bucket.slacks.length) return zh ? '可核对样本不足' : 'not enough paired samples'
  const med = percentile(bucket.slacks.slice().sort((a, b) => a - b), 0.5)
  const labeled = bucket.fpAbove + bucket.fpBelow + bucket.okAbove + bucket.okBelow
  const fpRate = labeled ? (bucket.fpAbove + bucket.fpBelow) / labeled : 0
  if (fpRate >= 0.4 && med < 0.35) {
    return zh ? '偏紧：误报多，触发值贴着该行阈值' : 'tight: many false positives sit on the threshold'
  }
  if (med > 0.8 && bucket.below === 0) {
    return zh ? '可能过松：触发值普遍远高于该行阈值' : 'possibly loose: triggers sit far above the threshold'
  }
  return zh ? '大致匹配：触发相对该行阈值有余量' : 'roughly aligned with the row threshold'
}

function countLabels(ds: IngestedDataset): {
  labCol?: string
  nameCol?: string
  fp: number
  ok: number
  blank: number
  byName: Map<string, { fp: number; ok: number; blank: number }>
} {
  const labCol = pickCol(ds.columns, LABEL_VALID_COLS)
  const nameCol = pickCol(ds.columns, ALERT_NAME_COLS)
  const byName = new Map<string, { fp: number; ok: number; blank: number }>()
  let fp = 0
  let ok = 0
  let blank = 0
  for (const row of ds.rows) {
    const kind = labelKind(labCol ? String(row[labCol] ?? '') : '')
    const key = nameCol ? (row[nameCol] || '').trim() || '（空告警名）' : ds.name
    const bucket = byName.get(key) || { fp: 0, ok: 0, blank: 0 }
    if (kind === 'fp') {
      fp += 1
      bucket.fp += 1
    } else if (kind === 'ok') {
      ok += 1
      bucket.ok += 1
    } else if (kind === 'blank') {
      blank += 1
      bucket.blank += 1
    }
    byName.set(key, bucket)
  }
  return { labCol, nameCol, fp, ok, blank, byName }
}

function highSamples(
  ds: IngestedDataset,
  col: string,
): { alert: string; when: string; v: number }[] {
  const timeCol = pickCol(ds.columns, TIME_COL)
  const nameCol = pickCol(ds.columns, ALERT_NAME_COLS)
  const nums = ds.rows
    .map((row) => {
      const raw = String(row[col] ?? '').trim()
      if (!raw) return null
      const v = Number(raw.replace(/,/g, ''))
      if (!Number.isFinite(v)) return null
      return {
        v,
        when: timeCol ? shortTimeLabel(String(row[timeCol] || '')) : '',
        alert: nameCol ? String(row[nameCol] || '').trim() : '',
      }
    })
    .filter((x): x is { v: number; when: string; alert: string } => Boolean(x))
    .sort((a, b) => a.v - b.v)
  if (nums.length < 3) return []
  const p90 = percentile(nums.map((x) => x.v), 0.9)
  return nums.filter((x) => x.v >= p90).slice(-3)
}

function chartFence(lang: AppLang, spec: ChartSpec): string[] {
  return ['```ao-chart', JSON.stringify(finishChart(lang, spec)), '```', '']
}

function reportLang(zh: boolean): AppLang {
  return zh ? 'zh-Hans' : 'en'
}

function thresholdCharts(datasets: IngestedDataset[], zh: boolean): string[] {
  const lang = reportLang(zh)
  const out: string[] = []
  for (const ds of datasets) {
    const { groups, labCol } = thresholdBuckets(ds)
    if (!groups.size) continue
    const labels = [...groups.keys()]
    out.push(
      ...chartFence(lang, {
        id: `thr_above_${ds.id}`,
        title: zh ? '触发不低于阈值的笔数' : 'Rows at or above the threshold',
        subtitle: zh ? '按告警对比，用来看阈值有没有拦住触发' : 'By alert, to see whether the threshold is catching fires',
        kind: 'bar',
        kindLabel: chartKindLabel('bar', lang),
        labels,
        values: labels.map((name) => groups.get(name)?.above || 0),
        xLabel: zh ? '告警' : 'Alert',
        yLabel: zh ? '笔数' : 'Count',
        zeroBased: true,
      }),
    )
    if (!labCol) continue
    let fp = 0
    let ok = 0
    for (const bucket of groups.values()) {
      fp += bucket.fpAbove + bucket.fpBelow
      ok += bucket.okAbove + bucket.okBelow
    }
    if (fp + ok > 0) {
      out.push(
        ...chartFence(lang, {
          id: `thr_share_${ds.id}`,
          title: zh ? '有效和误报占比' : 'Valid and false-positive share',
          subtitle: zh ? '只统计有标注、且能和阈值比的行' : 'Labeled rows that can be compared with a threshold',
          kind: 'pie',
          kindLabel: chartKindLabel('pie', lang),
          labels: zh ? ['有效', '误报'] : ['Valid', 'False positive'],
          values: [ok, fp],
          zeroBased: true,
        }),
      )
    }
  }
  return out
}

function labelShareChart(datasets: IngestedDataset[], zh: boolean, id: string): string[] {
  const lang = reportLang(zh)
  let fp = 0
  let ok = 0
  const labels: string[] = []
  const values: number[] = []
  for (const ds of datasets) {
    const counted = countLabels(ds)
    fp += counted.fp
    ok += counted.ok
    for (const [name, s] of counted.byName) {
      labels.push(name)
      values.push(s.fp)
    }
  }
  const out: string[] = []
  if (ok + fp > 0) {
    out.push(
      ...chartFence(lang, {
        id: `${id}_share`,
        title: zh ? '有效与误报' : 'Valid vs false positive',
        kind: 'pie',
        kindLabel: chartKindLabel('pie', lang),
        labels: zh ? ['有效', '误报'] : ['Valid', 'False positive'],
        values: [ok, fp],
        zeroBased: true,
      }),
    )
  }
  if (labels.length >= 2 && values.some((n) => n > 0)) {
    out.push(
      ...chartFence(lang, {
        id: `${id}_by_alert`,
        title: zh ? '各告警的误报笔数' : 'False positives by alert',
        kind: 'bar',
        kindLabel: chartKindLabel('bar', lang),
        labels,
        values,
        xLabel: zh ? '告警' : 'Alert',
        yLabel: zh ? '误报笔数' : 'False positives',
        zeroBased: true,
      }),
    )
  }
  return out
}

function seriesChart(ds: IngestedDataset, col: string, zh: boolean): string[] {
  const timeCol = pickCol(ds.columns, TIME_COL)
  const pairs: { label: string; value: number }[] = []
  for (const row of ds.rows) {
    const raw = String(row[col] ?? '').trim()
    if (!raw) continue
    const n = Number(raw.replace(/,/g, ''))
    if (!Number.isFinite(n)) continue
    pairs.push({
      label: timeCol ? shortTimeLabel(String(row[timeCol] || '')) : String(pairs.length + 1),
      value: n,
    })
  }
  if (pairs.length < 3) return []
  const kind = chooseChartKind({ role: pairs.length >= 4 && timeCol ? 'series' : 'compare', n: pairs.length })
  return chartFence(reportLang(zh), {
    id: `series_${ds.id}_${col}`,
    title: zh ? `${col} 的走势` : `${col} over the rows`,
    kind,
    kindLabel: chartKindLabel(kind, reportLang(zh)),
    labels: pairs.map((p) => p.label),
    values: pairs.map((p) => p.value),
    xLabel: timeCol ? (zh ? '时间' : 'Time') : zh ? '顺序' : 'Order',
    yLabel: col,
    zeroBased: Math.min(...pairs.map((p) => p.value)) >= 0 && Math.min(...pairs.map((p) => p.value)) <= Math.max(...pairs.map((p) => p.value)) * 0.25,
  })
}

/** Defects stay one section. Recommended actions are the checkboxes that close the body. */
function sectionDefectsAndOptimize(args: { zh: boolean; dataIssues: string[] }): string[] {
  const { zh } = args
  const out: string[] = [zh ? '## 数据缺陷与优化' : '## Data defects and optimization', '']
  out.push(zh ? '**缺陷**' : '**Defects**')
  const defects = args.dataIssues.map(asBullet).filter(Boolean)
  out.push(...(defects.length ? defects : [zh ? '- 未发现需要单独列出的数据缺陷。' : '- No data defects to list.']))
  out.push('')
  return out
}

function plainAction(text: string): string {
  return text
    .replace(/\*\*/g, '')
    .replace(/^[-*]\s+/, '')
    .replace(/\s+/g, ' ')
    .trim()
}

function sectionRecommendedActions(args: {
  zh: boolean
  datasets: IngestedDataset[]
  dataIssues: string[]
  optimizeSuggestions: string[]
}): string[] {
  const { zh, datasets } = args
  const items: string[] = []
  const push = (text: string) => {
    const line = plainAction(text)
    if (!line) return
    if (items.some((have) => have === line || have.includes(line.slice(0, 28)))) return
    items.push(line)
  }
  for (const ds of datasets) {
    const { groups, trigCol, thrCol } = thresholdBuckets(ds)
    if (trigCol && thrCol) {
      for (const [name, bucket] of groups) {
        const verdict = slackVerdict(bucket, zh)
        if (/偏紧|tight/.test(verdict)) {
          push(
            zh
              ? `上调 ${name} 的阈值，或收窄触发条件。误报高，而且触发值贴着该行阈值。`
              : `Raise the ${name} threshold or tighten the trigger. False positives are high and fires sit on the threshold.`,
          )
        } else if (/过松|loose/.test(verdict)) {
          push(
            zh
              ? `复核 ${name} 的阈值是否过松。触发值普遍远高于该行阈值。`
              : `Review whether the ${name} threshold is too loose. Triggers sit far above it.`,
          )
        }
      }
    }
    const { labCol, fp, ok, blank } = countLabels(ds)
    const labeled = fp + ok
    if (labCol && blank > 0) {
      push(
        zh
          ? `补齐 ${ds.name} 的空标注（${blank} 行）后再决定要不要改阈值。`
          : `Fill the ${blank} blank labels in ${ds.name} before changing a threshold.`,
      )
    }
    if (labCol && labeled && fp / labeled >= 0.4) {
      push(
        zh
          ? `只上调误报高的告警，不要把全部规则一起抬。当前误报占已标注的 ${Math.round((fp / labeled) * 100)}%。`
          : `Raise thresholds only on the noisy alerts. False positives are ${Math.round((fp / labeled) * 100)}% of labeled rows.`,
      )
    }
  }
  for (const issue of args.dataIssues) {
    const line = plainAction(issue)
    if (/空值|缺失|empty/i.test(line)) {
      push(zh ? `补齐或剔除这条数据缺口：${line}` : `Fill or drop this data gap: ${line}`)
    }
  }
  for (const suggestion of args.optimizeSuggestions) push(suggestion)
  if (!items.length) {
    push(zh ? '复核本页结论。若无需改动，勾选表示已确认。' : 'Review this report. Check to confirm no change is needed.')
  }
  const out: string[] = [zh ? '## 推荐操作' : '## Recommended actions', '']
  out.push(zh ? '勾选表示这项已经人工处理。' : 'Check an item when someone has done it.')
  for (const item of items.slice(0, 8)) out.push(`- [ ] ${item}`)
  out.push('')
  return out
}

function thresholdAnswerSections(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 阈值有没有抓住真实风险' : '## Did the threshold catch real risk', '']
  let any = false
  for (const ds of datasets) {
    const { trigCol, thrCol, groups } = thresholdBuckets(ds)
    if (!trigCol || !thrCol || !groups.size) {
      out.push(
        zh
          ? `- **${ds.name}**：没有成对的触发值与阈值列，回答不了“有没有抓住真实风险”。`
          : `- **${ds.name}**: no paired trigger and threshold columns, so this question cannot be answered.`,
      )
      continue
    }
    any = true
    out.push(zh ? `对照 \`${trigCol}\` 与 \`${thrCol}\`（${ds.name}）。` : `Comparing \`${trigCol}\` with \`${thrCol}\` (${ds.name}).`)
    for (const [name, bucket] of groups) {
      const med = bucket.slacks.length
        ? percentile(bucket.slacks.slice().sort((a, b) => a - b), 0.5)
        : Number.NaN
      const slackTxt = Number.isFinite(med) ? `${(med * 100).toFixed(0)}%` : '—'
      out.push(
        zh
          ? `- **${name}**：${slackVerdict(bucket, true)}。n=${bucket.n}，触发≥阈值 ${bucket.above}，低于阈值 ${bucket.below}，中位相对余量 ${slackTxt}。`
          : `- **${name}**: ${slackVerdict(bucket, false)}. n=${bucket.n}, trigger≥threshold ${bucket.above}, below ${bucket.below}, median slack ${slackTxt}.`,
      )
    }
  }
  if (!any && !datasets.length) out.push(zh ? '- （无数据）' : '- (no data)')
  out.push('')

  out.push(zh ? '## 各告警的触发余量' : '## Slack by alert', '')
  for (const ds of datasets) {
    const { groups } = thresholdBuckets(ds)
    if (!groups.size) continue
    out.push(zh ? '| 告警 | 行数 | 触发≥阈值 | 低于阈值 | 中位余量 | 判断 |' : '| Alert | Rows | At/above | Below | Median slack | Verdict |')
    out.push('| --- | --- | --- | --- | --- | --- |')
    for (const [name, bucket] of groups) {
      const med = bucket.slacks.length
        ? `${(percentile(bucket.slacks.slice().sort((a, b) => a - b), 0.5) * 100).toFixed(0)}%`
        : '—'
      out.push(`| ${name} | ${bucket.n} | ${bucket.above} | ${bucket.below} | ${med} | ${slackVerdict(bucket, zh)} |`)
    }
    out.push('')
  }
  out.push(...thresholdCharts(datasets, zh))

  out.push(zh ? '## 有效告警和误报落在阈值哪一侧' : '## Where valid alerts and false positives sit', '')
  for (const ds of datasets) {
    const { labCol, groups } = thresholdBuckets(ds)
    if (!labCol) {
      out.push(zh ? `- **${ds.name}**：没有有效／误报标注列，分不出两侧。` : `- **${ds.name}**: no valid/FP label column.`)
      continue
    }
    for (const [name, bucket] of groups) {
      out.push(
        zh
          ? `- **${name}**：误报在阈值上 ${bucket.fpAbove}、阈值下 ${bucket.fpBelow}；有效在阈值上 ${bucket.okAbove}、阈值下 ${bucket.okBelow}。`
          : `- **${name}**: FP above ${bucket.fpAbove} / below ${bucket.fpBelow}; valid above ${bucket.okAbove} / below ${bucket.okBelow}.`,
      )
    }
  }
  out.push('')
  return out
}

function falsePositiveAnswerSections(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 误报和有效各占多少' : '## False-positive and valid shares', '']
  for (const ds of datasets) {
    const { labCol, fp, ok, blank } = countLabels(ds)
    if (!labCol) {
      out.push(zh ? `- **${ds.name}**：没有标注列，算不出误报占比。` : `- **${ds.name}**: no label column, so FP share is unknown.`)
      continue
    }
    const labeled = fp + ok
    const pct = labeled ? Math.round((fp / labeled) * 100) : null
    out.push(
      zh
        ? `- **${ds.name}**（\`${labCol}\`）：有效 ${ok}，误报 ${fp}${pct != null ? `，误报占已标注的 ${pct}%` : ''}，空标注 ${blank}。`
        : `- **${ds.name}** (\`${labCol}\`): valid ${ok}, FP ${fp}${pct != null ? `, FP ${pct}% of labeled rows` : ''}, blank ${blank}.`,
    )
  }
  out.push(...labelShareChart(datasets, zh, 'fp'))
  out.push('')
  out.push(zh ? '## 哪个告警的误报最高' : '## Which alert has the most false positives', '')
  for (const ds of datasets) {
    const { byName, labCol } = countLabels(ds)
    if (!labCol || !byName.size) continue
    const ranked = [...byName.entries()].sort((a, b) => b[1].fp - a[1].fp || b[1].fp + b[1].ok - (a[1].fp + a[1].ok))
    for (const [name, s] of ranked) {
      const labeled = s.fp + s.ok
      const pct = labeled ? Math.round((s.fp / labeled) * 100) : null
      out.push(
        zh
          ? `- **${name}**：误报 ${s.fp}，有效 ${s.ok}${pct != null ? `（${pct}%）` : ''}，空标注 ${s.blank}。`
          : `- **${name}**: FP ${s.fp}, valid ${s.ok}${pct != null ? ` (${pct}%)` : ''}, blank ${s.blank}.`,
      )
    }
  }
  out.push('')
  out.push(zh ? '## 按现有标注，阈值要不要上调' : '## Should the threshold rise, given these labels', '')
  for (const ds of datasets) {
    const { fp, ok, labCol } = countLabels(ds)
    const { groups } = thresholdBuckets(ds)
    if (!labCol) {
      out.push(zh ? `- **${ds.name}**：没有标注，不能建议上调或保持。` : `- **${ds.name}**: no labels, so no raise/keep call.`)
      continue
    }
    const labeled = fp + ok
    const pct = labeled ? fp / labeled : 0
    const tight = [...groups.values()].some((b) => /偏紧|tight/.test(slackVerdict(b, zh)))
    if (!labeled) {
      out.push(zh ? `- **${ds.name}**：标注都是空的，先补标注再谈上调。` : `- **${ds.name}**: labels are blank; fill them before raising a threshold.`)
    } else if (pct >= 0.4 || tight) {
      out.push(
        zh
          ? `- **${ds.name}**：已标注里误报 ${Math.round(pct * 100)}%。误报高的告警应上调阈值或收窄条件，误报不高的不要一起抬。`
          : `- **${ds.name}**: FP is ${Math.round(pct * 100)}% of labeled rows. Raise the threshold only on the noisy alerts.`,
      )
    } else {
      out.push(
        zh
          ? `- **${ds.name}**：已标注里误报 ${Math.round(pct * 100)}%，证据不够支持整体上调。`
          : `- **${ds.name}**: FP is ${Math.round(pct * 100)}% of labeled rows. That does not support a blanket raise.`,
      )
    }
  }
  out.push('')
  return out
}

function quoteDepthAnswerSections(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 深度和价差的异常在哪里' : '## Where depth and spread look abnormal', '']
  for (const ds of datasets) {
    const depthCol = pickCol(ds.columns, /depth|深度/i)
    const spreadCol = pickCol(ds.columns, /spread|价差|價差/i)
    if (!depthCol && !spreadCol) {
      out.push(zh ? `- **${ds.name}**：没有深度或价差列。` : `- **${ds.name}**: no depth or spread column.`)
      continue
    }
    for (const col of [depthCol, spreadCol].filter(Boolean) as string[]) {
      const nums = numericValues(ds, col).slice().sort((a, b) => a - b)
      if (nums.length < 3) {
        out.push(zh ? `- \`${col}\` 可计算的值少于 3 个。` : `- \`${col}\` has fewer than 3 numeric values.`)
        continue
      }
      const med = percentile(nums, 0.5)
      const p90 = percentile(nums, 0.9)
      out.push(
        zh
          ? `- \`${col}\`：中位 ${fmtHintNum(med)}，P90 ${fmtHintNum(p90)}，最大 ${fmtHintNum(nums[nums.length - 1]!)}。`
          : `- \`${col}\`: median ${fmtHintNum(med)}, P90 ${fmtHintNum(p90)}, max ${fmtHintNum(nums[nums.length - 1]!)}.`,
      )
    }
    for (const col of [depthCol, spreadCol].filter(Boolean) as string[]) {
      out.push(...seriesChart(ds, col, zh))
    }
  }
  out.push('')
  out.push(zh ? '## 偏高样本落在哪些时间和告警' : '## High samples by time and alert', '')
  for (const ds of datasets) {
    const depthCol = pickCol(ds.columns, /depth|深度/i)
    const spreadCol = pickCol(ds.columns, /spread|价差|價差/i)
    for (const col of [depthCol, spreadCol].filter(Boolean) as string[]) {
      const hi = highSamples(ds, col)
      if (!hi.length) continue
      out.push(
        zh
          ? `- \`${col}\` 偏高：${hi.map((x) => `${x.alert || '未命名'} ${x.when} ${fmtHintNum(x.v)}`.trim()).join('、')}`
          : `- \`${col}\` high: ${hi.map((x) => `${x.alert || 'unnamed'} ${x.when} ${fmtHintNum(x.v)}`.trim()).join(', ')}`,
      )
    }
  }
  out.push('')
  out.push(zh ? '## 这些异常相对中位数偏了多少' : '## How far those highs sit from the median', '')
  for (const ds of datasets) {
    const depthCol = pickCol(ds.columns, /depth|深度/i)
    const spreadCol = pickCol(ds.columns, /spread|价差|價差/i)
    for (const col of [depthCol, spreadCol].filter(Boolean) as string[]) {
      const nums = numericValues(ds, col).slice().sort((a, b) => a - b)
      if (nums.length < 3) continue
      const med = percentile(nums, 0.5)
      const p90 = percentile(nums, 0.9)
      const ratio = med !== 0 ? p90 / med : Number.NaN
      out.push(
        zh
          ? `- \`${col}\` 的 P90 是中位数的 ${Number.isFinite(ratio) ? ratio.toFixed(2) : '—'} 倍。`
          : `- \`${col}\` P90 is ${Number.isFinite(ratio) ? ratio.toFixed(2) : '—'}× the median.`,
      )
    }
  }
  out.push('')
  return out
}

function mmAnswerSections(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 做市质量达不达标' : '## Is market-making quality on target', '']
  for (const ds of datasets) {
    const { labCol, fp, ok } = countLabels(ds)
    const labeled = fp + ok
    const okPct = labeled ? Math.round((ok / labeled) * 100) : null
    if (okPct == null) {
      out.push(
        zh
          ? `- **${ds.name}**：没有有效／误报标注${labCol ? '' : '列'}，不能判断达标。`
          : `- **${ds.name}**: no valid/FP labels, so on-target cannot be judged.`,
      )
    } else if (okPct < 60) {
      out.push(zh ? `- **${ds.name}**：有效占比 ${okPct}%，低于 60%，不算达标。` : `- **${ds.name}**: valid share ${okPct}% is under 60%, so not on target.`)
    } else {
      out.push(
        zh
          ? `- **${ds.name}**：有效占比 ${okPct}%，不低于 60%。价差和深度见下一节，对照内部标准。`
          : `- **${ds.name}**: valid share ${okPct}% is at least 60%. Compare spread and depth in the next section with the desk standard.`,
      )
    }
  }
  out.push(...labelShareChart(datasets, zh, 'mm'))
  out.push('')
  out.push(zh ? '## 价差和深度现在是什么水平' : '## Where spread and depth sit', '')
  for (const ds of datasets) {
    const spreadCol = pickCol(ds.columns, /spread|价差|價差/i)
    const depthCol = pickCol(ds.columns, /depth|深度/i)
    for (const [col, unit] of [
      [spreadCol, 'bps'],
      [depthCol, 'USD'],
    ] as const) {
      if (!col) {
        out.push(zh ? `- **${ds.name}**：缺 ${unit === 'bps' ? '价差' : '深度'}列。` : `- **${ds.name}**: missing ${unit === 'bps' ? 'spread' : 'depth'} column.`)
        continue
      }
      const nums = numericValues(ds, col).slice().sort((a, b) => a - b)
      if (!nums.length) {
        out.push(zh ? `- \`${col}\` 没有可计算的数字。` : `- \`${col}\` has no numeric values.`)
        continue
      }
      out.push(
        zh
          ? `- \`${col}\` 中位 ${fmtHintNum(percentile(nums, 0.5))} ${unit}，P90 ${fmtHintNum(percentile(nums, 0.9))} ${unit}。`
          : `- \`${col}\` median ${fmtHintNum(percentile(nums, 0.5))} ${unit}, P90 ${fmtHintNum(percentile(nums, 0.9))} ${unit}.`,
      )
    }
  }
  out.push('')
  out.push(zh ? '## 有效标注能不能支撑达标判断' : '## Do the labels support that call', '')
  for (const ds of datasets) {
    const { labCol, fp, ok, blank } = countLabels(ds)
    if (!labCol) continue
    const labeled = fp + ok
    out.push(
      zh
        ? `- **${ds.name}**：已标注 ${labeled} 行（有效 ${ok}、误报 ${fp}），空标注 ${blank}。${blank > labeled ? '空标注多于已标注，达标结论要打折。' : '已标注够用来做这次判断。'}`
        : `- **${ds.name}**: labeled ${labeled} (valid ${ok}, FP ${fp}), blank ${blank}. ${blank > labeled ? 'Blanks outnumber labels, so discount the call.' : 'Labels are enough for this call.'}`,
    )
  }
  out.push('')
  return out
}

function profileAnswerSections(
  datasets: IngestedDataset[],
  profiles: DatasetTableProfile[],
  lang: AppLang,
  zh: boolean,
): string[] {
  const list = profiles.length ? profiles : datasets.map((d) => buildDatasetTableProfile(d, lang))
  const out: string[] = [zh ? '## 这张表是做什么的' : '## What this table is for', '']
  if (!list.length) out.push(zh ? '- （无数据）' : '- (no data)')
  for (const p of list) {
    out.push(zh ? `- **${p.name}**：${p.purpose}` : `- **${p.name}**: ${p.purpose}`)
  }
  out.push('')
  out.push(zh ? '## 表头、行数和列数' : '## Headers, rows, and columns', '')
  for (const p of list) {
    out.push(
      zh
        ? `- **${p.name}**：${p.rowCount.toLocaleString()} 行 × ${p.columnCount} 列。表头：${p.headers.join('、')}。`
        : `- **${p.name}**: ${p.rowCount.toLocaleString()} rows × ${p.columnCount} columns. Headers: ${p.headers.join(', ')}.`,
    )
  }
  out.push('')
  out.push(zh ? '## 缺失最多的列是哪些' : '## Columns with the most missing values', '')
  for (const p of list) {
    const top = p.missing.slice(0, 5)
    if (!top.length) {
      out.push(zh ? `- **${p.name}**：没有缺失。` : `- **${p.name}**: no missing values.`)
      continue
    }
    out.push(
      zh
        ? `- **${p.name}** 整体缺失约 ${p.missingOverallPct}%。最高的是 ${top.map((m) => `\`${m.column}\` ${m.pct}%`).join('、')}。`
        : `- **${p.name}** overall missing ~${p.missingOverallPct}%. Highest: ${top.map((m) => `\`${m.column}\` ${m.pct}%`).join(', ')}.`,
    )
    if (top.length >= 2) {
      out.push(
        ...chartFence(lang, {
          id: `miss_${p.datasetId}`,
          title: zh ? `${p.name} 的缺失率` : `Missing rate in ${p.name}`,
          kind: 'bar',
          kindLabel: chartKindLabel('bar', lang),
          labels: top.map((m) => m.column),
          values: top.map((m) => m.pct),
          xLabel: zh ? '字段' : 'Field',
          yLabel: zh ? '缺失率 %' : 'Missing %',
          zeroBased: true,
        }),
      )
    }
  }
  out.push('')
  return out
}

function labelAuditAnswerSections(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 标注能不能用来复核' : '## Can the labels be audited', '']
  for (const ds of datasets) {
    const { labCol, fp, ok, blank } = countLabels(ds)
    out.push(
      labCol
        ? zh
          ? `- **${ds.name}**：标注列 \`${labCol}\` 可用。有效 ${ok}，误报 ${fp}，空 ${blank}。`
          : `- **${ds.name}**: label column \`${labCol}\` is usable. Valid ${ok}, FP ${fp}, blank ${blank}.`
        : zh
          ? `- **${ds.name}**：没有标注列，复核做不了。`
          : `- **${ds.name}**: no label column, so an audit cannot start.`,
    )
  }
  out.push('')
  out.push(zh ? '## 有效、误报和空标注各有多少' : '## Valid, false-positive, and blank counts', '')
  for (const ds of datasets) {
    const { byName, labCol } = countLabels(ds)
    if (!labCol) continue
    for (const [name, s] of byName) {
      out.push(zh ? `- **${name}**：有效 ${s.ok}，误报 ${s.fp}，空 ${s.blank}。` : `- **${name}**: valid ${s.ok}, FP ${s.fp}, blank ${s.blank}.`)
    }
  }
  out.push('')
  out.push(zh ? '## 哪些告警的标注最不干净' : '## Which alerts have the messiest labels', '')
  for (const ds of datasets) {
    const ranked = [...countLabels(ds).byName.entries()].sort(
      (a, b) => b[1].blank + b[1].fp - (a[1].blank + a[1].fp),
    )
    const top = ranked[0]
    if (!top) continue
    out.push(
      zh
        ? `- 最不干净的是 **${top[0]}**（空 ${top[1].blank} + 误报 ${top[1].fp}）。`
        : `- Messiest is **${top[0]}** (blank ${top[1].blank} + FP ${top[1].fp}).`,
    )
  }
  out.push('')
  return out
}

function marketSeriesAnswerSections(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 序列的水平和波动' : '## Level and variation of the series', '']
  for (const ds of datasets) {
    const cols = ds.columns.filter((c) => numericValues(ds, c).length >= 3).slice(0, 4)
    if (!cols.length) {
      out.push(zh ? `- **${ds.name}**：没有足够的数值列。` : `- **${ds.name}**: not enough numeric columns.`)
      continue
    }
    for (const col of cols) {
      const nums = numericValues(ds, col).slice().sort((a, b) => a - b)
      out.push(
        zh
          ? `- \`${col}\` 中位 ${fmtHintNum(percentile(nums, 0.5))}，P90 ${fmtHintNum(percentile(nums, 0.9))}，最小 ${fmtHintNum(nums[0]!)}，最大 ${fmtHintNum(nums[nums.length - 1]!)}。`
          : `- \`${col}\` median ${fmtHintNum(percentile(nums, 0.5))}, P90 ${fmtHintNum(percentile(nums, 0.9))}, min ${fmtHintNum(nums[0]!)}, max ${fmtHintNum(nums[nums.length - 1]!)}.`,
      )
    }
  }
  out.push('')
  out.push(zh ? '## 极值出现在什么位置' : '## Where the extremes land', '')
  for (const ds of datasets) {
    const timeCol = pickCol(ds.columns, TIME_COL)
    const nameCol = pickCol(ds.columns, ALERT_NAME_COLS)
    const cols = ds.columns.filter((c) => numericValues(ds, c).length >= 3).slice(0, 3)
    for (const col of cols) {
      let best: { v: number; when: string; alert: string } | null = null
      for (const row of ds.rows) {
        const raw = String(row[col] ?? '').trim()
        if (!raw) continue
        const v = Number(raw.replace(/,/g, ''))
        if (!Number.isFinite(v)) continue
        if (!best || v > best.v) {
          best = {
            v,
            when: timeCol ? shortTimeLabel(String(row[timeCol] || '')) : '',
            alert: nameCol ? String(row[nameCol] || '') : '',
          }
        }
      }
      if (!best) continue
      out.push(
        zh
          ? `- \`${col}\` 最大 ${fmtHintNum(best.v)}，出现在 ${best.alert || '未命名'} ${best.when}。`
          : `- \`${col}\` max ${fmtHintNum(best.v)} at ${best.alert || 'unnamed'} ${best.when}.`,
      )
    }
  }
  out.push('')
  out.push(zh ? '## 时间上有没有断档' : '## Are there gaps in time', '')
  for (const ds of datasets) {
    const timeCol = pickCol(ds.columns, TIME_COL)
    if (!timeCol) {
      out.push(zh ? `- **${ds.name}**：没有时间列，看不出断档。` : `- **${ds.name}**: no time column, so gaps are unknown.`)
      continue
    }
    const stamps = ds.rows.map((r) => Date.parse(String(r[timeCol] || ''))).filter((n) => Number.isFinite(n)).sort((a, b) => a - b)
    if (stamps.length < 2) {
      out.push(zh ? `- **${ds.name}**：可解析的时间点少于 2 个。` : `- **${ds.name}**: fewer than 2 parseable timestamps.`)
      continue
    }
    let maxGap = 0
    for (let i = 1; i < stamps.length; i++) maxGap = Math.max(maxGap, stamps[i]! - stamps[i - 1]!)
    const hours = maxGap / 36e5
    out.push(
      zh
        ? `- **${ds.name}**：${stamps.length} 个时间点，最大间隔约 ${hours.toFixed(1)} 小时。`
        : `- **${ds.name}**: ${stamps.length} timestamps, largest gap about ${hours.toFixed(1)} hours.`,
    )
  }
  out.push('')
  return out
}

function alertLogAnswerSections(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 日志里有哪些告警' : '## Which alerts are in the log', '']
  for (const ds of datasets) {
    const { byName, nameCol } = countLabels(ds)
    if (!nameCol) {
      out.push(zh ? `- **${ds.name}**：没有告警名列，共 ${ds.rowCount} 行。` : `- **${ds.name}**: no alert-name column, ${ds.rowCount} rows.`)
      continue
    }
    const bits = [...byName.entries()].map(([name, s]) => `${name} ${s.fp + s.ok + s.blank}`)
    out.push(zh ? `- **${ds.name}**：${bits.join('、')}。` : `- **${ds.name}**: ${bits.join(', ')}.`)
  }
  out.push('')
  out.push(zh ? '## 触发值相对阈值处在什么位置' : '## Where triggers sit versus thresholds', '')
  out.push(...thresholdAnswerSections(datasets, zh).filter((line) => !line.startsWith('## ')))
  out.push(zh ? '## 有效标注在告警之间怎么分布' : '## How valid labels split across alerts', '')
  for (const ds of datasets) {
    const { byName, labCol } = countLabels(ds)
    if (!labCol) {
      out.push(zh ? `- **${ds.name}**：没有标注列。` : `- **${ds.name}**: no label column.`)
      continue
    }
    for (const [name, s] of byName) {
      out.push(zh ? `- **${name}**：有效 ${s.ok}，误报 ${s.fp}。` : `- **${name}**: valid ${s.ok}, FP ${s.fp}.`)
    }
  }
  out.push('')
  return out
}

function coverageAnswerSections(datasets: IngestedDataset[], zh: boolean): string[] {
  const expected: { re: RegExp; zh: string; en: string }[] = [
    { re: /mark/i, zh: '标记价格', en: 'mark price' },
    { re: /index/i, zh: '指数价格', en: 'index price' },
    { re: /funding/i, zh: '资金费率', en: 'funding' },
    { re: /open_interest|持仓/i, zh: '持仓量', en: 'open interest' },
    { re: /liq|强平/i, zh: '强平', en: 'liquidation' },
    { re: /spread|价差|價差/i, zh: '价差', en: 'spread' },
    { re: /depth|深度/i, zh: '深度', en: 'depth' },
  ]
  const out: string[] = [zh ? '## 现有字段覆盖了哪些永续风险' : '## Which perp risks the columns already cover', '']
  for (const ds of datasets) {
    const hit = expected.filter((e) => ds.columns.some((c) => e.re.test(c)))
    out.push(
      zh
        ? `- **${ds.name}** 已有：${hit.length ? hit.map((e) => e.zh).join('、') : '没有对上常见永续风险字段'}。`
        : `- **${ds.name}** covers: ${hit.length ? hit.map((e) => e.en).join(', ') : 'none of the usual perp risk fields'}.`,
    )
  }
  out.push('')
  out.push(zh ? '## 表里还缺哪些常见风险字段' : '## Which usual risk fields are absent', '')
  for (const ds of datasets) {
    const miss = expected.filter((e) => !ds.columns.some((c) => e.re.test(c)))
    out.push(
      zh
        ? `- **${ds.name}** 缺少：${miss.length ? miss.map((e) => e.zh).join('、') : '上述常见字段都在'}。`
        : `- **${ds.name}** missing: ${miss.length ? miss.map((e) => e.en).join(', ') : 'none of the usual fields'}.`,
    )
  }
  out.push('')
  out.push(zh ? '## 已有字段里哪些几乎是空的' : '## Which present fields are nearly empty', '')
  for (const ds of datasets) {
    const profiles = profileColumns(ds)
    const hot = profiles.filter((p) => p.empty / Math.max(1, p.empty + p.nonEmpty) >= 0.2)
    out.push(
      hot.length
        ? zh
          ? `- **${ds.name}**：${hot.map((p) => `\`${p.name}\` 空 ${Math.round((p.empty / Math.max(1, p.empty + p.nonEmpty)) * 100)}%`).join('、')}。`
          : `- **${ds.name}**: ${hot.map((p) => `\`${p.name}\` ${Math.round((p.empty / Math.max(1, p.empty + p.nonEmpty)) * 100)}% empty`).join(', ')}.`
        : zh
          ? `- **${ds.name}**：没有空值超过 20% 的列。`
          : `- **${ds.name}**: no column is more than 20% empty.`,
    )
  }
  out.push('')
  return out
}

function generalAnswerSections(
  datasets: IngestedDataset[],
  profiles: DatasetTableProfile[],
  question: string,
  lang: AppLang,
  zh: boolean,
): string[] {
  const out: string[] = [zh ? '## 对这个问题的回答' : '## Answer to the question', '']
  const q = question.trim()
  if (q) out.push(zh ? `问题：${q.slice(0, 240)}` : `Question: ${q.slice(0, 240)}`)
  const topic = q ? groundedTopicSupplement(q, datasets, lang) : ''
  if (topic) {
    for (const line of topic.split('\n')) {
      const m = line.match(/^#{1,6}\s+(.*)$/)
      out.push(m ? `**${m[1]}**` : line)
    }
  } else {
    const list = profiles.length ? profiles : datasets.map((d) => buildDatasetTableProfile(d, lang))
    for (const p of list) {
      out.push(zh ? `- **${p.name}**：${p.purpose}` : `- **${p.name}**: ${p.purpose}`)
    }
    if (!list.length) out.push(zh ? '- （无数据）' : '- (no data)')
  }
  out.push('')
  out.push(zh ? '## 表内能核对的依据' : '## Facts you can check in the table', '')
  const list = profiles.length ? profiles : datasets.map((d) => buildDatasetTableProfile(d, lang))
  for (const p of list) {
    out.push(
      zh
        ? `- **${p.name}**：${p.rowCount.toLocaleString()} 行 × ${p.columnCount} 列，表头 ${p.headers.slice(0, 8).join('、')}。`
        : `- **${p.name}**: ${p.rowCount.toLocaleString()} rows × ${p.columnCount} columns, headers ${p.headers.slice(0, 8).join(', ')}.`,
    )
  }
  out.push('')
  return out
}

function mdTable(headers: string[], rows: Record<string, string>[]): string[] {
  if (!headers.length || !rows.length) return []
  const cell = (v: string) => v.replace(/\|/g, '\\|').replace(/\n/g, ' ').slice(0, 40)
  return [
    `| ${headers.join(' | ')} |`,
    `| ${headers.map(() => '---').join(' | ')} |`,
    ...rows.map((r) => `| ${headers.map((h) => cell(String(r[h] ?? ''))).join(' | ')} |`),
    '',
  ]
}

function appendixUploaded(profiles: DatasetTableProfile[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 附件 · 上传数据' : '## Appendix · Uploaded data', '']
  if (!profiles.length) {
    out.push(zh ? '- （无上传数据）' : '- (no uploaded data)', '')
    return out
  }
  for (const p of profiles) {
    out.push(`### ${p.name}`)
    out.push(
      zh
        ? `- ${p.originalRowCount.toLocaleString()} 行进入工作集 ${p.rowCount.toLocaleString()} 行 × ${p.columnCount} 列。用途：${p.purpose}`
        : `- Raw ${p.originalRowCount.toLocaleString()} → working ${p.rowCount.toLocaleString()} rows × ${p.columnCount} columns. Purpose: ${p.purpose}`,
    )
    out.push(zh ? `- 表头：${p.headers.join('、')}` : `- Headers: ${p.headers.join(', ')}`)
    out.push(zh ? '**前 5 行**' : '**First 5 rows**')
    out.push(...mdTable(p.rowPreview.headers, p.rowPreview.top))
    out.push(zh ? '**后 5 行**' : '**Last 5 rows**')
    out.push(...mdTable(p.rowPreview.headers, p.rowPreview.bottom))
  }
  return out
}

function appendixDistribution(datasets: IngestedDataset[], zh: boolean): string[] {
  const lang = reportLang(zh)
  const out: string[] = [zh ? '## 附件 · 分布分析' : '## Appendix · Distributions', '']
  let any = false
  for (const ds of datasets) {
    const cols = ds.columns.filter((c) => numericValues(ds, c).length >= 3).slice(0, 6)
    if (!cols.length) continue
    any = true
    out.push(`### ${ds.name}`)
    out.push(zh ? '| 字段 | n | 最小 | P50 | P90 | 最大 |' : '| Field | n | Min | P50 | P90 | Max |')
    out.push('| --- | --- | --- | --- | --- | --- |')
    let drawn = 0
    for (const col of cols) {
      const nums = numericValues(ds, col).slice().sort((a, b) => a - b)
      out.push(
        `| ${col} | ${nums.length} | ${fmtHintNum(nums[0]!)} | ${fmtHintNum(percentile(nums, 0.5))} | ${fmtHintNum(percentile(nums, 0.9))} | ${fmtHintNum(nums[nums.length - 1]!)} |`,
      )
      const hist = buildHistogram(nums, 6)
      if (drawn < 3 && hist.values.length >= 2 && hist.values.some((v) => v > 0)) {
        drawn += 1
        out.push(
          ...chartFence(lang, {
            id: `dist_${ds.id}_${col}`,
            title: zh ? `${col} 的分布` : `Distribution of ${col}`,
            kind: 'bar',
            kindLabel: chartKindLabel('bar', lang),
            labels: hist.labels,
            values: hist.values,
            xLabel: col,
            yLabel: zh ? '笔数' : 'Count',
            zeroBased: true,
          }),
        )
      }
    }
    out.push('')
  }
  if (!any) out.push(zh ? '- 没有足够的数值列可做分布。' : '- Not enough numeric columns for a distribution.', '')
  return out
}

function appendixAudit(entries: AoAuditEntry[], lang: AppLang, zh: boolean): string[] {
  const out: string[] = [zh ? '## 附件 · 操作日志留痕' : '## Appendix · Audit trail', '']
  if (!entries.length) {
    out.push(zh ? '- 尚无操作留痕。' : '- No audit entries yet.', '')
    return out
  }
  out.push('```', formatAoAuditLog(entries, lang), '```', '')
  return out
}

function appendixDialogue(followUps: AoFollowUpTurn[], zh: boolean): string[] {
  const turns = followUps.filter((t) => t.content.trim())
  if (!turns.length) return []
  const out: string[] = [zh ? '## 附件 · 对话记录' : '## Appendix · Dialogue', '']
  for (const turn of turns) {
    const who = turn.role === 'user' ? (zh ? '你' : 'You') : zh ? '助手' : 'Assistant'
    out.push(`**${who}**`, turn.content.trim(), '')
  }
  return out
}


function mdCell(v: string): string {
  const t = v.replace(/\|/g, '\\|').replace(/\n/g, ' ').trim()
  return (t || '—').slice(0, 72)
}

function rowWhenAlert(ds: IngestedDataset, row: Record<string, string>): { when: string; alert: string } {
  const timeCol = pickCol(ds.columns, TIME_COL)
  const nameCol = pickCol(ds.columns, ALERT_NAME_COLS)
  return {
    when: timeCol ? shortTimeLabel(String(row[timeCol] || '')) || '—' : '—',
    alert: nameCol ? String(row[nameCol] || '').trim() || '—' : ds.name,
  }
}

function numCell(row: Record<string, string>, col?: string): number {
  if (!col) return Number.NaN
  const raw = String(row[col] ?? '').trim()
  if (!raw) return Number.NaN
  const n = Number(raw.replace(/,/g, ''))
  return Number.isFinite(n) ? n : Number.NaN
}

/** Row-level reading for the main text: what each fire did relative to its threshold. */
function thresholdRowSection(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 逐行看阈值有没有拦住' : '## Each row against its threshold', '']
  let any = false
  for (const ds of datasets) {
    const trigCol = pickCol(ds.columns, /^trigger[_\s-]?value$/i) || pickCol(ds.columns, VALUE_COL)
    const thrCol = pickCol(ds.columns, /threshold|阈值|閥值|门限|門限/i)
    const labCol = pickCol(ds.columns, LABEL_VALID_COLS)
    if (!trigCol || !thrCol) continue
    any = true
    let crossedValid = 0
    let crossedFp = 0
    let crossedOpen = 0
    let belowValid = 0
    let belowOther = 0
    let missing = 0
    const lines: string[] = []
    const cap = 24
    for (const row of ds.rows) {
      if (lines.length >= cap) break
      const tv = numCell(row, trigCol)
      const th = numCell(row, thrCol)
      const lab = labCol ? String(row[labCol] ?? '').trim() : ''
      const kind = labelKind(lab)
      const { when, alert } = rowWhenAlert(ds, row)
      let slack = '—'
      let note = zh ? '缺触发值或阈值，这一行不能判断' : 'Missing trigger or threshold, so this row cannot be judged'
      if (Number.isFinite(tv) && Number.isFinite(th) && th !== 0) {
        slack = `${(((tv - th) / Math.abs(th)) * 100).toFixed(0)}%`
        if (tv >= th && kind === 'ok') {
          crossedValid += 1
          note = zh ? '越过阈值，并标为有效' : 'Crossed the threshold and is labeled valid'
        } else if (tv >= th && kind === 'fp') {
          crossedFp += 1
          note = zh ? '越过阈值，但标成误报' : 'Crossed the threshold but is labeled a false positive'
        } else if (tv >= th) {
          crossedOpen += 1
          note = zh ? '越过阈值，没有有效／误报标注' : 'Crossed the threshold with no valid/FP label'
        } else if (kind === 'ok') {
          belowValid += 1
          note = zh ? '没有越过阈值，却标为有效，要防漏报' : 'Stayed under the threshold but is labeled valid'
        } else {
          belowOther += 1
          note = zh ? '没有越过阈值' : 'Stayed under the threshold'
        }
      } else missing += 1
      lines.push(
        `| ${mdCell(when)} | ${mdCell(alert)} | ${Number.isFinite(tv) ? fmtHintNum(tv) : '—'} | ${Number.isFinite(th) ? fmtHintNum(th) : '—'} | ${slack} | ${mdCell(lab || '—')} | ${note} |`,
      )
    }
    const judged = crossedValid + crossedFp + crossedOpen + belowValid + belowOther
    out.push(
      zh
        ? `${ds.name} 共 ${ds.rowCount} 行。能对照的 ${judged} 行里，越过且有效 ${crossedValid}，越过但误报 ${crossedFp}，越过但没标注 ${crossedOpen}，没越过却标有效 ${belowValid}，没越过 ${belowOther}，缺数 ${missing}。相对余量 = (触发值 − 阈值) / |阈值|。`
        : `${ds.name} has ${ds.rowCount} rows. Of ${judged} comparable rows: crossed and valid ${crossedValid}, crossed and false positive ${crossedFp}, crossed unlabeled ${crossedOpen}, under but valid ${belowValid}, under ${belowOther}, missing ${missing}. Slack = (trigger − threshold) / |threshold|.`,
    )
    out.push(
      zh
        ? '| 时间 | 告警 | 触发值 | 阈值 | 相对余量 | 标注 | 这一行说明什么 |'
        : '| Time | Alert | Trigger | Threshold | Slack | Label | What this row says |',
    )
    out.push('| --- | --- | --- | --- | --- | --- | --- |')
    out.push(...lines)
    if (ds.rowCount > lines.length) {
      out.push(
        zh
          ? `只展开前 ${lines.length} 行，其余 ${ds.rowCount - lines.length} 行没有逐条写入。`
          : `Only the first ${lines.length} rows are listed; ${ds.rowCount - lines.length} more are not spelled out.`,
      )
    }
    out.push('')
    out.push(...seriesChart(ds, trigCol, zh))
  }
  if (!any) out.push(zh ? '- 没有成对的触发值和阈值，做不了逐行对照。' : '- No paired trigger and threshold, so rows cannot be read this way.')
  out.push('')
  return out
}

function depthRowSection(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 逐行看深度和价差' : '## Each row of depth and spread', '']
  let any = false
  for (const ds of datasets) {
    const depthCol = pickCol(ds.columns, /depth|深度/i)
    const spreadCol = pickCol(ds.columns, /spread|价差|價差/i)
    if (!depthCol && !spreadCol) continue
    any = true
    const depthNums = depthCol ? numericValues(ds, depthCol).slice().sort((a, b) => a - b) : []
    const spreadNums = spreadCol ? numericValues(ds, spreadCol).slice().sort((a, b) => a - b) : []
    const depthMed = depthNums.length ? percentile(depthNums, 0.5) : Number.NaN
    const spreadMed = spreadNums.length ? percentile(spreadNums, 0.5) : Number.NaN
    let depthHigh = 0
    let spreadHigh = 0
    const lines: string[] = []
    for (const row of ds.rows) {
      if (lines.length >= 24) break
      const depth = numCell(row, depthCol)
      const spread = numCell(row, spreadCol)
      if (Number.isFinite(depth) && Number.isFinite(depthMed) && depth > depthMed) depthHigh += 1
      if (Number.isFinite(spread) && Number.isFinite(spreadMed) && spread > spreadMed) spreadHigh += 1
      const { when, alert } = rowWhenAlert(ds, row)
      const depthNote = !Number.isFinite(depth)
        ? '—'
        : Number.isFinite(depthMed) && depthMed !== 0
          ? `${((depth / depthMed) * 100).toFixed(0)}%`
          : fmtHintNum(depth)
      const spreadNote = !Number.isFinite(spread)
        ? '—'
        : Number.isFinite(spreadMed) && spreadMed !== 0
          ? `${((spread / spreadMed) * 100).toFixed(0)}%`
          : fmtHintNum(spread)
      lines.push(
        `| ${mdCell(when)} | ${mdCell(alert)} | ${Number.isFinite(depth) ? fmtHintNum(depth) : '—'} | ${depthNote} | ${Number.isFinite(spread) ? fmtHintNum(spread) : '—'} | ${spreadNote} |`,
      )
    }
    out.push(
      zh
        ? `${ds.name}：深度中位 ${Number.isFinite(depthMed) ? fmtHintNum(depthMed) : '—'}，价差中位 ${Number.isFinite(spreadMed) ? fmtHintNum(spreadMed) : '—'}。下表「占中位」高于 100% 就是比该列中位数更高。深度高于中位 ${depthHigh} 行，价差高于中位 ${spreadHigh} 行。`
        : `${ds.name}: depth median ${Number.isFinite(depthMed) ? fmtHintNum(depthMed) : '—'}, spread median ${Number.isFinite(spreadMed) ? fmtHintNum(spreadMed) : '—'}. A share above 100% is higher than that column’s median. Depth above median: ${depthHigh} rows. Spread above median: ${spreadHigh} rows.`,
    )
    out.push(
      zh
        ? '| 时间 | 告警 | 深度 | 深度占中位 | 价差 | 价差占中位 |'
        : '| Time | Alert | Depth | Depth vs median | Spread | Spread vs median |',
    )
    out.push('| --- | --- | --- | --- | --- | --- |')
    out.push(...lines)
    out.push('')
  }
  if (!any) out.push(zh ? '- 没有深度或价差列。' : '- No depth or spread column.')
  out.push('')
  return out
}

function mmRowSection(datasets: IngestedDataset[], zh: boolean): string[] {
  const out: string[] = [zh ? '## 逐行看价差、深度和标注' : '## Each row of spread, depth, and label', '']
  let any = false
  for (const ds of datasets) {
    const spreadCol = pickCol(ds.columns, /spread|价差|價差/i)
    const depthCol = pickCol(ds.columns, /depth|深度/i)
    const labCol = pickCol(ds.columns, LABEL_VALID_COLS)
    if (!spreadCol && !depthCol && !labCol) continue
    any = true
    const spreadNums = spreadCol ? numericValues(ds, spreadCol).slice().sort((a, b) => a - b) : []
    const depthNums = depthCol ? numericValues(ds, depthCol).slice().sort((a, b) => a - b) : []
    const spreadMed = spreadNums.length ? percentile(spreadNums, 0.5) : Number.NaN
    const depthMed = depthNums.length ? percentile(depthNums, 0.5) : Number.NaN
    let wideAndFp = 0
    let thinAndValid = 0
    const lines: string[] = []
    for (const row of ds.rows) {
      if (lines.length >= 24) break
      const spread = numCell(row, spreadCol)
      const depth = numCell(row, depthCol)
      const lab = labCol ? String(row[labCol] ?? '').trim() : ''
      const kind = labelKind(lab)
      const wide = Number.isFinite(spread) && Number.isFinite(spreadMed) && spread > spreadMed
      const thin = Number.isFinite(depth) && Number.isFinite(depthMed) && depth < depthMed
      if (wide && kind === 'fp') wideAndFp += 1
      if (thin && kind === 'ok') thinAndValid += 1
      const { when, alert } = rowWhenAlert(ds, row)
      const note = [
        wide ? (zh ? '价差高于中位' : 'spread above median') : '',
        thin ? (zh ? '深度低于中位' : 'depth below median') : '',
        kind === 'fp' ? (zh ? '误报' : 'false positive') : kind === 'ok' ? (zh ? '有效' : 'valid') : '',
      ]
        .filter(Boolean)
        .join(zh ? '，' : ', ')
      lines.push(
        `| ${mdCell(when)} | ${mdCell(alert)} | ${Number.isFinite(spread) ? fmtHintNum(spread) : '—'} | ${Number.isFinite(depth) ? fmtHintNum(depth) : '—'} | ${mdCell(lab || '—')} | ${note || '—'} |`,
      )
    }
    out.push(
      zh
        ? `${ds.name} 的价差中位 ${Number.isFinite(spreadMed) ? fmtHintNum(spreadMed) : '—'} bps，深度中位 ${Number.isFinite(depthMed) ? fmtHintNum(depthMed) : '—'}。价差高于中位且标为误报 ${wideAndFp} 行；深度低于中位且标为有效 ${thinAndValid} 行。`
        : `${ds.name}: spread median ${Number.isFinite(spreadMed) ? fmtHintNum(spreadMed) : '—'} bps, depth median ${Number.isFinite(depthMed) ? fmtHintNum(depthMed) : '—'}. Wide spread and false positive: ${wideAndFp}. Thin depth and valid: ${thinAndValid}.`,
    )
    out.push(
      zh
        ? '| 时间 | 告警 | 价差 | 深度 | 标注 | 相对中位 |'
        : '| Time | Alert | Spread | Depth | Label | Versus median |',
    )
    out.push('| --- | --- | --- | --- | --- | --- |')
    out.push(...lines)
    out.push('')
    if (spreadCol) out.push(...seriesChart(ds, spreadCol, zh))
  }
  if (!any) out.push(zh ? '- 没有价差、深度或标注列。' : '- No spread, depth, or label column.')
  out.push('')
  return out
}

function columnDetailSection(datasets: IngestedDataset[], lang: AppLang, zh: boolean): string[] {
  const out: string[] = [zh ? '## 每一列现在长什么样' : '## What each column looks like', '']
  for (const ds of datasets) {
    const cols = profileColumns(ds)
    const purpose = inferTablePurpose(ds.columns, ds.name, lang).purpose
    out.push(`### ${ds.name}`)
    out.push(zh ? `- 用途：${purpose}` : `- Purpose: ${purpose}`)
    out.push(zh ? '| 字段 | 非空 | 空值 | 缺失率 | 例子 |' : '| Field | Filled | Empty | Missing | Example |')
    out.push('| --- | --- | --- | --- | --- |')
    const complete: string[] = []
    const thin: string[] = []
    for (const c of cols) {
      const total = c.empty + c.nonEmpty
      const pct = total ? Math.round((c.empty / total) * 100) : 0
      const example = ds.rows.map((r) => String(r[c.name] ?? '').trim()).find(Boolean) || '—'
      out.push(`| ${mdCell(c.name)} | ${c.nonEmpty} | ${c.empty} | ${pct}% | ${mdCell(example)} |`)
      if (pct === 0) complete.push(c.name)
      else if (pct >= 20) thin.push(`${c.name} ${pct}%`)
    }
    out.push('')
    out.push(
      zh
        ? `整表 ${ds.rowCount} 行、${cols.length} 列。没有空值的列：${complete.slice(0, 10).join('、') || '无'}。空值达到 20% 的列：${thin.join('、') || '无'}。`
        : `${ds.rowCount} rows and ${cols.length} columns. No empties: ${complete.slice(0, 10).join(', ') || 'none'}. At least 20% empty: ${thin.join(', ') || 'none'}.`,
    )
    out.push('')
  }
  if (!datasets.length) out.push(zh ? '- （无数据）' : '- (no data)', '')
  return out
}

function presetAnswerSections(args: {
  templateId: AoReportTemplateId
  datasets: IngestedDataset[]
  profiles: DatasetTableProfile[]
  question: string
  lang: AppLang
  zh: boolean
}): string[] {
  const { zh, datasets, lang } = args
  const base =
    args.templateId === 'threshold_optimize'
      ? thresholdAnswerSections(datasets, zh)
      : args.templateId === 'false_positive'
        ? falsePositiveAnswerSections(datasets, zh)
        : args.templateId === 'quote_depth'
          ? quoteDepthAnswerSections(datasets, zh)
          : args.templateId === 'mm_quality'
            ? mmAnswerSections(datasets, zh)
            : args.templateId === 'data_profile'
              ? profileAnswerSections(datasets, args.profiles, lang, zh)
              : args.templateId === 'label_audit'
                ? labelAuditAnswerSections(datasets, zh)
                : args.templateId === 'market_series'
                  ? marketSeriesAnswerSections(datasets, zh)
                  : args.templateId === 'alert_log_review'
                    ? alertLogAnswerSections(datasets, zh)
                    : args.templateId === 'coverage_gap'
                      ? coverageAnswerSections(datasets, zh)
                      : generalAnswerSections(datasets, args.profiles, args.question, lang, zh)
  const extra =
    args.templateId === 'quote_depth' || args.templateId === 'market_series'
      ? depthRowSection(datasets, zh)
      : args.templateId === 'mm_quality'
        ? mmRowSection(datasets, zh)
        : args.templateId === 'threshold_optimize' ||
            args.templateId === 'false_positive' ||
            args.templateId === 'label_audit' ||
            args.templateId === 'alert_log_review'
          ? thresholdRowSection(datasets, zh)
          : columnDetailSection(datasets, lang, zh)
  return [...base, ...extra]
}


/**
 * Full report for one preset (or heuristic template).
 * Answer sections differ by template. Data defects and optimization are a single section.
 */
export function buildComprehensiveAoReport(args: {
  mode: DeskMode
  lang: AppLang
  datasets: IngestedDataset[]
  profiles?: DatasetTableProfile[]
  directions?: OptimizeDirectionId[]
  alertName?: string
  notes?: string
  result?: AnalysisResult | null
  followUps?: AoFollowUpTurn[]
  audit?: AoAuditEntry[]
  steps?: StatusStep[]
  retrieveDetail?: string
  charts?: ChartSpec[]
  /** Preset question that seeded this report thread. */
  questionId?: AoQuestionId | null
}): AoReportBundle {
  const zh = args.lang !== 'en'
  const profiles =
    args.profiles?.length ? args.profiles : buildDatasetTableProfiles(args.datasets, args.lang)
  const followUps = args.followUps || []
  const followUpThemes = deriveFollowUpThemes(followUps)
  const extraAsks = followUps.filter(
    (t) => t.role === 'user' && t.content.trim() && !/^【|^\[/.test(t.content.trim()),
  )
  const customized = followUpThemes.length > 0 && extraAsks.length > 0
  const templateId = resolveAoReportTemplate({
    mode: args.mode,
    datasets: args.datasets,
    directions: args.directions,
    lang: args.lang,
    questionId: args.questionId,
  })
  let templateLabel = aoReportTemplateLabel(templateId, args.lang)
  if (customized) {
    templateLabel = zh
      ? `${templateLabel}（已按追问定制）`
      : `${templateLabel} (customized from follow-ups)`
  }
  const result =
    args.result ||
    (args.mode === 'alert_optimize'
      ? analyzeAlertOptimize({
          datasets: args.datasets,
          alertName: args.alertName || '',
          directions: args.directions || [],
          notes: args.notes || '',
          lang: args.lang,
        })
      : analyzeLocally({
          datasets: args.datasets,
          question:
            args.notes ||
            followUps.filter((t) => t.role === 'user').slice(-1)[0]?.content ||
            '',
          lang: args.lang,
        }))

  const asked =
    args.notes?.trim() ||
    [...followUps].reverse().find((t) => t.role === 'user')?.content ||
    ''
  const meta: string[] = [
    `# ${templateLabel}`,
    '',
    zh
      ? `- 模板：\`${templateId}\`${customized ? ' · **已按追问定制**' : ''} · 模式：${args.mode === 'alert_optimize' ? '告警优化' : '通用分析'}`
      : `- Template: \`${templateId}\`${customized ? ' · **customized from follow-ups**' : ''} · mode: ${args.mode}`,
    args.questionId
      ? zh
        ? `- 预设问题：\`${args.questionId}\``
        : `- Preset question: \`${args.questionId}\``
      : '',
    args.mode === 'alert_optimize' && args.alertName
      ? zh
        ? `- 告警名称：${args.alertName}`
        : `- Alert: ${args.alertName}`
      : '',
    args.mode === 'alert_optimize' && args.directions?.length
      ? zh
        ? `- 优化方向：${args.directions.map((d) => directionLabel(d, args.lang)).join('、')}`
        : `- Directions: ${args.directions.map((d) => directionLabel(d, 'en')).join(', ')}`
      : '',
    args.retrieveDetail
      ? zh
        ? `- 检索：${args.retrieveDetail}`
        : `- Retrieve: ${args.retrieveDetail}`
      : '',
    zh
      ? `- 生成时间：${new Date().toISOString()}`
      : `- Generated: ${new Date().toISOString()}`,
    '',
  ].filter((x) => x !== '')

  const body = [
    ...meta,
    ...presetAnswerSections({
      templateId,
      datasets: args.datasets,
      profiles,
      question: asked,
      lang: args.lang,
      zh,
    }),
    ...sectionDefectsAndOptimize({
      zh,
      dataIssues: result.dataIssues,
    }),
    ...sectionRecommendedActions({
      zh,
      datasets: args.datasets,
      dataIssues: result.dataIssues,
      optimizeSuggestions: result.optimizeSuggestions,
    }),
    ...appendixUploaded(profiles, zh),
    ...appendixDistribution(args.datasets, zh),
    ...appendixAudit(args.audit || [], args.lang, zh),
    ...appendixDialogue(followUps, zh),
  ]

  const markdown = body.join('\n')

  const plainText = markdown
    .replace(/```ao-chart[\s\S]*?```/g, '')
    .replace(/^#{1,6}\s+/gm, '')
    .replace(/\*\*(.+?)\*\*/g, '$1')
    .replace(/`([^`]+)`/g, '$1')
    .replace(/^\|(.+)\|$/gm, (_, row: string) =>
      row
        .split('|')
        .map((c: string) => c.trim())
        .filter(Boolean)
        .join('\t'),
    )
    .replace(/^\s*\|?\s*---.*/gm, '')

  const fileStem = `ao-${templateId}${customized ? '-custom' : ''}-${new Date().toISOString().slice(0, 10)}`
  return {
    templateId,
    templateLabel: aoNormalize(args.lang, templateLabel),
    markdown: aoNormalize(args.lang, markdown),
    plainText: aoNormalize(args.lang, plainText),
    fileStem,
    customized,
    questionId: args.questionId || undefined,
    followUpThemes,
  }
}

/** Escape text for HTML report / print-to-PDF. */
export function escapeHtmlForAoReport(s: string): string {
  return s
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
}

/** Print-ready HTML (browser Save as PDF) — supports CJK without embedded fonts. */
export function aoReportMarkdownToHtml(markdown: string, title: string): string {
  const blocks = markdown.split(/\n\n+/)
  const parts: string[] = []
  for (const block of blocks) {
    const lines = block.split('\n')
    const first = lines[0] || ''
    if (/^#\s+/.test(first)) {
      parts.push(`<h1>${escapeHtmlForAoReport(first.replace(/^#\s+/, ''))}</h1>`)
      if (lines.length > 1) {
        parts.push(
          `<p>${lines
            .slice(1)
            .map((l) => escapeHtmlForAoReport(l))
            .join('<br/>')}</p>`,
        )
      }
      continue
    }
    if (/^##\s+/.test(first)) {
      parts.push(`<h2>${escapeHtmlForAoReport(first.replace(/^##\s+/, ''))}</h2>`)
      const rest = lines.slice(1).filter(Boolean)
      if (rest.length) {
        if (rest.every((l) => /^[-*]\s+/.test(l) || /^\|/.test(l))) {
          /* fall through below */
        } else {
          parts.push(
            `<p>${rest.map((l) => escapeHtmlForAoReport(l.replace(/^###\s+/, ''))).join('<br/>')}</p>`,
          )
          continue
        }
      } else continue
    }
    if (/^###\s+/.test(first)) {
      parts.push(`<h3>${escapeHtmlForAoReport(first.replace(/^###\s+/, ''))}</h3>`)
      const rest = lines.slice(1)
      if (rest.length) {
        parts.push(
          `<p>${rest.map((l) => escapeHtmlForAoReport(l)).join('<br/>')}</p>`,
        )
      }
      continue
    }
    if (lines.every((l) => !l.trim() || /^\|/.test(l))) {
      const rows = lines.filter((l) => /^\|/.test(l) && !/^\|\s*---/.test(l))
      if (rows.length) {
        const htmlRows = rows.map((row, idx) => {
          const cells = row
            .replace(/^\||\|$/g, '')
            .split('|')
            .map((c) => c.trim())
          const tag = idx === 0 ? 'th' : 'td'
          return `<tr>${cells.map((c) => `<${tag}>${escapeHtmlForAoReport(c)}</${tag}>`).join('')}</tr>`
        })
        parts.push(`<table>${htmlRows.join('')}</table>`)
        continue
      }
    }
    if (lines.some((l) => /^[-*]\s+/.test(l))) {
      const items = lines.filter((l) => /^[-*]\s+/.test(l))
      const checks = items.every((l) => /^[-*]\s+\[[ xX]\]\s+/.test(l))
      parts.push(
        checks
          ? `<ul>${items
              .map((l) => {
                const m = l.match(/^[-*]\s+\[([ xX])\]\s+(.*)$/)
                const on = m && m[1]!.toLowerCase() !== ' '
                return `<li><label><input type="checkbox"${on ? ' checked' : ''}/> ${escapeHtmlForAoReport(m?.[2] || '')}</label></li>`
              })
              .join('')}</ul>`
          : `<ul>${items
              .map((l) => `<li>${escapeHtmlForAoReport(l.replace(/^[-*]\s+/, ''))}</li>`)
              .join('')}</ul>`,
      )
      const prose = lines.filter((l) => l.trim() && !/^[-*]\s+/.test(l))
      if (prose.length) {
        parts.push(`<p>${prose.map((l) => escapeHtmlForAoReport(l)).join('<br/>')}</p>`)
      }
      continue
    }
    if (first.startsWith('```ao-chart')) {
      const raw = lines.slice(1, -1).join('\n')
      try {
        const spec = JSON.parse(raw) as ChartSpec
        const head = `<h3>${escapeHtmlForAoReport(spec.title || '')}</h3>`
        const rows = (spec.labels || [])
          .map(
            (label, i) =>
              `<tr><td>${escapeHtmlForAoReport(String(label))}</td><td>${escapeHtmlForAoReport(String(spec.values?.[i] ?? ''))}</td></tr>`,
          )
          .join('')
        parts.push(
          `${head}<table><tr><th>${escapeHtmlForAoReport(spec.xLabel || 'Label')}</th><th>${escapeHtmlForAoReport(spec.yLabel || spec.kind || '')}</th></tr>${rows}</table>`,
        )
      } catch {
        parts.push(`<pre>${escapeHtmlForAoReport(raw)}</pre>`)
      }
      continue
    }
    if (first.startsWith('```')) {
      parts.push(`<pre>${escapeHtmlForAoReport(lines.slice(1, -1).join('\n'))}</pre>`)
      continue
    }
    parts.push(
      `<p>${lines
        .map((l) => {
          const withMarks = l
            .replace(/\*\*(.+?)\*\*/g, '\u0001$1\u0002')
            .replace(/`([^`]+)`/g, '\u0003$1\u0004')
          return escapeHtmlForAoReport(withMarks)
            .replace(/\u0001/g, '<strong>')
            .replace(/\u0002/g, '</strong>')
            .replace(/\u0003/g, '<code>')
            .replace(/\u0004/g, '</code>')
        })
        .join('<br/>')}</p>`,
    )
  }

  return `<!DOCTYPE html>
<html lang="zh-CN">
<head>
<meta charset="utf-8"/>
<title>${escapeHtmlForAoReport(title)}</title>
<style>
  body { font-family: "PingFang SC", "Noto Sans CJK SC", "Microsoft YaHei", sans-serif; margin: 24px; color: #111; line-height: 1.55; font-size: 13px; }
  h1 { font-size: 22px; margin: 0 0 12px; }
  h2 { font-size: 16px; margin: 22px 0 8px; border-bottom: 1px solid #ddd; padding-bottom: 4px; }
  h3 { font-size: 14px; margin: 14px 0 6px; }
  table { border-collapse: collapse; width: 100%; margin: 8px 0 12px; font-size: 11px; }
  th, td { border: 1px solid #ccc; padding: 4px 6px; text-align: left; vertical-align: top; }
  th { background: #f3f4f6; }
  pre { background: #f6f6f6; padding: 10px; overflow: auto; white-space: pre-wrap; font-size: 11px; }
  code { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; font-size: 12px; }
  ul { padding-left: 1.2rem; }
  @media print { body { margin: 12mm; } h2 { break-after: avoid; } table { break-inside: avoid; } }
</style>
</head>
<body>
${parts.join('\n')}
</body>
</html>`
}
