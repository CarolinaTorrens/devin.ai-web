import { useRef, useState } from 'react'
import type { Expense } from '../types'
import { deserializeExpenses, serializeExpenses } from '../lib/storage'
import { toCsv } from '../lib/csv'
import { downloadFile, readFileAsText } from '../lib/files'

interface Props {
  expenses: readonly Expense[]
  onImport: (expenses: readonly Expense[]) => void
}

const buttonClass =
  'rounded-lg border border-neutral-200 px-3 py-1.5 text-xs text-neutral-600 hover:bg-neutral-100'

export default function DataControls({ expenses, onImport }: Props) {
  const inputRef = useRef<HTMLInputElement>(null)
  const [message, setMessage] = useState('')

  async function handleFile(file: File) {
    const imported = deserializeExpenses(await readFileAsText(file))
    if (imported.length === 0) {
      setMessage('El archivo no contiene gastos válidos')
      return
    }
    onImport(imported)
    setMessage(`${imported.length} gastos importados`)
  }

  return (
    <div className="flex flex-wrap items-center gap-2">
      <button
        type="button"
        className={buttonClass}
        onClick={() =>
          downloadFile('gastos.json', serializeExpenses(expenses), 'application/json')
        }
      >
        Exportar JSON
      </button>
      <button
        type="button"
        className={buttonClass}
        onClick={() => downloadFile('gastos.csv', toCsv(expenses), 'text/csv')}
      >
        Exportar CSV
      </button>
      <button type="button" className={buttonClass} onClick={() => inputRef.current?.click()}>
        Importar JSON
      </button>
      <input
        ref={inputRef}
        type="file"
        accept="application/json"
        aria-label="Importar gastos"
        className="hidden"
        onChange={(event) => {
          const file = event.target.files?.[0]
          if (file) void handleFile(file)
          event.target.value = ''
        }}
      />
      {message !== '' && (
        <span role="status" className="text-xs text-neutral-500">
          {message}
        </span>
      )}
    </div>
  )
}
