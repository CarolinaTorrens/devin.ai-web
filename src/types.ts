export const DEFAULT_CATEGORIES = [
  'Comida',
  'Transporte',
  'Hogar',
  'Ocio',
  'Salud',
  'Compras',
  'Ahorro',
  'Otros',
]

/** Categories are user-editable, so any non-empty name is valid. */
export type Category = string

export type Period = 'day' | 'week' | 'month'

export interface Expense {
  id: string
  /** Amount in the selected currency, always positive. */
  amount: number
  category: Category
  /** Calendar date in ISO `YYYY-MM-DD` form (no time, no timezone). */
  date: string
  note: string
}

export type ExpenseDraft = Omit<Expense, 'id'>

export interface Settings {
  currency: string
  categories: Category[]
}
