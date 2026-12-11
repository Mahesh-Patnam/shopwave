import { useQuery } from '@tanstack/react-query'
import { fetchProductsByIds, fetchRecommendations } from '../api/mockApi'
import { getRecentCategories, getViewed } from '../utils/recent'
import ProductRail from './ProductRail'

export default function Recommendations({ productId, category }) {
  const cats = [...new Set([category, ...getRecentCategories()])].slice(0, 3)
  const viewedIds = getViewed().filter((id) => id !== productId).slice(0, 6)

  const recs = useQuery({
    queryKey: ['recs', productId, cats],
    queryFn: () => fetchRecommendations(cats, productId),
    staleTime: 5 * 60_000,
  })

  const viewed = useQuery({
    queryKey: ['viewed', viewedIds],
    queryFn: () => fetchProductsByIds(viewedIds),
    enabled: viewedIds.length > 0,
    staleTime: 60_000,
  })

  return (
    <>
      <ProductRail id="recs-title" title="Picked for you" products={recs.data} />
      <ProductRail id="viewed-title" title="Recently viewed" products={viewed.data} />
    </>
  )
}
