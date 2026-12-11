import * as api from './mockApi'

export const productListQuery = (filters) => ({
  queryKey: ['products', filters],
  queryFn: () => api.fetchProducts(filters),
  staleTime: 30_000,
})

export const productQuery = (queryClient, id) => {
  const queryKey = ['product', id]
  return {
    queryKey,
    staleTime: 10_000,
    refetchInterval: 15_000,
    refetchIntervalInBackground: false,
    queryFn: async () => {
      const cached = queryClient.getQueryData(queryKey)
      const res = await api.fetchProduct(id, cached?.version)
      if (res.notModified) return cached
      // a push update may have landed while this request was in flight
      const latest = queryClient.getQueryData(queryKey)
      return latest && latest.version > res.version ? latest : res
    },
  }
}
