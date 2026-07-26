import { useState } from 'react'
import type { Category, Expense } from '../types'
import { CURRENCIES } from '../lib/currency'
import { MAX_CATEGORY_LENGTH, addCategory, removeCategory } from '../lib/categories'

interface Props {
  currency: string
  onCurrencyChange: (currency: string) => void
  categories: readonly Category[]
  onCategoriesChange: (categories: readonly Category[]) => void
  expenses: readonly Expense[]
}

const inputClass =
  'rounded-lg border border-neutral-200 bg-white px-3 py-2 text-sm outline-none focus:border-neutral-900'

export default function SettingsPanel({
  currency,
  onCurrencyChange,
  categories,
  onCategoriesChange,
  expenses,
}: Props) {
  const [name, setName] = useState('')
  const [error, setError] = useState('')

  function handleAdd(event: React.FormEvent) {
    event.preventDefault()
    const result = addCategory(categories, name)
    if (!result.ok) {
      setError(result.error)
      return
    }
    onCategoriesChange(result.categories)
    setName('')
    setError('')
  }

  function handleRemove(category: Category) {
    const result = removeCategory(categories, expenses, category)
    if (!result.ok) {
      setError(result.error)
      return
    }
    onCategoriesChange(result.categories)
    setError('')
  }

  return (
    <div className="flex flex-col gap-5">
      <div>
        <label htmlFor="currency" className="mb-1 block text-xs text-neutral-500">
          Moneda
        </label>
        <select
          id="currency"
          className={`${inputClass} w-full sm:w-72`}
          value={currency}
          onChange={(event) => onCurrencyChange(event.target.value)}
        >
          {CURRENCIES.map((item) => (
            <option key={item.code} value={item.code}>
              {item.code} · {item.label}
            </option>
          ))}
        </select>
      </div>

      <div>
        <p className="mb-2 text-xs text-neutral-500">Categorías</p>
        <ul aria-label="Categorías" className="mb-3 flex flex-wrap gap-2">
          {categories.map((category) => (
            <li
              key={category}
              className="flex items-center gap-1.5 rounded-full bg-neutral-100 py-1 pl-3 pr-1.5 text-sm"
            >
              {category}
              <button
                type="button"
                onClick={() => handleRemove(category)}
                aria-label={`Borrar categoría ${category}`}
                className="grid size-5 place-items-center rounded-full text-neutral-400 hover:bg-neutral-200 hover:text-red-600"
              >
                ×
              </button>
            </li>
          ))}
        </ul>

        <form onSubmit={handleAdd} aria-label="Añadir categoría" className="flex gap-2">
          <label htmlFor="new-category" className="sr-only">
            Nueva categoría
          </label>
          <input
            id="new-category"
            className={`${inputClass} flex-1`}
            placeholder="Nueva categoría"
            maxLength={MAX_CATEGORY_LENGTH}
            value={name}
            onChange={(event) => setName(event.target.value)}
          />
          <button
            type="submit"
            className="rounded-lg border border-neutral-200 px-4 py-2 text-sm text-neutral-600 hover:bg-neutral-100"
          >
            Añadir
          </button>
        </form>

        {error !== '' && (
          <p role="alert" className="mt-2 text-xs text-red-600">
            {error}
          </p>
        )}
      </div>
    </div>
  )
}
