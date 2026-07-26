import { render, screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import { makeExpense } from '../test/factories'
import SettingsPanel from './SettingsPanel'

function renderPanel(overrides: Partial<React.ComponentProps<typeof SettingsPanel>> = {}) {
  const props = {
    currency: 'EUR',
    onCurrencyChange: vi.fn(),
    categories: ['Comida', 'Ahorro'],
    onCategoriesChange: vi.fn(),
    expenses: [],
    ...overrides,
  }
  render(<SettingsPanel {...props} />)
  return props
}

describe('SettingsPanel', () => {
  it('shows the selected currency and emits the new one', async () => {
    const { onCurrencyChange } = renderPanel({ currency: 'USD' })
    expect(screen.getByLabelText('Moneda')).toHaveValue('USD')

    await userEvent.selectOptions(screen.getByLabelText('Moneda'), 'MXN')
    expect(onCurrencyChange).toHaveBeenCalledWith('MXN')
  })

  it('lists the categories', () => {
    renderPanel()
    const items = within(screen.getByRole('list', { name: 'Categorías' })).getAllByRole('listitem')
    expect(items.map((item) => item.textContent)).toEqual(['Comida×', 'Ahorro×'])
  })

  it('adds a new category', async () => {
    const { onCategoriesChange } = renderPanel()

    await userEvent.type(screen.getByLabelText('Nueva categoría'), 'Mascotas')
    await userEvent.click(screen.getByRole('button', { name: 'Añadir' }))

    expect(onCategoriesChange).toHaveBeenCalledWith(['Comida', 'Ahorro', 'Mascotas'])
  })

  it('clears the input after adding', async () => {
    renderPanel()
    const input = screen.getByLabelText('Nueva categoría')

    await userEvent.type(input, 'Mascotas')
    await userEvent.click(screen.getByRole('button', { name: 'Añadir' }))
    expect(input).toHaveValue('')
  })

  it('rejects an empty or duplicated name', async () => {
    const { onCategoriesChange } = renderPanel()

    await userEvent.click(screen.getByRole('button', { name: 'Añadir' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Escribe un nombre')

    await userEvent.type(screen.getByLabelText('Nueva categoría'), 'comida')
    await userEvent.click(screen.getByRole('button', { name: 'Añadir' }))
    expect(screen.getByRole('alert')).toHaveTextContent('Ya existe esa categoría')
    expect(onCategoriesChange).not.toHaveBeenCalled()
  })

  it('deletes an unused category', async () => {
    const { onCategoriesChange } = renderPanel()

    await userEvent.click(screen.getByRole('button', { name: 'Borrar categoría Ahorro' }))
    expect(onCategoriesChange).toHaveBeenCalledWith(['Comida'])
  })

  it('refuses to delete a category with expenses and explains why', async () => {
    const { onCategoriesChange } = renderPanel({
      expenses: [makeExpense({ category: 'Ahorro' })],
    })

    await userEvent.click(screen.getByRole('button', { name: 'Borrar categoría Ahorro' }))

    expect(onCategoriesChange).not.toHaveBeenCalled()
    expect(screen.getByRole('alert')).toHaveTextContent('1 gasto usa esta categoría')
  })
})
