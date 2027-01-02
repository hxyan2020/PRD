/**
 * Export the Monitor table (current filter / sort) as CSV.
 */

export type MonitorCsvRow = {
  server: string
  region: string
  brand: string
  symbol: string
  bareSymbol: string
  assetType: string
  assetClass: string
  bid: string
  ask: string
  ourPriceTime: string
  marketPriceTime: string
  source: string
  ourSpreadPct: string
  ourMid: string
  marketMid: string
  midSpreadPct: string
  thresholdPct: string
  rowStatus: string
  ourStale: string
  marketStale: string
  marketClosed: string
  peerMidMissing: string
  sourceMissing: string
  feedback: string
  feedbackNote: string
}

export const MONITOR_CSV_KEYS: (keyof MonitorCsvRow)[] = [
  'server',
  'region',
  'brand',
  'symbol',
  'bareSymbol',
  'assetType',
  'assetClass',
  'bid',
  'ask',
  'ourPriceTime',
  'marketPriceTime',
  'source',
  'ourSpreadPct',
  'ourMid',
  'marketMid',
  'midSpreadPct',
  'thresholdPct',
  'rowStatus',
  'ourStale',
  'marketStale',
  'marketClosed',
  'peerMidMissing',
  'sourceMissing',
  'feedback',
  'feedbackNote',
]

/** RFC4180-ish cell escape. */
export function csvEscape(value: string): string {
  const s = value ?? ''
  if (/[",\r\n]/.test(s)) return `"${s.replace(/"/g, '""')}"`
  return s
}

export function rowsToCsv(
  rows: MonitorCsvRow[],
  headers: Record<keyof MonitorCsvRow, string>,
): string {
  const head = MONITOR_CSV_KEYS.map((k) => csvEscape(headers[k])).join(',')
  const body = rows.map((r) => MONITOR_CSV_KEYS.map((k) => csvEscape(r[k] ?? '')).join(','))
  // BOM helps Excel open UTF-8 (中文 headers / symbols)
  return `\uFEFF${[head, ...body].join('\r\n')}\r\n`
}

export function downloadCsv(csv: string, filename: string): void {
  if (typeof document === 'undefined') return
  const blob = new Blob([csv], { type: 'text/csv;charset=utf-8' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  URL.revokeObjectURL(url)
}

export function monitorCsvFilename(now = new Date()): string {
  const pad = (n: number) => String(n).padStart(2, '0')
  const stamp = `${now.getFullYear()}${pad(now.getMonth() + 1)}${pad(now.getDate())}-${pad(
    now.getHours(),
  )}${pad(now.getMinutes())}${pad(now.getSeconds())}`
  return `price-alarm-monitor-${stamp}.csv`
}
