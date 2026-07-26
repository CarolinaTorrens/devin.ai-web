import { render, screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, describe, expect, it, vi } from 'vitest'
import { makeExpense } from '../test/factories'
import DataControls from './DataControls'
import * as files from '../lib/files'

afterEach(() => {
  vi.restoreAllMocks()
})

function jsonFile(content: string): File {
  return new File([content], 'gastos.json', { type: 'application/json' })
}

describe('DataControls', () => {
  it('exports the expenses as JSON', async () => {
    const download = vi.spyOn(files, 'downloadFile').mockImplementation(() => {})
    render(<DataControls expenses={[makeExpense({ amount: 5 })]} onImport={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Exportar JSON' }))

    const [filename, content, mime] = download.mock.calls[0]
    expect(filename).toBe('gastos.json')
    expect(mime).toBe('application/json')
    expect(JSON.parse(content)).toHaveLength(1)
  })

  it('exports the expenses as CSV', async () => {
    const download = vi.spyOn(files, 'downloadFile').mockImplementation(() => {})
    render(<DataControls expenses={[makeExpense()]} onImport={vi.fn()} />)

    await userEvent.click(screen.getByRole('button', { name: 'Exportar CSV' }))

    const [filename, content, mime] = download.mock.calls[0]
    expect(filename).toBe('gastos.csv')
    expect(mime).toBe('text/csv')
    expect(content.split('\n')).toHaveLength(2)
  })

  it('imports valid expenses from a JSON file', async () => {
    const onImport = vi.fn()
    const imported = makeExpense({ id: 'imported' })
    render(<DataControls expenses={[]} onImport={onImport} />)

    await userEvent.upload(
      screen.getByLabelText('Importar gastos'),
      jsonFile(JSON.stringify([imported])),
    )

    await waitFor(() => expect(onImport).toHaveBeenCalledWith([imported]))
    expect(screen.getByRole('status')).toHaveTextContent('1 gastos importados')
  })

  it('opens the file picker from the import button', async () => {
    render(<DataControls expenses={[]} onImport={vi.fn()} />)
    const click = vi.spyOn(screen.getByLabelText('Importar gastos'), 'click')

    await userEvent.click(screen.getByRole('button', { name: 'Importar JSON' }))
    expect(click).toHaveBeenCalledOnce()
  })

  it('reports a file without valid expenses', async () => {
    const onImport = vi.fn()
    render(<DataControls expenses={[]} onImport={onImport} />)

    await userEvent.upload(screen.getByLabelText('Importar gastos'), jsonFile('{"nope":true}'))

    await waitFor(() =>
      expect(screen.getByRole('status')).toHaveTextContent('no contiene gastos válidos'),
    )
    expect(onImport).not.toHaveBeenCalled()
  })
})
