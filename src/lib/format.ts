import { DEFAULT_CURRENCY } from './currency'

const LOCALE = 'es-ES'

const currencyFormatters = new Map<string, Intl.NumberFormat>()

/** Fraction digits follow the currency's own convention (2 for EUR, 0 for JPY). */
function currencyFormatter(currency: string): Intl.NumberFormat {
  const cached = currencyFormatters.get(currency)
  if (cached !== undefined) return cached

  const formatter = new Intl.NumberFormat(LOCALE, { style: 'currency', currency })
  currencyFormatters.set(currency, formatter)
  return formatter
}

export function formatCurrency(amount: number, currency: string = DEFAULT_CURRENCY): string {
  return currencyFormatter(currency).format(amount)
}

const percentFormatter = new Intl.NumberFormat(LOCALE, {
  style: 'percent',
  maximumFractionDigits: 1,
})

export function formatPercent(share: number): string {
  return percentFormatter.format(share / 100)
}
