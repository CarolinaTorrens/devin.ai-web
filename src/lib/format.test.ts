import { describe, expect, it } from 'vitest'
import { formatCurrency, formatPercent } from './format'

describe('formatCurrency', () => {
  it('always shows two decimals and the euro symbol', () => {
    expect(formatCurrency(5)).toMatch(/5,00/)
    expect(formatCurrency(5)).toContain('€')
    expect(formatCurrency(12345.5)).toMatch(/12\.345,50/)
  })

  it('formats zero and negative amounts', () => {
    expect(formatCurrency(0)).toMatch(/0,00/)
    expect(formatCurrency(-3.2)).toMatch(/3,20/)
  })
})

describe('formatPercent', () => {
  it('drops decimals for whole numbers', () => {
    expect(formatPercent(40)).toBe('40%')
    expect(formatPercent(0)).toBe('0%')
  })

  it('keeps one decimal otherwise', () => {
    expect(formatPercent(33.33)).toBe('33.3%')
  })
})
