import type { DateRange } from './dates'
import { fromIsoDate } from './dates'

const MS_PER_DAY = 24 * 60 * 60 * 1000

/** Number of calendar days in an inclusive range, DST-safe. */
export function daysInRange({ start, end }: DateRange): number {
  const startDate = fromIsoDate(start)
  const endDate = fromIsoDate(end)
  const diff = endDate.getTime() - startDate.getTime()
  return Math.round(diff / MS_PER_DAY) + 1
}
