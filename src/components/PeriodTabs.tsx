import type { Period } from '../types'

const LABELS: Record<Period, string> = {
  day: 'Diario',
  week: 'Semanal',
  month: 'Mensual',
}

const PERIODS: Period[] = ['day', 'week', 'month']

interface Props {
  value: Period
  onChange: (period: Period) => void
}

export default function PeriodTabs({ value, onChange }: Props) {
  return (
    <div role="tablist" aria-label="Periodo" className="inline-flex rounded-lg bg-neutral-100 p-1">
      {PERIODS.map((period) => (
        <button
          key={period}
          role="tab"
          type="button"
          aria-selected={period === value}
          onClick={() => onChange(period)}
          className={`rounded-md px-3 py-1.5 text-sm transition ${
            period === value ? 'bg-white font-medium shadow-sm' : 'text-neutral-500'
          }`}
        >
          {LABELS[period]}
        </button>
      ))}
    </div>
  )
}
