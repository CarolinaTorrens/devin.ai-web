import type { Expense } from '../types'
import { formatDate } from '../lib/dates'
import { formatCurrency } from '../lib/format'
import { sortByDateDesc } from '../lib/expenses'

interface Props {
  expenses: readonly Expense[]
  currency: string
  onEdit: (expense: Expense) => void
  onRemove: (id: string) => void
}

export default function ExpenseList({ expenses, currency, onEdit, onRemove }: Props) {
  if (expenses.length === 0) {
    return (
      <p className="py-8 text-center text-sm text-neutral-400">
        Todavía no hay gastos en este periodo.
      </p>
    )
  }

  return (
    <ul aria-label="Gastos" className="divide-y divide-neutral-100">
      {sortByDateDesc(expenses).map((expense) => (
        <li key={expense.id} className="flex items-center gap-3 py-3">
          <div className="min-w-0 flex-1">
            <p className="truncate text-sm font-medium">
              {expense.category}
              {expense.note !== '' && (
                <span className="font-normal text-neutral-500"> · {expense.note}</span>
              )}
            </p>
            <p className="text-xs text-neutral-400">{formatDate(expense.date)}</p>
          </div>
          <span className="text-sm font-semibold tabular-nums">
            {formatCurrency(expense.amount, currency)}
          </span>
          <button
            type="button"
            onClick={() => onEdit(expense)}
            aria-label={`Editar gasto de ${expense.category}`}
            className="text-xs text-neutral-500 hover:text-neutral-900"
          >
            Editar
          </button>
          <button
            type="button"
            onClick={() => onRemove(expense.id)}
            aria-label={`Eliminar gasto de ${expense.category}`}
            className="text-xs text-neutral-400 hover:text-red-600"
          >
            Eliminar
          </button>
        </li>
      ))}
    </ul>
  )
}
