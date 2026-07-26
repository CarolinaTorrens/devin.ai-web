import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { describe, expect, it, vi } from 'vitest'
import PeriodTabs from './PeriodTabs'

describe('PeriodTabs', () => {
  it('marks the active period as selected', () => {
    render(<PeriodTabs value="week" onChange={vi.fn()} />)
    expect(screen.getByRole('tab', { name: 'Semanal' })).toHaveAttribute('aria-selected', 'true')
    expect(screen.getByRole('tab', { name: 'Diario' })).toHaveAttribute('aria-selected', 'false')
  })

  it('emits the clicked period', async () => {
    const onChange = vi.fn()
    render(<PeriodTabs value="day" onChange={onChange} />)

    await userEvent.click(screen.getByRole('tab', { name: 'Mensual' }))
    expect(onChange).toHaveBeenCalledWith('month')
  })
})
