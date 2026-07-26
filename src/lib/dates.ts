import type { Period } from '../types'

const ISO_DATE = /^\d{4}-\d{2}-\d{2}$/

export function isIsoDate(value: string): boolean {
  if (!ISO_DATE.test(value)) return false
  const [year, month, day] = value.split('-').map(Number)
  const date = new Date(Date.UTC(year, month - 1, day))
  return (
    date.getUTCFullYear() === year &&
    date.getUTCMonth() === month - 1 &&
    date.getUTCDate() === day
  )
}

export function toIsoDate(date: Date): string {
  const year = String(date.getFullYear()).padStart(4, '0')
  const month = String(date.getMonth() + 1).padStart(2, '0')
  const day = String(date.getDate()).padStart(2, '0')
  return `${year}-${month}-${day}`
}

/** Parses an ISO date into a local-midnight `Date`, avoiding UTC shifts. */
export function fromIsoDate(value: string): Date {
  const [year, month, day] = value.split('-').map(Number)
  return new Date(year, month - 1, day)
}

export function todayIso(now: Date = new Date()): string {
  return toIsoDate(now)
}

export function startOfWeek(value: string): string {
  const date = fromIsoDate(value)
  const dayOfWeek = (date.getDay() + 6) % 7 // Monday is the first day
  date.setDate(date.getDate() - dayOfWeek)
  return toIsoDate(date)
}

export function endOfWeek(value: string): string {
  const date = fromIsoDate(startOfWeek(value))
  date.setDate(date.getDate() + 6)
  return toIsoDate(date)
}

export function startOfMonth(value: string): string {
  const date = fromIsoDate(value)
  date.setDate(1)
  return toIsoDate(date)
}

export function endOfMonth(value: string): string {
  const date = fromIsoDate(value)
  date.setMonth(date.getMonth() + 1, 0)
  return toIsoDate(date)
}

export interface DateRange {
  start: string
  end: string
}

/** Inclusive range covering the period that `reference` falls into. */
export function periodRange(period: Period, reference: string): DateRange {
  switch (period) {
    case 'day':
      return { start: reference, end: reference }
    case 'week':
      return { start: startOfWeek(reference), end: endOfWeek(reference) }
    case 'month':
      return { start: startOfMonth(reference), end: endOfMonth(reference) }
  }
}

export function isWithinRange(value: string, range: DateRange): boolean {
  return value >= range.start && value <= range.end
}

export function shiftPeriod(period: Period, reference: string, steps: number): string {
  const date = fromIsoDate(reference)
  switch (period) {
    case 'day':
      date.setDate(date.getDate() + steps)
      return toIsoDate(date)
    case 'week':
      date.setDate(date.getDate() + steps * 7)
      return toIsoDate(date)
    case 'month': {
      const targetMonthStart = new Date(date.getFullYear(), date.getMonth() + steps, 1)
      const daysInTarget = new Date(
        targetMonthStart.getFullYear(),
        targetMonthStart.getMonth() + 1,
        0,
      ).getDate()
      targetMonthStart.setDate(Math.min(date.getDate(), daysInTarget))
      return toIsoDate(targetMonthStart)
    }
  }
}

const LOCALE = 'es-ES'

export function formatDate(value: string): string {
  return fromIsoDate(value).toLocaleDateString(LOCALE, {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
  })
}

export function formatPeriodLabel(period: Period, reference: string): string {
  if (period === 'day') return formatDate(reference)
  if (period === 'week') {
    const { start, end } = periodRange('week', reference)
    return `${formatDate(start)} – ${formatDate(end)}`
  }
  const label = fromIsoDate(reference).toLocaleDateString(LOCALE, {
    month: 'long',
    year: 'numeric',
  })
  return label.charAt(0).toUpperCase() + label.slice(1)
}
