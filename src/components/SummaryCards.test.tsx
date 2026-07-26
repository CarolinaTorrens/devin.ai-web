import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import SummaryCards from './SummaryCards'

describe('SummaryCards', () => {
  it('shows the total, the count and the daily average', () => {
    render(<SummaryCards totalAmount={70} count={3} averageAmount={10} currency="EUR" />)

    expect(screen.getByText('Total del periodo').nextSibling).toHaveTextContent('70,00')
    expect(screen.getByText('Nº de gastos').nextSibling).toHaveTextContent('3')
    expect(screen.getByText('Media por día').nextSibling).toHaveTextContent('10,00')
  })

  it('renders zeroes for an empty period', () => {
    render(<SummaryCards totalAmount={0} count={0} averageAmount={0} currency="EUR" />)
    expect(screen.getByText('Nº de gastos').nextSibling).toHaveTextContent('0')
  })
})
