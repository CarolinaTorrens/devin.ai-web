import { useMemo, useState } from 'react'
import type { Expense, ExpenseDraft, Period } from './types'
import { formatPeriodLabel, periodRange, shiftPeriod, todayIso } from './lib/dates'
import { averagePerDay, filterByPeriod, total, totalsByCategory } from './lib/expenses'
import { daysInRange } from './lib/range'
import { useExpenses } from './hooks/useExpenses'
import CategoryBreakdown from './components/CategoryBreakdown'
import DataControls from './components/DataControls'
import ExpenseForm from './components/ExpenseForm'
import ExpenseList from './components/ExpenseList'
import PeriodTabs from './components/PeriodTabs'
import SummaryCards from './components/SummaryCards'

export default function App() {
  const { expenses, add, update, remove, replaceAll } = useExpenses()
  const [period, setPeriod] = useState<Period>('month')
  const [reference, setReference] = useState(() => todayIso())
  const [editing, setEditing] = useState<Expense | null>(null)

  const visible = useMemo(
    () => filterByPeriod(expenses, period, reference),
    [expenses, period, reference],
  )
  const periodTotal = total(visible)
  const days = daysInRange(periodRange(period, reference))

  function handleSubmit(draft: ExpenseDraft) {
    if (editing) {
      update({ ...editing, ...draft })
      setEditing(null)
      return
    }
    add(draft)
  }

  return (
    <main className="mx-auto flex max-w-3xl flex-col gap-8 px-5 py-10">
      <header className="flex flex-wrap items-center justify-between gap-3">
        <h1 className="text-2xl font-semibold tracking-tight">Mis gastos</h1>
        <PeriodTabs value={period} onChange={setPeriod} />
      </header>

      <section className="rounded-2xl border border-neutral-200 bg-white p-5">
        <ExpenseForm
          key={editing?.id ?? 'new'}
          onSubmit={handleSubmit}
          editing={editing}
          onCancelEdit={() => setEditing(null)}
        />
      </section>

      <section className="flex flex-col gap-4">
        <div className="flex items-center justify-between">
          <button
            type="button"
            aria-label="Periodo anterior"
            onClick={() => setReference(shiftPeriod(period, reference, -1))}
            className="rounded-lg px-2 py-1 text-sm text-neutral-500 hover:bg-neutral-100"
          >
            ←
          </button>
          <p className="text-sm font-medium">{formatPeriodLabel(period, reference)}</p>
          <button
            type="button"
            aria-label="Periodo siguiente"
            onClick={() => setReference(shiftPeriod(period, reference, 1))}
            className="rounded-lg px-2 py-1 text-sm text-neutral-500 hover:bg-neutral-100"
          >
            →
          </button>
        </div>

        <SummaryCards
          totalAmount={periodTotal}
          count={visible.length}
          averageAmount={averagePerDay(visible, days)}
        />
        <CategoryBreakdown totals={totalsByCategory(visible)} />
      </section>

      <section>
        <ExpenseList
          expenses={visible}
          onEdit={setEditing}
          onRemove={(id) => {
            remove(id)
            if (editing?.id === id) setEditing(null)
          }}
        />
      </section>

      <footer className="flex flex-col gap-2 border-t border-neutral-100 pt-5">
        <DataControls expenses={expenses} onImport={replaceAll} />
        <p className="text-xs text-neutral-400">
          Los datos se guardan solo en este navegador (localStorage). Exporta para respaldarlos.
        </p>
      </footer>
    </main>
  )
}
