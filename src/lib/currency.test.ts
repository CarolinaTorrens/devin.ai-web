import { describe, expect, it } from 'vitest'
import { CURRENCIES, DEFAULT_CURRENCY, isSupportedCurrency } from './currency'

describe('CURRENCIES', () => {
  it('has unique ISO codes and includes the default', () => {
    const codes = CURRENCIES.map((currency) => currency.code)
    expect(new Set(codes).size).toBe(codes.length)
    expect(codes).toContain(DEFAULT_CURRENCY)
    expect(codes.every((code) => /^[A-Z]{3}$/.test(code))).toBe(true)
  })
})

describe('isSupportedCurrency', () => {
  it('accepts listed codes only', () => {
    expect(isSupportedCurrency('EUR')).toBe(true)
    expect(isSupportedCurrency('MXN')).toBe(true)
    expect(isSupportedCurrency('XYZ')).toBe(false)
    expect(isSupportedCurrency('eur')).toBe(false)
    expect(isSupportedCurrency(undefined)).toBe(false)
    expect(isSupportedCurrency(7)).toBe(false)
  })
})
