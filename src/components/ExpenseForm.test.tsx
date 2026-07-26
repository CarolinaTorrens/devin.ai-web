import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeExpense } from '../test/factories'
import ExpenseForm from './ExpenseForm'
import { DEFAULT_CATEGORIES as CATEGORIES } from '../types'

describe('ExpenseForm', () => {
  it('submits a normalised draft', async () => {
    const onSubmit = vi.fn()
    render(<ExpenseForm onSubmit={onSubmit} categories={CATEGORIES} />)

    await userEvent.type(screen.getByLabelText('Importe'), '12,50')
    await userEvent.selectOptions(screen.getByLabelText('Categoría'), 'Ocio')
    await userEvent.clear(screen.getByLabelText('Fecha'))
    await userEvent.type(screen.getByLabelText('Fecha'), '2026-07-04')
    await userEvent.type(screen.getByLabelText('Nota'), 'cine')
    await userEvent.click(screen.getByRole('button', { name: 'Añadir gasto' }))

    expect(onSubmit).toHaveBeenCalledWith({
      amount: 12.5,
      category: 'Ocio',
      date: '2026-07-04',
      note: 'cine',
    })
  })

  it('clears the amount after a successful submit', async () => {
    render(<ExpenseForm onSubmit={vi.fn()} categories={CATEGORIES} />)
    const amount = screen.getByLabelText('Importe')

    await userEvent.type(amount, '10')
    await userEvent.click(screen.getByRole('button', { name: 'Añadir gasto' }))
    expect(amount).toHaveValue('')
  })

  it('shows an error and does not submit an invalid amount', async () => {
    const onSubmit = vi.fn()
    render(<ExpenseForm onSubmit={onSubmit} categories={CATEGORIES} />)

    await userEvent.click(screen.getByRole('button', { name: 'Añadir gasto' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('Introduce un importe válido')
    expect(screen.getByLabelText('Importe')).toHaveAttribute('aria-invalid', 'true')
  })

  it('rejects a non-positive amount', async () => {
    const onSubmit = vi.fn()
    render(<ExpenseForm onSubmit={onSubmit} categories={CATEGORIES} />)

    await userEvent.type(screen.getByLabelText('Importe'), '0')
    await userEvent.click(screen.getByRole('button', { name: 'Añadir gasto' }))

    expect(onSubmit).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('mayor que 0')
  })

  it('prefills the fields when editing', () => {
    const editing = makeExpense({ amount: 42, category: 'Salud', note: 'farmacia' })
    render(<ExpenseForm onSubmit={vi.fn()} categories={CATEGORIES} editing={editing} />)

    expect(screen.getByLabelText('Importe')).toHaveValue('42')
    expect(screen.getByLabelText('Categoría')).toHaveValue('Salud')
    expect(screen.getByLabelText('Nota')).toHaveValue('farmacia')
    expect(screen.getByRole('button', { name: 'Guardar cambios' })).toBeInTheDocument()
  })

  it('calls onCancelEdit from the cancel button', async () => {
    const onCancelEdit = vi.fn()
    render(<ExpenseForm
        onSubmit={vi.fn()}
        categories={CATEGORIES}
        editing={makeExpense()}
        onCancelEdit={onCancelEdit}
      />)

    await userEvent.click(screen.getByRole('button', { name: 'Cancelar' }))
    expect(onCancelEdit).toHaveBeenCalledOnce()
  })

  it('resets the fields when remounted without an expense', () => {
    const { rerender } = render(
      <ExpenseForm
        key="edit"
        onSubmit={vi.fn()}
        categories={CATEGORIES}
        editing={makeExpense({ amount: 42 })}
      />,
    )
    expect(screen.getByLabelText('Importe')).toHaveValue('42')

    rerender(<ExpenseForm key="new" onSubmit={vi.fn()} categories={CATEGORIES} editing={null} />)
    expect(screen.getByLabelText('Importe')).toHaveValue('')
  })
})
