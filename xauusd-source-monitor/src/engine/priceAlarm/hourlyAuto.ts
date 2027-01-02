/**
 * Asia/Singapore hour-boundary helpers for desk auto pull + peer compare + Lark.
 * Same SGT math as Market hourly scan (UTC+8 fixed offset).
 */

const HOUR_MS = 60 * 60 * 1000
const SGT = 'Asia/Singapore'

/** e.g. 2026-12-18T09 — current SGT hour bucket. */
export function hourKeySgt(ts = Date.now()): string {
  const fmt = new Intl.DateTimeFormat('en-CA', {
    timeZone: SGT,
    year: 'numeric',
    month: '2-digit',
    day: '2-digit',
    hour: '2-digit',
    hour12: false,
  })
  const parts = Object.fromEntries(
    fmt.formatToParts(new Date(ts)).map((p) => [p.type, p.value]),
  ) as Record<string, string>
  return `${parts.year}-${parts.month}-${parts.day}T${parts.hour}`
}

/** Ms until the next Asia/Singapore clock hour (+1s slack). */
export function msUntilNextHourSgt(now = Date.now()): number {
  const key = hourKeySgt(now)
  const [datePart, hourPart] = key.split('T')
  const y = Number(datePart!.slice(0, 4))
  const m = Number(datePart!.slice(5, 7))
  const d = Number(datePart!.slice(8, 10))
  const h = Number(hourPart)
  // SGT = UTC+8 → next hour start as UTC ms
  const nextUtc = Date.UTC(y, m - 1, d, h + 1, 0, 0, 0) - 8 * HOUR_MS
  return Math.max(5_000, nextUtc - now + 1_000)
}

export function formatSgtHourLabel(ms: number): string {
  return (
    new Date(ms).toLocaleString('en-SG', {
      timeZone: SGT,
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
      hour12: false,
    }) + ' SGT'
  )
}
