import { render, screen } from '@testing-library/react'
import { describe, expect, it } from 'vitest'
import CategoryBreakdown from './CategoryBreakdown'

describe('CategoryBreakdown', () => {
  it('renders nothing without totals', () => {
    const { container } = render(<CategoryBreakdown totals={[]} currency="EUR" />)
    expect(container).toBeEmptyDOMElement()
  })

  it('lists each category with its amount and share', () => {
    render(
      <CategoryBreakdown
        totals={[
          { category: 'Ocio', amount: 30, share: 60 },
          { category: 'Comida', amount: 20, share: 40 },
        ]}
        currency="EUR"
      />,
    )

    const items = screen.getAllByRole('listitem')
    expect(items).toHaveLength(2)
    expect(items[0]).toHaveTextContent('Ocio')
    expect(items[0]).toHaveTextContent(/60\s%/)
    expect(items[1]).toHaveTextContent('20,00')
  })
})
