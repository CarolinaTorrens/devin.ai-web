import { describe, expect, it } from 'vitest'
import { DEFAULT_CATEGORIES } from '../types'
import { makeExpense } from '../test/factories'
import {
  averagePerDay,
  createExpense,
  filterByPeriod,
  removeExpense,
  roundAmount,
  sortByDateDesc,
  total,
  totalsByCategory,
  totalsByDay,
  upsertExpense,
  validateDraft,
} from './expenses'

describe('validateDraft', () => {
  const categories = DEFAULT_CATEGORIES
  const valid = { amount: '12.50', category: 'Comida', date: '2026-07-04' }

  it('accepts a well-formed draft', () => {
    expect(validateDraft(valid, categories)).toEqual({ errors: {}, valid: true })
  })

  it('accepts a comma decimal separator', () => {
    expect(validateDraft({ ...valid, amount: '12,50' }, categories).valid).toBe(true)
  })

  it('rejects empty, non-numeric and non-positive amounts', () => {
    expect(validateDraft({ ...valid, amount: '' }, categories).errors.amount).toBeDefined()
    expect(validateDraft({ ...valid, amount: 'abc' }, categories).errors.amount).toBeDefined()
    expect(validateDraft({ ...valid, amount: '0' }, categories).errors.amount).toBeDefined()
    expect(validateDraft({ ...valid, amount: '-5' }, categories).errors.amount).toBeDefined()
  })

  it('rejects categories outside the given list, and invalid dates', () => {
    expect(validateDraft({ ...valid, category: 'Cripto' }, categories).errors.category).toBeDefined()
    expect(validateDraft({ ...valid, date: '04-07-2026' }, categories).errors.date).toBeDefined()
  })

  it('accepts a user-created category', () => {
    expect(validateDraft({ ...valid, category: 'Mascotas' }, ['Mascotas']).valid).toBe(true)
  })

  it('accepts the built-in Ahorro category', () => {
    expect(validateDraft({ ...valid, category: 'Ahorro' }, categories).valid).toBe(true)
  })

  it('reports every problem at once', () => {
    const result = validateDraft({ amount: '', category: '', date: '' }, categories)
    expect(Object.keys(result.errors)).toHaveLength(3)
    expect(result.valid).toBe(false)
  })
})

describe('roundAmount', () => {
  it('rounds to two decimals', () => {
    expect(roundAmount(10.005)).toBe(10.01)
    expect(roundAmount(0.1 + 0.2)).toBe(0.3)
  })
})

describe('createExpense', () => {
  it('assigns the id, rounds the amount and trims the note', () => {
    const expense = createExpense(
      { amount: 3.333, category: 'Ocio', date: '2026-07-04', note: '  cine  ' },
      'abc',
    )
    expect(expense).toEqual({
      id: 'abc',
      amount: 3.33,
      category: 'Ocio',
      date: '2026-07-04',
      note: 'cine',
    })
  })
})

describe('total', () => {
  it('is zero for an empty list', () => {
    expect(total([])).toBe(0)
  })

  it('sums without float drift', () => {
    const expenses = [makeExpense({ amount: 0.1 }), makeExpense({ amount: 0.2 })]
    expect(total(expenses)).toBe(0.3)
  })
})

describe('filterByPeriod', () => {
  const expenses = [
    makeExpense({ date: '2026-06-28' }),
    makeExpense({ date: '2026-07-01' }),
    makeExpense({ date: '2026-07-04' }),
    makeExpense({ date: '2026-08-02' }),
  ]

  it('keeps only the reference day', () => {
    expect(filterByPeriod(expenses, 'day', '2026-07-04')).toHaveLength(1)
  })

  it('keeps the Monday-to-Sunday week', () => {
    const result = filterByPeriod(expenses, 'week', '2026-07-04')
    expect(result.map((expense) => expense.date)).toEqual(['2026-07-01', '2026-07-04'])
  })

  it('keeps the calendar month', () => {
    const result = filterByPeriod(expenses, 'month', '2026-07-04')
    expect(result.map((expense) => expense.date)).toEqual(['2026-07-01', '2026-07-04'])
  })

  it('returns nothing for a period without expenses', () => {
    expect(filterByPeriod(expenses, 'month', '2026-05-10')).toEqual([])
  })
})

describe('sortByDateDesc', () => {
  it('sorts newest first without mutating the input', () => {
    const expenses = [makeExpense({ date: '2026-07-01' }), makeExpense({ date: '2026-07-09' })]
    const sorted = sortByDateDesc(expenses)
    expect(sorted.map((expense) => expense.date)).toEqual(['2026-07-09', '2026-07-01'])
    expect(expenses[0].date).toBe('2026-07-01')
  })
})

describe('totalsByCategory', () => {
  it('groups, sorts by amount and computes the share', () => {
    const result = totalsByCategory([
      makeExpense({ category: 'Comida', amount: 10 }),
      makeExpense({ category: 'Ocio', amount: 30 }),
      makeExpense({ category: 'Comida', amount: 10 }),
    ])
    expect(result).toEqual([
      { category: 'Ocio', amount: 30, share: 60 },
      { category: 'Comida', amount: 20, share: 40 },
    ])
  })

  it('returns an empty list for no expenses', () => {
    expect(totalsByCategory([])).toEqual([])
  })
})

describe('totalsByDay', () => {
  it('groups by day ascending', () => {
    const result = totalsByDay([
      makeExpense({ date: '2026-07-04', amount: 5 }),
      makeExpense({ date: '2026-07-01', amount: 2 }),
      makeExpense({ date: '2026-07-04', amount: 5 }),
    ])
    expect(result).toEqual([
      { date: '2026-07-01', amount: 2 },
      { date: '2026-07-04', amount: 10 },
    ])
  })
})

describe('averagePerDay', () => {
  it('divides the total by the number of days', () => {
    expect(averagePerDay([makeExpense({ amount: 70 })], 7)).toBe(10)
  })

  it('guards against a zero or negative day count', () => {
    expect(averagePerDay([makeExpense({ amount: 70 })], 0)).toBe(0)
    expect(averagePerDay([makeExpense({ amount: 70 })], -3)).toBe(0)
  })
})

describe('upsertExpense', () => {
  it('appends a new expense', () => {
    const existing = [makeExpense({ id: 'a' })]
    const added = makeExpense({ id: 'b' })
    expect(upsertExpense(existing, added)).toHaveLength(2)
  })

  it('replaces in place when the id already exists', () => {
    const existing = [makeExpense({ id: 'a', amount: 1 }), makeExpense({ id: 'b' })]
    const result = upsertExpense(existing, makeExpense({ id: 'a', amount: 99 }))
    expect(result).toHaveLength(2)
    expect(result[0].amount).toBe(99)
    expect(existing[0].amount).toBe(1)
  })
})

describe('removeExpense', () => {
  it('removes the matching id and ignores unknown ids', () => {
    const existing = [makeExpense({ id: 'a' }), makeExpense({ id: 'b' })]
    expect(removeExpense(existing, 'a').map((expense) => expense.id)).toEqual(['b'])
    expect(removeExpense(existing, 'zzz')).toHaveLength(2)
  })
})
