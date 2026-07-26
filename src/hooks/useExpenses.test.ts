import { act } from 'react'
import { renderHook } from '@testing-library/react'
import { beforeEach, describe, expect, it } from 'vitest'
import { makeExpense } from '../test/factories'
import { STORAGE_KEY, saveExpenses } from '../lib/storage'
import { useExpenses } from './useExpenses'

const draft = { amount: 12.5, category: 'Comida' as const, date: '2026-07-04', note: 'menú' }

describe('useExpenses', () => {
  beforeEach(() => localStorage.clear())

  it('starts empty when there is nothing stored', () => {
    const { result } = renderHook(() => useExpenses())
    expect(result.current.expenses).toEqual([])
  })

  it('hydrates from localStorage', () => {
    const stored = makeExpense()
    saveExpenses([stored])
    const { result } = renderHook(() => useExpenses())
    expect(result.current.expenses).toEqual([stored])
  })

  it('adds an expense with a generated id and persists it', () => {
    const { result } = renderHook(() => useExpenses())
    act(() => {
      result.current.add(draft)
    })

    expect(result.current.expenses).toHaveLength(1)
    expect(result.current.expenses[0].id).not.toBe('')
    expect(JSON.parse(localStorage.getItem(STORAGE_KEY) ?? '[]')).toHaveLength(1)
  })

  it('generates a distinct id per expense', () => {
    const { result } = renderHook(() => useExpenses())
    act(() => {
      result.current.add(draft)
      result.current.add(draft)
    })
    const [first, second] = result.current.expenses
    expect(first.id).not.toBe(second.id)
  })

  it('updates an existing expense in place', () => {
    const { result } = renderHook(() => useExpenses())
    act(() => {
      result.current.add(draft)
    })
    const created = result.current.expenses[0]

    act(() => {
      result.current.update({ ...created, amount: 99 })
    })
    expect(result.current.expenses).toHaveLength(1)
    expect(result.current.expenses[0].amount).toBe(99)
  })

  it('removes an expense', () => {
    const { result } = renderHook(() => useExpenses())
    act(() => {
      result.current.add(draft)
    })
    const created = result.current.expenses[0]

    act(() => {
      result.current.remove(created.id)
    })
    expect(result.current.expenses).toEqual([])
  })

  it('replaces the whole list on import', () => {
    const { result } = renderHook(() => useExpenses())
    act(() => {
      result.current.add(draft)
    })
    const imported = [makeExpense({ id: 'imported' })]

    act(() => {
      result.current.replaceAll(imported)
    })
    expect(result.current.expenses).toEqual(imported)
  })

  it('survives a remount through localStorage', () => {
    const first = renderHook(() => useExpenses())
    act(() => {
      first.result.current.add(draft)
    })
    first.unmount()

    const second = renderHook(() => useExpenses())
    expect(second.result.current.expenses).toHaveLength(1)
    expect(second.result.current.expenses[0].note).toBe('menú')
  })
})
