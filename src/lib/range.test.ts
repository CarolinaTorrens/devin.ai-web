import { describe, expect, it } from 'vitest'
import { daysInRange } from './range'

describe('daysInRange', () => {
  it('counts a single day as one', () => {
    expect(daysInRange({ start: '2026-07-04', end: '2026-07-04' })).toBe(1)
  })

  it('counts a full week and month inclusively', () => {
    expect(daysInRange({ start: '2026-06-29', end: '2026-07-05' })).toBe(7)
    expect(daysInRange({ start: '2026-07-01', end: '2026-07-31' })).toBe(31)
    expect(daysInRange({ start: '2024-02-01', end: '2024-02-29' })).toBe(29)
  })

  it('stays exact across a DST transition', () => {
    // Spring-forward in most European timezones.
    expect(daysInRange({ start: '2026-03-28', end: '2026-03-30' })).toBe(3)
  })
})
