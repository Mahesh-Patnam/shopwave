import { QueryClient } from '@tanstack/react-query'
import { productQuery } from '../api/queries'
import * as api from '../api/mockApi'

vi.mock('../api/mockApi', () => ({
  fetchProduct: vi.fn(),
  fetchProducts: vi.fn(),
}))

const makeProduct = (version, price) => ({ id: 1, name: 'Test', price, version })

describe('product query', () => {
  beforeEach(() => vi.clearAllMocks())

  it('dedupes simultaneous requests for the same product', async () => {
    api.fetchProduct.mockResolvedValue(makeProduct(1, 100))
    const qc = new QueryClient()

    await Promise.all([qc.fetchQuery(productQuery(qc, 1)), qc.fetchQuery(productQuery(qc, 1))])

    expect(api.fetchProduct).toHaveBeenCalledTimes(1)
  })

  it('keeps cached data when the server says nothing changed', async () => {
    const qc = new QueryClient()
    qc.setQueryData(['product', 1], makeProduct(3, 250))
    api.fetchProduct.mockResolvedValue({ notModified: true })

    const data = await qc.fetchQuery({ ...productQuery(qc, 1), staleTime: 0 })

    expect(api.fetchProduct).toHaveBeenCalledWith(1, 3)
    expect(data.price).toBe(250)
  })

  it('does not let an older response overwrite a newer pushed update', async () => {
    const qc = new QueryClient()
    api.fetchProduct.mockImplementation(async () => {
      qc.setQueryData(['product', 1], makeProduct(5, 80))
      return makeProduct(4, 100)
    })

    const data = await qc.fetchQuery(productQuery(qc, 1))

    expect(data.version).toBe(5)
    expect(data.price).toBe(80)
  })
})
