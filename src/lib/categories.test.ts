import { describe, expect, it } from 'vitest'
import { makeExpense } from '../test/factories'
import {
  MAX_CATEGORY_LENGTH,
  addCategory,
  countExpensesInCategory,
  hasCategory,
  normalizeCategory,
  removeCategory,
} from './categories'

describe('normalizeCategory', () => {
  it('trims and collapses whitespace', () => {
    expect(normalizeCategory('  Cuidado   personal  ')).toBe('Cuidado personal')
    expect(normalizeCategory('   ')).toBe('')
  })
})

describe('hasCategory', () => {
  const categories = ['Comida', 'Ahorro']

  it('matches ignoring case and accents', () => {
    expect(hasCategory(categories, 'comida')).toBe(true)
    expect(hasCategory(categories, 'AHORRO')).toBe(true)
    expect(hasCategory(['Cafetería'], 'cafeteria')).toBe(true)
  })

  it('does not match unknown names', () => {
    expect(hasCategory(categories, 'Cripto')).toBe(false)
  })
})

describe('addCategory', () => {
  const categories = ['Comida', 'Ahorro']

  it('appends the normalized name', () => {
    const result = addCategory(categories, '  Mascotas  ')
    expect(result).toEqual({ ok: true, categories: ['Comida', 'Ahorro', 'Mascotas'] })
  })

  it('rejects an empty name', () => {
    expect(addCategory(categories, '   ')).toEqual({ ok: false, error: 'Escribe un nombre' })
  })

  it('rejects a name longer than the limit', () => {
    const result = addCategory(categories, 'x'.repeat(MAX_CATEGORY_LENGTH + 1))
    expect(result.ok).toBe(false)
  })

  it('rejects a duplicate regardless of case or accents', () => {
    expect(addCategory(categories, 'comida').ok).toBe(false)
    expect(addCategory(categories, 'ahórro').ok).toBe(false)
  })

  it('does not mutate the input list', () => {
    addCategory(categories, 'Mascotas')
    expect(categories).toEqual(['Comida', 'Ahorro'])
  })
})

describe('countExpensesInCategory', () => {
  it('counts matches ignoring case', () => {
    const expenses = [
      makeExpense({ category: 'Ahorro' }),
      makeExpense({ category: 'ahorro' }),
      makeExpense({ category: 'Comida' }),
    ]
    expect(countExpensesInCategory(expenses, 'Ahorro')).toBe(2)
    expect(countExpensesInCategory(expenses, 'Ocio')).toBe(0)
  })
})

describe('removeCategory', () => {
  const categories = ['Comida', 'Ahorro', 'Ocio']

  it('removes an unused category', () => {
    const result = removeCategory(categories, [], 'Ahorro')
    expect(result).toEqual({ ok: true, categories: ['Comida', 'Ocio'] })
  })

  it('refuses to remove an unknown category', () => {
    expect(removeCategory(categories, [], 'Cripto')).toEqual({
      ok: false,
      error: 'No existe esa categoría',
    })
  })

  it('refuses to remove the last remaining category', () => {
    expect(removeCategory(['Comida'], [], 'Comida').ok).toBe(false)
  })

  it('refuses to remove a category still used by an expense', () => {
    const expenses = [makeExpense({ category: 'Ahorro' })]
    const result = removeCategory(categories, expenses, 'Ahorro')
    expect(result).toEqual({
      ok: false,
      error: 'No se puede borrar: 1 gasto usa esta categoría',
    })
  })

  it('pluralises the error for several expenses', () => {
    const expenses = [makeExpense({ category: 'Ocio' }), makeExpense({ category: 'Ocio' })]
    const result = removeCategory(categories, expenses, 'Ocio')
    expect(result.ok).toBe(false)
    expect(result.ok === false && result.error).toContain('2 gastos usan')
  })
})
