import { useState } from 'react'
import type { Category, Expense, ExpenseDraft } from '../types'
import { todayIso } from '../lib/dates'
import { validateDraft } from '../lib/expenses'

interface Props {
  onSubmit: (draft: ExpenseDraft) => void
  categories: readonly Category[]
  /** Remount the form (via `key`) to load a different expense into the fields. */
  editing?: Expense | null
  onCancelEdit?: () => void
}

interface FormState {
  amount: string
  category: string
  date: string
  note: string
}

function initialState(categories: readonly Category[], editing?: Expense | null): FormState {
  return {
    amount: editing ? String(editing.amount) : '',
    category: editing ? editing.category : (categories[0] ?? ''),
    date: editing ? editing.date : todayIso(),
    note: editing ? editing.note : '',
  }
}

const inputClass =
  'w-full rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900'

export default function ExpenseForm({
  onSubmit,
  categories,
  editing = null,
  onCancelEdit,
}: Props) {
  const [form, setForm] = useState<FormState>(() => initialState(categories, editing))
  const [errors, setErrors] = useState<ReturnType<typeof validateDraft>['errors']>({})

  /** An expense can reference a category the user deleted afterwards. */
  const options = categories.includes(form.category) ? categories : [form.category, ...categories]

  function handleSubmit(event: React.FormEvent) {
    event.preventDefault()
    const result = validateDraft(form, options)
    setErrors(result.errors)
    if (!result.valid) return

    onSubmit({
      amount: Number(form.amount.replace(',', '.')),
      category: form.category,
      date: form.date,
      note: form.note,
    })
    setForm(initialState(categories))
  }

  return (
    <form onSubmit={handleSubmit} aria-label="Nuevo gasto" className="grid gap-3 sm:grid-cols-4">
      <div className="sm:col-span-1">
        <label htmlFor="amount" className="mb-1 block text-xs text-neutral-500">
          Importe
        </label>
        <input
          id="amount"
          name="amount"
          inputMode="decimal"
          placeholder="0,00"
          className={inputClass}
          value={form.amount}
          onChange={(event) => setForm({ ...form, amount: event.target.value })}
          aria-invalid={errors.amount !== undefined}
        />
        {errors.amount !== undefined && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.amount}
          </p>
        )}
      </div>

      <div className="sm:col-span-1">
        <label htmlFor="category" className="mb-1 block text-xs text-neutral-500">
          Categoría
        </label>
        <select
          id="category"
          name="category"
          className={inputClass}
          value={form.category}
          onChange={(event) => setForm({ ...form, category: event.target.value })}
        >
          {options.map((category) => (
            <option key={category} value={category}>
              {category}
            </option>
          ))}
        </select>
      </div>

      <div className="sm:col-span-1">
        <label htmlFor="date" className="mb-1 block text-xs text-neutral-500">
          Fecha
        </label>
        <input
          id="date"
          name="date"
          type="date"
          className={inputClass}
          value={form.date}
          onChange={(event) => setForm({ ...form, date: event.target.value })}
          aria-invalid={errors.date !== undefined}
        />
        {errors.date !== undefined && (
          <p role="alert" className="mt-1 text-xs text-red-600">
            {errors.date}
          </p>
        )}
      </div>

      <div className="sm:col-span-1">
        <label htmlFor="note" className="mb-1 block text-xs text-neutral-500">
          Nota
        </label>
        <input
          id="note"
          name="note"
          placeholder="Opcional"
          className={inputClass}
          value={form.note}
          onChange={(event) => setForm({ ...form, note: event.target.value })}
        />
      </div>

      <div className="flex gap-2 sm:col-span-4">
        <button
          type="submit"
          className="rounded-lg bg-neutral-900 px-4 py-2 text-sm font-medium text-white hover:bg-neutral-700"
        >
          {editing ? 'Guardar cambios' : 'Añadir gasto'}
        </button>
        {editing && (
          <button
            type="button"
            onClick={onCancelEdit}
            className="rounded-lg border border-neutral-200 px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}
