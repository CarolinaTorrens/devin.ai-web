export const CATEGORIES = [
  'Comida',
  'Transporte',
  'Hogar',
  'Ocio',
  'Salud',
  'Compras',
  'Otros',
] as const

export type Category = (typeof CATEGORIES)[number]

export type Period = 'day' | 'week' | 'month'

export interface Expense {
  id: string
  /** Amount in the user's currency, always positive. */
  amount: number
  category: Category
  /** Calendar date in ISO `YYYY-MM-DD` form (no time, no timezone). */
  date: string
  note: string
}

export type ExpenseDraft = Omit<Expense, 'id'>
