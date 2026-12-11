import { useEffect } from 'react'
import { useQueryClient } from '@tanstack/react-query'
import { subscribe } from './mockApi'

const patchList = (list, u) =>
  Array.isArray(list)
    ? list.map((p) =>
        p.id === u.id && p.version < u.version
          ? { ...p, price: u.price, stock: u.stock, version: u.version }
          : p
      )
    : list

export default function RealtimeSync() {
  const queryClient = useQueryClient()

  useEffect(() => {
    return subscribe((u) => {
      queryClient.setQueryData(['product', u.id], (old) =>
        old && old.version < u.version ? { ...old, ...u } : old
      )
      queryClient.setQueriesData({ queryKey: ['products'] }, (old) => patchList(old, u))
      queryClient.setQueriesData({ queryKey: ['cart-products'] }, (old) => patchList(old, u))
    })
  }, [queryClient])

  return null
}
