import { render, screen } from '@testing-library/react'
import PriceBlock from '../components/PriceBlock'

it('shows the original price and discount when there is one', () => {
  render(<PriceBlock price={800} mrp={1000} />)
  expect(screen.getByText('20% off')).toBeInTheDocument()
  expect(screen.getByText(/1,000/)).toBeInTheDocument()
})

it('hides the discount when the price equals the original price', () => {
  render(<PriceBlock price={1000} mrp={1000} />)
  expect(screen.queryByText(/% off/)).not.toBeInTheDocument()
})
