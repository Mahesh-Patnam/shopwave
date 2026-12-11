import { useQuery } from '@tanstack/react-query'
import { fetchProductsByIds } from '../api/mockApi'
import { useCartState } from '../store/CartContext'

// merges what is in the cart with the latest server prices
export function useCartLines({ fresh = false } = {}) {
  const { items } = useCartState()
  const ids = items.map((i) => i.id).sort((a, b) => a - b)

  const { data, isPending, refetch } = useQuery({
    queryKey: [fresh ? 'checkout-products' : 'cart-products', ids.join(',')],
    queryFn: () => fetchProductsByIds(ids),
    enabled: ids.length > 0,
    ...(fresh ? { staleTime: 0, gcTime: 0, refetchOnMount: 'always' } : { staleTime: 15_000 }),
  })

  const lines = items.map((item) => {
    const live = data?.find((p) => p.id === item.id)
    const price = live?.price ?? item.price
    return { ...item, price, changed: price !== item.price }
  })
  const subtotal = lines.reduce((sum, l) => sum + l.price * l.qty, 0)

  return {
    lines,
    subtotal,
    isPending: ids.length > 0 && isPending,
    refetch,
    hasChanges: lines.some((l) => l.changed),
  }
}
