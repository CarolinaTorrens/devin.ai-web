import type { Category, Expense } from '../types'

export const MAX_CATEGORY_LENGTH = 24

export function normalizeCategory(name: string): string {
  return name.trim().replace(/\s+/g, ' ')
}

function sameName(a: string, b: string): boolean {
  return a.localeCompare(b, 'es', { sensitivity: 'base' }) === 0
}

export function hasCategory(categories: readonly Category[], name: string): boolean {
  const normalized = normalizeCategory(name)
  return categories.some((category) => sameName(category, normalized))
}

export type CategoryResult =
  | { ok: true; categories: Category[] }
  | { ok: false; error: string }

export function addCategory(categories: readonly Category[], name: string): CategoryResult {
  const normalized = normalizeCategory(name)
  if (normalized === '') return { ok: false, error: 'Escribe un nombre' }
  if (normalized.length > MAX_CATEGORY_LENGTH) {
    return { ok: false, error: `Máximo ${MAX_CATEGORY_LENGTH} caracteres` }
  }
  if (hasCategory(categories, normalized)) return { ok: false, error: 'Ya existe esa categoría' }
  return { ok: true, categories: [...categories, normalized] }
}

export function countExpensesInCategory(
  expenses: readonly Expense[],
  category: Category,
): number {
  return expenses.filter((expense) => sameName(expense.category, category)).length
}

/** Refuses to delete the last category or one still used by an expense. */
export function removeCategory(
  categories: readonly Category[],
  expenses: readonly Expense[],
  category: Category,
): CategoryResult {
  if (!hasCategory(categories, category)) return { ok: false, error: 'No existe esa categoría' }
  if (categories.length === 1) return { ok: false, error: 'Debe quedar al menos una categoría' }

  const used = countExpensesInCategory(expenses, category)
  if (used > 0) {
    return {
      ok: false,
      error: `No se puede borrar: ${used} ${used === 1 ? 'gasto usa' : 'gastos usan'} esta categoría`,
    }
  }

  return { ok: true, categories: categories.filter((item) => !sameName(item, category)) }
}
