import { describe, expect, it } from 'vitest'
import {
  endOfMonth,
  endOfWeek,
  formatPeriodLabel,
  fromIsoDate,
  isIsoDate,
  isWithinRange,
  periodRange,
  shiftPeriod,
  startOfMonth,
  startOfWeek,
  toIsoDate,
  todayIso,
} from './dates'

describe('isIsoDate', () => {
  it('accepts real calendar dates', () => {
    expect(isIsoDate('2024-02-29')).toBe(true)
    expect(isIsoDate('2026-12-31')).toBe(true)
  })

  it('rejects malformed strings and impossible dates', () => {
    expect(isIsoDate('')).toBe(false)
    expect(isIsoDate('2026-7-4')).toBe(false)
    expect(isIsoDate('04/07/2026')).toBe(false)
    expect(isIsoDate('2026-13-01')).toBe(false)
    expect(isIsoDate('2025-02-29')).toBe(false)
  })
})

describe('toIsoDate / fromIsoDate', () => {
  it('round-trips a local date without timezone drift', () => {
    expect(toIsoDate(new Date(2026, 6, 4))).toBe('2026-07-04')
    expect(fromIsoDate('2026-07-04').getDate()).toBe(4)
    expect(fromIsoDate('2026-07-04').getMonth()).toBe(6)
  })

  it('pads single-digit months and days', () => {
    expect(toIsoDate(new Date(2026, 0, 5))).toBe('2026-01-05')
  })
})

describe('todayIso', () => {
  it('uses the injected clock', () => {
    expect(todayIso(new Date(2026, 2, 9))).toBe('2026-03-09')
  })
})

describe('week boundaries', () => {
  it('treats Monday as the first day of the week', () => {
    // 2026-07-04 is a Saturday.
    expect(startOfWeek('2026-07-04')).toBe('2026-06-29')
    expect(endOfWeek('2026-07-04')).toBe('2026-07-05')
  })

  it('keeps Monday itself as the start', () => {
    expect(startOfWeek('2026-06-29')).toBe('2026-06-29')
  })

  it('handles Sunday as the last day', () => {
    expect(startOfWeek('2026-07-05')).toBe('2026-06-29')
    expect(endOfWeek('2026-07-05')).toBe('2026-07-05')
  })
})

describe('month boundaries', () => {
  it('returns first and last day', () => {
    expect(startOfMonth('2026-07-04')).toBe('2026-07-01')
    expect(endOfMonth('2026-07-04')).toBe('2026-07-31')
  })

  it('handles February in leap and non-leap years', () => {
    expect(endOfMonth('2024-02-10')).toBe('2024-02-29')
    expect(endOfMonth('2025-02-10')).toBe('2025-02-28')
  })
})

describe('periodRange', () => {
  it('returns a single day for the day period', () => {
    expect(periodRange('day', '2026-07-04')).toEqual({
      start: '2026-07-04',
      end: '2026-07-04',
    })
  })

  it('returns the week and month ranges', () => {
    expect(periodRange('week', '2026-07-04')).toEqual({
      start: '2026-06-29',
      end: '2026-07-05',
    })
    expect(periodRange('month', '2026-07-04')).toEqual({
      start: '2026-07-01',
      end: '2026-07-31',
    })
  })
})

describe('isWithinRange', () => {
  const range = { start: '2026-07-01', end: '2026-07-31' }

  it('is inclusive on both ends', () => {
    expect(isWithinRange('2026-07-01', range)).toBe(true)
    expect(isWithinRange('2026-07-31', range)).toBe(true)
  })

  it('excludes dates outside the range', () => {
    expect(isWithinRange('2026-06-30', range)).toBe(false)
    expect(isWithinRange('2026-08-01', range)).toBe(false)
  })
})

describe('shiftPeriod', () => {
  it('shifts by days and weeks', () => {
    expect(shiftPeriod('day', '2026-07-04', 1)).toBe('2026-07-05')
    expect(shiftPeriod('day', '2026-07-01', -1)).toBe('2026-06-30')
    expect(shiftPeriod('week', '2026-07-04', -1)).toBe('2026-06-27')
  })

  it('clamps the day when the target month is shorter', () => {
    expect(shiftPeriod('month', '2026-01-31', 1)).toBe('2026-02-28')
    expect(shiftPeriod('month', '2026-03-31', -1)).toBe('2026-02-28')
  })

  it('crosses year boundaries', () => {
    expect(shiftPeriod('month', '2026-01-15', -1)).toBe('2025-12-15')
    expect(shiftPeriod('month', '2026-12-15', 1)).toBe('2027-01-15')
  })
})

describe('formatPeriodLabel', () => {
  it('labels a single day', () => {
    expect(formatPeriodLabel('day', '2026-07-04')).toContain('2026')
  })

  it('labels a week as a range', () => {
    expect(formatPeriodLabel('week', '2026-07-04')).toContain('–')
  })

  it('capitalises the month name', () => {
    const label = formatPeriodLabel('month', '2026-07-04')
    expect(label.charAt(0)).toBe(label.charAt(0).toUpperCase())
    expect(label).toContain('2026')
  })
})
