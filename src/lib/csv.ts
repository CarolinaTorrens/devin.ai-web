import type { Expense } from '../types'

const HEADER = ['fecha', 'categoria', 'importe', 'nota'] as const

function escapeField(value: string): string {
  return /[",\n]/.test(value) ? `"${value.replace(/"/g, '""')}"` : value
}

export function toCsv(expenses: readonly Expense[]): string {
  const rows = expenses.map((expense) =>
    [
      expense.date,
      expense.category,
      expense.amount.toFixed(2),
      escapeField(expense.note),
    ].join(','),
  )
  return [HEADER.join(','), ...rows].join('\n')
}
