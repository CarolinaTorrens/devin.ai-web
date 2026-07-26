import { beforeEach, describe, expect, it, vi } from 'vitest'
import { makeExpense } from '../test/factories'
import {
  STORAGE_KEY,
  deserializeExpenses,
  loadExpenses,
  parseExpense,
  parseExpenses,
  saveExpenses,
  serializeExpenses,
} from './storage'

describe('parseExpense', () => {
  const raw = { id: 'a', amount: 12.5, category: 'Comida', date: '2026-07-04', note: 'menú' }

  it('parses a valid record', () => {
    expect(parseExpense(raw)).toEqual(raw)
  })

  it('defaults a missing note to an empty string', () => {
    expect(parseExpense({ ...raw, note: undefined })?.note).toBe('')
  })

  it('rejects non-objects', () => {
    expect(parseExpense(null)).toBeNull()
    expect(parseExpense('nope')).toBeNull()
    expect(parseExpense([raw])).toBeNull()
  })

  it('rejects a missing or empty id', () => {
    expect(parseExpense({ ...raw, id: '' })).toBeNull()
    expect(parseExpense({ ...raw, id: 7 })).toBeNull()
  })

  it('rejects non-positive, non-finite or non-numeric amounts', () => {
    expect(parseExpense({ ...raw, amount: 0 })).toBeNull()
    expect(parseExpense({ ...raw, amount: -1 })).toBeNull()
    expect(parseExpense({ ...raw, amount: Number.NaN })).toBeNull()
    expect(parseExpense({ ...raw, amount: Number.POSITIVE_INFINITY })).toBeNull()
    expect(parseExpense({ ...raw, amount: '12.5' })).toBeNull()
  })

  it('keeps user-created categories and normalizes them', () => {
    expect(parseExpense({ ...raw, category: '  Mascotas  ' })?.category).toBe('Mascotas')
  })

  it('rejects empty categories and invalid dates', () => {
    expect(parseExpense({ ...raw, category: '   ' })).toBeNull()
    expect(parseExpense({ ...raw, category: 7 })).toBeNull()
    expect(parseExpense({ ...raw, date: '04/07/2026' })).toBeNull()
  })
})

describe('parseExpenses', () => {
  it('drops malformed entries and keeps valid ones', () => {
    const valid = makeExpense()
    expect(parseExpenses([valid, null, { id: 'x' }, 42])).toEqual([valid])
  })

  it('returns an empty list for non-arrays', () => {
    expect(parseExpenses({ expenses: [] })).toEqual([])
    expect(parseExpenses(undefined)).toEqual([])
  })
})

describe('serialize / deserialize', () => {
  it('round-trips expenses', () => {
    const expenses = [makeExpense(), makeExpense({ amount: 3.5, category: 'Ocio' })]
    expect(deserializeExpenses(serializeExpenses(expenses))).toEqual(expenses)
  })

  it('returns an empty list for invalid JSON', () => {
    expect(deserializeExpenses('{not json')).toEqual([])
  })
})

describe('loadExpenses / saveExpenses', () => {
  beforeEach(() => localStorage.clear())

  it('returns an empty list when nothing is stored', () => {
    expect(loadExpenses()).toEqual([])
  })

  it('persists and reads back from localStorage', () => {
    const expenses = [makeExpense()]
    expect(saveExpenses(expenses)).toBe(true)
    expect(localStorage.getItem(STORAGE_KEY)).not.toBeNull()
    expect(loadExpenses()).toEqual(expenses)
  })

  it('ignores corrupted stored data', () => {
    localStorage.setItem(STORAGE_KEY, 'nope')
    expect(loadExpenses()).toEqual([])
  })

  it('returns false when storage rejects the write (quota, private mode)', () => {
    const storage = {
      getItem: vi.fn(),
      setItem: vi.fn(() => {
        throw new Error('QuotaExceededError')
      }),
    } as unknown as Storage
    expect(saveExpenses([makeExpense()], storage)).toBe(false)
  })

  it('returns an empty list when storage reads throw', () => {
    const storage = {
      getItem: vi.fn(() => {
        throw new Error('SecurityError')
      }),
    } as unknown as Storage
    expect(loadExpenses(storage)).toEqual([])
  })
})
