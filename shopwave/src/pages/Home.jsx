import { useCallback, useDeferredValue, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { keepPreviousData, useQuery } from '@tanstack/react-query'
import { productListQuery } from '../api/queries'
import { MAX_PRICE } from '../api/mockApi'
import { useCartActions } from '../store/CartContext'
import { useWishlist } from '../store/WishlistContext'
import { useTitle } from '../hooks/useTitle'
import Hero from '../components/Hero'
import CategoryTiles from '../components/CategoryTiles'
import FilterBar from '../components/FilterBar'
import ProductCard from '../components/ProductCard'
import QuickView from '../components/QuickView'
import VirtualGrid from '../components/VirtualGrid'
import { TruckIcon } from '../components/icons'

export default function Home() {
  const [params, setParams] = useSearchParams()
  const category = params.get('cat') || 'all'
  const q = params.get('q') || ''
  const sort = params.get('sort') || 'featured'
  const inStock = params.get('stock') === '1'
  const wishOnly = params.get('wish') === '1'

  const [maxPrice, setMaxPrice] = useState(MAX_PRICE)
  const deferredMax = useDeferredValue(maxPrice)
  const [quickId, setQuickId] = useState(null)

  const { addItem } = useCartActions()
  const { ids: wishIds, toggle } = useWishlist()

  const update = (patch) =>
    setParams(
      (prev) => {
        const next = new URLSearchParams(prev)
        Object.entries(patch).forEach(([key, value]) => {
          if (value == null || value === '' || value === false) next.delete(key)
          else next.set(key, value === true ? '1' : value)
        })
        return next
      },
      { replace: true }
    )

  const { data, isPending, isError, refetch } = useQuery({
    ...productListQuery({
      category,
      search: q,
      sort,
      maxPrice: deferredMax >= MAX_PRICE ? undefined : deferredMax,
      inStock,
    }),
    placeholderData: keepPreviousData,
  })

  const wishSet = new Set(wishIds)
  const shown = data && wishOnly ? data.filter((p) => wishSet.has(p.id)) : data
  const filtersActive = category !== 'all' || q || wishOnly
  const canClear = filtersActive || inStock || sort !== 'featured' || maxPrice < MAX_PRICE
  const quickProduct = data?.find((p) => p.id === quickId)

  useTitle(wishOnly ? 'Your wishlist' : q ? `Results for ${q}` : '')

  const handleAdd = useCallback((product) => addItem(product, 1), [addItem])
  const handleQuick = useCallback((id) => setQuickId(id), [])
  const renderCard = (p) => (
    <ProductCard product={p} wished={wishSet.has(p.id)} onAdd={handleAdd} onToggleWish={toggle} onQuickView={handleQuick} />
  )

  const scrollToDeals = () => document.getElementById('deals')?.scrollIntoView({ behavior: 'smooth' })
  const clearAll = () => {
    setParams({}, { replace: true })
    setMaxPrice(MAX_PRICE)
  }

  return (
    <div className="container">
      {!filtersActive && (
        <>
          <Hero onShop={scrollToDeals} />
          <ul className="perks">
            <li><TruckIcon /> Free delivery above ₹1,999</li>
            <li>7-day easy returns</li>
            <li>Secure checkout</li>
            <li>Live prices, no surprises</li>
          </ul>
          <CategoryTiles onPick={(c) => update({ cat: c })} />
        </>
      )}

      <section id="deals" aria-labelledby="deals-title">
        <h2 id="deals-title" className="section-title">
          {wishOnly ? 'Your wishlist' : q ? `Results for "${q}"` : category !== 'all' ? category : "Today's deals"}
        </h2>

        <FilterBar
          category={category}
          onCategory={(c) => update({ cat: c === 'all' ? '' : c, wish: '' })}
          sort={sort}
          onSort={(s) => update({ sort: s === 'featured' ? '' : s })}
          inStock={inStock}
          onInStock={(v) => update({ stock: v })}
          maxPrice={maxPrice}
          onMaxPrice={setMaxPrice}
          canClear={canClear}
          onClear={clearAll}
        />

        {isPending && (
          <div className="skeleton-grid" role="status" aria-label="Loading products">
            {Array.from({ length: 8 }, (_, i) => (
              <div className="skeleton-card" key={i} />
            ))}
          </div>
        )}

        {isError && (
          <p role="alert" className="error">
            We could not load products. <button className="link" onClick={() => refetch()}>Try again</button>
          </p>
        )}

        {shown && (
          <>
            <p className="muted" aria-live="polite">
              {shown.length} {shown.length === 1 ? 'product' : 'products'}
            </p>
            {shown.length === 0 ? (
              <div className="empty">
                <p>{wishOnly ? 'You have not saved anything yet. Tap the heart on a product to keep it here.' : 'Nothing matches those filters. Try a different word or loosen the filters.'}</p>
                <button className="btn" onClick={clearAll}>Show all products</button>
              </div>
            ) : (
              <VirtualGrid items={shown} rowHeight={410} minColWidth={230} getKey={(p) => p.id} renderItem={renderCard} label="Products" />
            )}
          </>
        )}
      </section>

      {quickProduct && <QuickView product={quickProduct} onClose={() => setQuickId(null)} onAdd={handleAdd} />}
    </div>
  )
}
