import { useCallback, useEffect, useState } from 'react'
import type { Expense, ExpenseDraft } from '../types'
import { createExpense, removeExpense, upsertExpense } from '../lib/expenses'
import { loadExpenses, saveExpenses } from '../lib/storage'

function newId(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  return `${Date.now()}-${Math.random().toString(36).slice(2)}`
}

export interface UseExpenses {
  expenses: Expense[]
  add: (draft: ExpenseDraft) => Expense
  update: (expense: Expense) => void
  remove: (id: string) => void
  replaceAll: (expenses: readonly Expense[]) => void
}

export function useExpenses(): UseExpenses {
  const [expenses, setExpenses] = useState<Expense[]>(() => loadExpenses())

  useEffect(() => {
    saveExpenses(expenses)
  }, [expenses])

  const add = useCallback((draft: ExpenseDraft) => {
    const expense = createExpense(draft, newId())
    setExpenses((current) => upsertExpense(current, expense))
    return expense
  }, [])

  const update = useCallback((expense: Expense) => {
    setExpenses((current) => upsertExpense(current, expense))
  }, [])

  const remove = useCallback((id: string) => {
    setExpenses((current) => removeExpense(current, id))
  }, [])

  const replaceAll = useCallback((next: readonly Expense[]) => {
    setExpenses([...next])
  }, [])

  return { expenses, add, update, remove, replaceAll }
}
