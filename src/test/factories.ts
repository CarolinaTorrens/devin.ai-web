import type { Expense } from '../types'

let counter = 0

export function makeExpense(overrides: Partial<Expense> = {}): Expense {
  counter += 1
  return {
    id: `expense-${counter}`,
    amount: 10,
    category: 'Comida',
    date: '2026-07-04',
    note: '',
    ...overrides,
  }
}
