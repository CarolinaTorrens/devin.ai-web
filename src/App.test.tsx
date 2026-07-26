import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest'
import App from './App'
import { saveExpenses } from './lib/storage'
import { makeExpense } from './test/factories'

const TODAY = new Date(2026, 6, 15)

async function addExpense(amount: string, category = 'Comida', note = '') {
  await userEvent.type(screen.getByLabelText('Importe'), amount)
  await userEvent.selectOptions(screen.getByLabelText('Categoría'), category)
  if (note !== '') await userEvent.type(screen.getByLabelText('Nota'), note)
  await userEvent.click(screen.getByRole('button', { name: 'Añadir gasto' }))
}

describe('App', () => {
  beforeEach(() => {
    localStorage.clear()
    vi.useFakeTimers({ shouldAdvanceTime: true, now: TODAY })
  })

  afterEach(() => {
    vi.useRealTimers()
  })

  it('starts on the monthly view with an empty state', () => {
    render(<App />)
    expect(screen.getByRole('tab', { name: 'Mensual' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByText(/Todavía no hay gastos/)).toBeInTheDocument()
  })

  it('adds an expense and updates the summary', async () => {
    render(<App />)
    await addExpense('20', 'Comida', 'menú')

    expect(within(screen.getByRole('list', { name: 'Gastos' })).getAllByRole('listitem')).toHaveLength(1)
    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('20,00')
    expect(screen.getByText('Nº de gastos').nextSibling).toHaveTextContent('1')
  })

  it('aggregates several expenses by category', async () => {
    render(<App />)
    await addExpense('20', 'Comida')
    await addExpense('30', 'Ocio')

    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('50,00')
    const breakdown = screen.getByRole('list', { name: 'Gastos por categoría' })
    expect(within(breakdown).getAllByRole('listitem')[0]).toHaveTextContent('Ocio')
  })

  it('edits an existing expense', async () => {
    render(<App />)
    await addExpense('20', 'Comida')

    await userEvent.click(screen.getByRole('button', { name: 'Editar gasto de Comida' }))
    const amount = screen.getByLabelText('Importe')
    await userEvent.clear(amount)
    await userEvent.type(amount, '35')
    await userEvent.click(screen.getByRole('button', { name: 'Guardar cambios' }))

    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('35,00')
    expect(within(screen.getByRole('list', { name: 'Gastos' })).getAllByRole('listitem')).toHaveLength(1)
  })

  it('deletes an expense', async () => {
    render(<App />)
    await addExpense('20', 'Comida')

    await userEvent.click(screen.getByRole('button', { name: 'Eliminar gasto de Comida' }))

    expect(screen.getByText(/Todavía no hay gastos/)).toBeInTheDocument()
    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('0,00')
  })

  it('filters by period', async () => {
    saveExpenses([
      makeExpense({ id: 'today', amount: 10, date: '2026-07-15' }),
      makeExpense({ id: 'earlier', amount: 40, date: '2026-07-02' }),
    ])
    render(<App />)

    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('50,00')

    await userEvent.click(screen.getByRole('tab', { name: 'Diario' }))
    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('10,00')
  })

  it('cancels an edit without changing the expense', async () => {
    render(<App />)
    await addExpense('20', 'Comida')

    await userEvent.click(screen.getByRole('button', { name: 'Editar gasto de Comida' }))
    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))

    expect(screen.getByRole('button', { name: 'Añadir gasto' })).toBeInTheDocument()
    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('20,00')
  })

  it('navigates to the previous period', async () => {
    saveExpenses([makeExpense({ amount: 40, date: '2026-06-10' })])
    render(<App />)

    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('0,00')

    await userEvent.click(screen.getByRole('button', { name: 'Periodo anterior' }))
    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('40,00')
  })

  it('navigates to the next period', async () => {
    saveExpenses([makeExpense({ amount: 25, date: '2026-08-10' })])
    render(<App />)

    await userEvent.click(screen.getByRole('button', { name: 'Periodo siguiente' }))
    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('25,00')
  })

  it('reloads the expenses saved in localStorage', () => {
    saveExpenses([makeExpense({ amount: 12.5, date: '2026-07-15', note: 'guardado' })])
    render(<App />)
    expect(screen.getByText(/guardado/)).toBeInTheDocument()
  })
})
