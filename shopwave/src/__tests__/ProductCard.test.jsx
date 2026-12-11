import { render, screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { MemoryRouter } from 'react-router-dom'
import ProductCard from '../components/ProductCard'

const product = {
  id: 7,
  name: 'Aero Max 42 Wireless Headphones',
  category: 'Audio',
  keyword: 'headphones',
  price: 4999,
  mrp: 7999,
  stock: 12,
  rating: 4.2,
  reviews: 320,
}

function setup(overrides = {}) {
  const handlers = { onAdd: vi.fn(), onToggleWish: vi.fn(), onQuickView: vi.fn() }
  render(
    <MemoryRouter>
      <ProductCard product={{ ...product, ...overrides }} wished={false} {...handlers} />
    </MemoryRouter>
  )
  return handlers
}

describe('ProductCard', () => {
  it('shows name, price, discount and stock', () => {
    setup()
    expect(screen.getByText(product.name)).toBeInTheDocument()
    expect(screen.getByText(/4,999/)).toBeInTheDocument()
    expect(screen.getByText('38% off', { selector: '.off' })).toBeInTheDocument()
    expect(screen.getByText('In stock')).toBeInTheDocument()
  })

  it('adds to cart', async () => {
    const { onAdd } = setup()
    await userEvent.click(screen.getByRole('button', { name: /add aero max 42/i }))
    expect(onAdd).toHaveBeenCalledWith(expect.objectContaining({ id: 7 }))
  })

  it('toggles the wishlist and opens quick view', async () => {
    const { onToggleWish, onQuickView } = setup()
    await userEvent.click(screen.getByRole('button', { name: /save aero max 42.*wishlist/i }))
    await userEvent.click(screen.getByRole('button', { name: /quick view/i }))
    expect(onToggleWish).toHaveBeenCalledWith(7)
    expect(onQuickView).toHaveBeenCalledWith(7)
  })

  it('disables the button when sold out', () => {
    setup({ stock: 0 })
    expect(screen.getByRole('button', { name: /add aero/i })).toBeDisabled()
    expect(screen.getByText('Out of stock')).toBeInTheDocument()
  })
})
