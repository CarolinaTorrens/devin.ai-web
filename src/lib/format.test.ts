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
    expect(formatPercent(40)).toMatch(/^40\s%$/)
    expect(formatPercent(0)).toMatch(/^0\s%$/)
  })

  it('keeps at most one decimal, with the Spanish comma separator', () => {
    expect(formatPercent(33.33)).toMatch(/^33,3\s%$/)
  })
})
