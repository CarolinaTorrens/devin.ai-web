import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeExpense } from '../test/factories'
import ExpenseList from './ExpenseList'

describe('ExpenseList', () => {
  it('shows an empty state', () => {
    render(<ExpenseList expenses={[]} currency="EUR" onEdit={vi.fn()} onRemove={vi.fn()} />)
    expect(screen.getByText(/Todavía no hay gastos/)).toBeInTheDocument()
    expect(screen.queryByRole('list')).toBeNull()
  })

  it('renders newest first', () => {
    const expenses = [
      makeExpense({ date: '2026-07-01', category: 'Comida' }),
      makeExpense({ date: '2026-07-09', category: 'Ocio' }),
    ]
    render(<ExpenseList expenses={expenses} currency="EUR" onEdit={vi.fn()} onRemove={vi.fn()} />)

    const items = screen.getAllByRole('listitem')
    expect(items[0]).toHaveTextContent('Ocio')
    expect(items[1]).toHaveTextContent('Comida')
  })

  it('shows the amount and the note', () => {
    render(
      <ExpenseList
        expenses={[makeExpense({ amount: 12.5, note: 'menú' })]}
        currency="EUR"
        onEdit={vi.fn()}
        onRemove={vi.fn()}
      />,
    )
    expect(screen.getByText(/12,50/)).toBeInTheDocument()
    expect(screen.getByText(/menú/)).toBeInTheDocument()
  })

  it('calls onEdit and onRemove with the right expense', async () => {
    const onEdit = vi.fn()
    const onRemove = vi.fn()
    const expense = makeExpense({ id: 'x1', category: 'Hogar' })
    render(<ExpenseList expenses={[expense]} currency="EUR" onEdit={onEdit} onRemove={onRemove} />)

    await userEvent.click(screen.getByRole('button', { name: 'Editar gasto de Hogar' }))
    await userEvent.click(screen.getByRole('button', { name: 'Eliminar gasto de Hogar' }))

    expect(onEdit).toHaveBeenCalledWith(expense)
    expect(onRemove).toHaveBeenCalledWith('x1')
  })
})
