const formatter = new Intl.NumberFormat('es-ES', {
  style: 'currency',
  currency: 'EUR',
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
})

export function formatCurrency(amount: number): string {
  return formatter.format(amount)
}

export function formatPercent(share: number): string {
  return `${share.toFixed(share % 1 === 0 ? 0 : 1)}%`
}
