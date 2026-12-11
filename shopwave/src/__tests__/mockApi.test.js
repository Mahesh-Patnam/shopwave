import { fetchProducts } from '../api/mockApi'

describe('product list filters', () => {
  it('sorts by price ascending', async () => {
    const list = await fetchProducts({ sort: 'price-asc' })
    for (let i = 1; i < list.length; i++) {
      expect(list[i].price).toBeGreaterThanOrEqual(list[i - 1].price)
    }
  })

  it('respects category, max price and stock filters', async () => {
    const list = await fetchProducts({ category: 'Audio', maxPrice: 3000, inStock: true })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((p) => p.category === 'Audio' && p.price <= 3000 && p.stock > 0)).toBe(true)
  })

  it('finds products by keyword', async () => {
    const list = await fetchProducts({ search: 'sneakers' })
    expect(list.length).toBeGreaterThan(0)
    expect(list.every((p) => p.keyword === 'sneakers')).toBe(true)
  })
})
