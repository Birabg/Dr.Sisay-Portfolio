// Small date helpers for 'YYYY-MM' month strings (used by the Experience section).
// Durations are counted LinkedIn-style: both the start and end month are included,
// so Apr 2024 – Nov 2026 is 32 months ("2 yrs 8 mos").

const MONTHS = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

export type YearMonth = { year: number; month: number } // month: 1–12

export function parseYearMonth(value: string): YearMonth {
  const match = /^(\d{4})-(\d{2})$/.exec(value)
  if (!match) throw new Error(`Expected a 'YYYY-MM' date, got '${value}'`)
  const year = Number(match[1])
  const month = Number(match[2])
  if (month < 1 || month > 12) throw new Error(`Invalid month in '${value}'`)
  return { year, month }
}

export function toYearMonth(date: Date): YearMonth {
  return { year: date.getFullYear(), month: date.getMonth() + 1 }
}

const index = (ym: YearMonth) => ym.year * 12 + (ym.month - 1)

/** Whole months from start to end (null = today), counting both months. */
export function monthsBetween(start: string, end: string | null, today: Date = new Date()): number {
  const from = parseYearMonth(start)
  const to = end ? parseYearMonth(end) : toYearMonth(today)
  return Math.max(0, index(to) - index(from) + 1)
}

/** "2 yrs 8 mos", "1 yr", "11 mos", "1 mo". */
export function formatDuration(totalMonths: number): string {
  const years = Math.floor(totalMonths / 12)
  const months = totalMonths % 12
  const parts: string[] = []
  if (years) parts.push(`${years} ${years === 1 ? 'yr' : 'yrs'}`)
  if (months) parts.push(`${months} ${months === 1 ? 'mo' : 'mos'}`)
  return parts.join(' ') || '1 mo'
}

/** "Apr 2024" */
export function formatMonth(value: string): string {
  const { year, month } = parseYearMonth(value)
  return `${MONTHS[month - 1]} ${year}`
}

/** "Apr 2024 – Present · 2 yrs 8 mos" */
export function formatRange(start: string, end: string | null, today: Date = new Date(), presentLabel = 'Present'): string {
  const range = `${formatMonth(start)} – ${end ? formatMonth(end) : presentLabel}`
  return `${range} · ${formatDuration(monthsBetween(start, end, today))}`
}

/** Completed years from the start month to today: Sep 2017 → Nov 2026 = 9. */
export function fullYearsSince(start: string, today: Date = new Date()): number {
  const from = parseYearMonth(start)
  return Math.max(0, Math.floor((index(toYearMonth(today)) - index(from)) / 12))
}

/** Earliest 'YYYY-MM' in a list (string order works for this format). */
export function earliest(dates: string[]): string | undefined {
  return [...dates].sort()[0]
}
