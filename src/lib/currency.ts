export interface Currency {
  code: string
  label: string
}

export const CURRENCIES: Currency[] = [
  { code: 'EUR', label: 'Euro (€)' },
  { code: 'USD', label: 'Dólar estadounidense ($)' },
  { code: 'GBP', label: 'Libra esterlina (£)' },
  { code: 'MXN', label: 'Peso mexicano ($)' },
  { code: 'ARS', label: 'Peso argentino ($)' },
  { code: 'COP', label: 'Peso colombiano ($)' },
  { code: 'CLP', label: 'Peso chileno ($)' },
  { code: 'PEN', label: 'Sol peruano (S/)' },
  { code: 'BRL', label: 'Real brasileño (R$)' },
  { code: 'JPY', label: 'Yen japonés (¥)' },
]

export const DEFAULT_CURRENCY = 'EUR'

export function isSupportedCurrency(code: unknown): code is string {
  return typeof code === 'string' && CURRENCIES.some((currency) => currency.code === code)
}
