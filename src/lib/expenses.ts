import type { Category, Expense, ExpenseDraft, Period } from '../types'
import { isIsoDate, isWithinRange, periodRange } from './dates'
import { hasCategory } from './categories'

export interface ValidationResult {
  errors: Partial<Record<'amount' | 'category' | 'date', string>>
  valid: boolean
}

export function validateDraft(
  draft: { amount: string; category: string; date: string },
  categories: readonly Category[],
): ValidationResult {
  const errors: ValidationResult['errors'] = {}

  const amount = Number(draft.amount.replace(',', '.'))
  if (draft.amount.trim() === '' || Number.isNaN(amount)) {
    errors.amount = 'Introduce un importe válido'
  } else if (amount <= 0) {
    errors.amount = 'El importe debe ser mayor que 0'
  }

  if (!hasCategory(categories, draft.category)) {
    errors.category = 'Selecciona una categoría'
  }

  if (!isIsoDate(draft.date)) {
    errors.date = 'Introduce una fecha válida'
  }

  return { errors, valid: Object.keys(errors).length === 0 }
}

/** Rounds to cents so repeated float additions cannot drift. */
export function roundAmount(amount: number): number {
  return Math.round(amount * 100) / 100
}

export function createExpense(draft: ExpenseDraft, id: string): Expense {
  return {
    id,
    amount: roundAmount(draft.amount),
    category: draft.category,
    date: draft.date,
    note: draft.note.trim(),
  }
}

export function total(expenses: readonly Expense[]): number {
  return roundAmount(expenses.reduce((sum, expense) => sum + expense.amount, 0))
}

export function filterByPeriod(
  expenses: readonly Expense[],
  period: Period,
  reference: string,
): Expense[] {
  const range = periodRange(period, reference)
  return expenses.filter((expense) => isWithinRange(expense.date, range))
}

export function sortByDateDesc(expenses: readonly Expense[]): Expense[] {
  return [...expenses].sort((a, b) => (a.date === b.date ? 0 : a.date < b.date ? 1 : -1))
}

export interface CategoryTotal {
  category: Category
  amount: number
  share: number
}

/** Category totals sorted by amount descending; empty categories are omitted. */
export function totalsByCategory(expenses: readonly Expense[]): CategoryTotal[] {
  const sums = new Map<Category, number>()
  for (const expense of expenses) {
    sums.set(expense.category, (sums.get(expense.category) ?? 0) + expense.amount)
  }

  const grandTotal = total(expenses)
  return [...sums.entries()]
    .map(([category, amount]) => ({
      category,
      amount: roundAmount(amount),
      share: grandTotal === 0 ? 0 : roundAmount((amount / grandTotal) * 100),
    }))
    .sort((a, b) => b.amount - a.amount)
}

export interface DailyTotal {
  date: string
  amount: number
}

/** Totals per day, ascending by date; days without expenses are omitted. */
export function totalsByDay(expenses: readonly Expense[]): DailyTotal[] {
  const sums = new Map<string, number>()
  for (const expense of expenses) {
    sums.set(expense.date, (sums.get(expense.date) ?? 0) + expense.amount)
  }
  return [...sums.entries()]
    .map(([date, amount]) => ({ date, amount: roundAmount(amount) }))
    .sort((a, b) => (a.date < b.date ? -1 : 1))
}

export function averagePerDay(expenses: readonly Expense[], days: number): number {
  if (days <= 0) return 0
  return roundAmount(total(expenses) / days)
}

export function upsertExpense(expenses: readonly Expense[], expense: Expense): Expense[] {
  const index = expenses.findIndex((item) => item.id === expense.id)
  if (index === -1) return [...expenses, expense]
  const next = [...expenses]
  next[index] = expense
  return next
}

export function removeExpense(expenses: readonly Expense[], id: string): Expense[] {
  return expenses.filter((expense) => expense.id !== id)
}
