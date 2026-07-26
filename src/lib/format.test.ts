import { describe, expect, it } from 'vitest'
import { formatCurrency, formatPercent } from './format'

describe('formatCurrency', () => {
  it('defaults to euros', () => {
    expect(formatCurrency(5)).toMatch(/5,00/)
    expect(formatCurrency(5)).toContain('€')
    expect(formatCurrency(12345.5)).toMatch(/12\.345,50/)
  })

  it('formats zero and negative amounts', () => {
    expect(formatCurrency(0)).toMatch(/0,00/)
    expect(formatCurrency(-3.2)).toMatch(/3,20/)
  })

  it('uses the requested currency', () => {
    expect(formatCurrency(5, 'USD')).toContain('US$')
    expect(formatCurrency(5, 'GBP')).toContain('GBP')
    expect(formatCurrency(5, 'MXN')).toMatch(/5,00/)
  })

  it("follows each currency's fraction digits", () => {
    expect(formatCurrency(1500, 'JPY')).not.toMatch(/,00/)
    expect(formatCurrency(1500, 'EUR')).toMatch(/,00/)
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
