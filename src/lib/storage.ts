import type { Expense } from '../types'
import { isIsoDate } from './dates'
import { normalizeCategory } from './categories'

export const STORAGE_KEY = 'mis-gastos:v1'

function isRecord(value: unknown): value is Record<string, unknown> {
  return typeof value === 'object' && value !== null && !Array.isArray(value)
}

export function parseExpense(value: unknown): Expense | null {
  if (!isRecord(value)) return null

  const { id, amount, category, date, note } = value
  if (typeof id !== 'string' || id === '') return null
  if (typeof amount !== 'number' || !Number.isFinite(amount) || amount <= 0) return null
  if (typeof category !== 'string' || normalizeCategory(category) === '') return null
  if (typeof date !== 'string' || !isIsoDate(date)) return null

  return {
    id,
    amount,
    category: normalizeCategory(category),
    date,
    note: typeof note === 'string' ? note : '',
  }
}

/** Keeps every valid expense and silently drops malformed entries. */
export function parseExpenses(value: unknown): Expense[] {
  if (!Array.isArray(value)) return []
  return value.map(parseExpense).filter((expense): expense is Expense => expense !== null)
}

export function serializeExpenses(expenses: readonly Expense[]): string {
  return JSON.stringify(expenses, null, 2)
}

export function deserializeExpenses(raw: string): Expense[] {
  try {
    return parseExpenses(JSON.parse(raw))
  } catch {
    return []
  }
}

export function loadExpenses(storage: Storage = localStorage): Expense[] {
  try {
    const raw = storage.getItem(STORAGE_KEY)
    return raw === null ? [] : deserializeExpenses(raw)
  } catch {
    return []
  }
}

export function saveExpenses(
  expenses: readonly Expense[],
  storage: Storage = localStorage,
): boolean {
  try {
    storage.setItem(STORAGE_KEY, serializeExpenses(expenses))
    return true
  } catch {
    return false
  }
}
