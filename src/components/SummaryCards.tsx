import { formatCurrency } from '../lib/format'

interface Props {
  totalAmount: number
  count: number
  averageAmount: number
  currency: string
}

function Card({ label, value }: { label: string; value: string }) {
  return (
    <div className="rounded-xl border border-neutral-200 bg-white p-4">
      <p className="text-xs text-neutral-500">{label}</p>
      <p className="mt-1 text-xl font-semibold tabular-nums">{value}</p>
    </div>
  )
}

export default function SummaryCards({ totalAmount, count, averageAmount, currency }: Props) {
  return (
    <div className="grid gap-3 sm:grid-cols-3">
      <Card label="Total del periodo" value={formatCurrency(totalAmount, currency)} />
      <Card label="Nº de gastos" value={String(count)} />
      <Card label="Media por día" value={formatCurrency(averageAmount, currency)} />
    </div>
  )
}
