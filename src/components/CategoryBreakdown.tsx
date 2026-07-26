import type { CategoryTotal } from '../lib/expenses'
import { formatCurrency, formatPercent } from '../lib/format'

interface Props {
  totals: readonly CategoryTotal[]
  currency: string
}

export default function CategoryBreakdown({ totals, currency }: Props) {
  if (totals.length === 0) return null

  return (
    <ul aria-label="Gastos por categoría" className="space-y-2">
      {totals.map((item) => (
        <li key={item.category}>
          <div className="flex items-baseline justify-between text-sm">
            <span>{item.category}</span>
            <span className="tabular-nums text-neutral-500">
              {formatCurrency(item.amount, currency)} · {formatPercent(item.share)}
            </span>
          </div>
          <div className="mt-1 h-1.5 rounded-full bg-neutral-100">
            <div
              className="h-1.5 rounded-full bg-neutral-900"
              style={{ width: `${Math.max(item.share, 2)}%` }}
            />
          </div>
        </li>
      ))}
    </ul>
  )
}
