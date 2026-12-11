import { lazy, Suspense, useEffect, useRef, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useQuery, useQueryClient } from '@tanstack/react-query'
import { productQuery } from '../api/queries'
import { triggerSale } from '../api/mockApi'
import { useCartActions } from '../store/CartContext'
import { useWishlist } from '../store/WishlistContext'
import { rememberCategory, rememberViewed } from '../utils/recent'
import { deliveryDate } from '../utils/shipping'
import { useTitle } from '../hooks/useTitle'
import ProductImage from '../components/ProductImage'
import PriceBlock from '../components/PriceBlock'
import StockBadge from '../components/StockBadge'
import Stars from '../components/Stars'
import Tabs from '../components/Tabs'
import QtyStepper from '../components/QtyStepper'
import { HeartIcon, TruckIcon } from '../components/icons'

const Recommendations = lazy(() => import('../components/Recommendations'))

export default function ProductPage() {
  const id = Number(useParams().id)
  const queryClient = useQueryClient()
  const navigate = useNavigate()
  const { addItem } = useCartActions()
  const { ids: wishIds, toggle } = useWishlist()
  const { data: product, isPending, isError, error } = useQuery(productQuery(queryClient, id))

  const [qty, setQty] = useState(1)
  const [imgIndex, setImgIndex] = useState(0)
  const [pin, setPin] = useState('')
  const [eta, setEta] = useState('')
  const [change, setChange] = useState('')
  const lastPrice = useRef(product?.price)
  const price = product?.price

  useTitle(product?.name)

  useEffect(() => {
    setQty(1)
    setImgIndex(0)
    setEta('')
    window.scrollTo(0, 0)
  }, [id])

  useEffect(() => {
    const old = lastPrice.current
    lastPrice.current = price
    if (old != null && price != null && price !== old) {
      setChange(price < old ? 'Price just dropped' : 'Price just went up')
      const t = setTimeout(() => setChange(''), 6000)
      return () => clearTimeout(t)
    }
  }, [price])

  useEffect(() => {
    if (!product?.category) return
    rememberCategory(product.category)
    rememberViewed(product.id)
  }, [product?.id, product?.category])

  if (isPending) return <div className="container"><div className="skeleton-detail" role="status" aria-label="Loading product" /></div>
  if (isError) {
    return (
      <div className="container empty" role="alert">
        <p>{error.message}</p>
        <Link to="/" className="btn">Back to the shop</Link>
      </div>
    )
  }

  const wished = wishIds.includes(product.id)
  const maxQty = Math.max(1, Math.min(product.stock, 10))
  const safeQty = Math.min(qty, maxQty)
  const soldOut = product.stock === 0

  const checkPin = (e) => {
    e.preventDefault()
    if (!/^\d{6}$/.test(pin)) return setEta('Enter a valid 6-digit PIN code.')
    setEta(`Delivery to ${pin} by ${deliveryDate(2 + (Number(pin[5]) % 4))}.`)
  }

  const buyNow = async () => {
    const ok = await addItem(product, safeQty)
    if (ok) navigate('/checkout')
  }

  const tabs = [
    {
      id: 'details',
      label: 'Details',
      content: (
        <div>
          <p>{product.description}</p>
          <ul>
            <li>Free delivery on orders above ₹1,999</li>
            <li>7-day replacement if something is wrong</li>
            <li>Sold and shipped by Shopwave</li>
          </ul>
        </div>
      ),
    },
    {
      id: 'specs',
      label: 'Specifications',
      content: (
        <table className="specs">
          <tbody>
            {product.specs.map(([k, v]) => (
              <tr key={k}>
                <th scope="row">{k}</th>
                <td>{v}</td>
              </tr>
            ))}
          </tbody>
        </table>
      ),
    },
    {
      id: 'reviews',
      label: `Reviews (${product.reviews})`,
      content: (
        <ul className="reviews">
          {product.reviewList.map((r) => (
            <li key={r.id}>
              <Stars rating={r.stars} />
              <strong> {r.title}</strong>
              <p>{r.body}</p>
              <p className="muted">{r.name}, verified buyer</p>
            </li>
          ))}
        </ul>
      ),
    },
  ]

  return (
    <div className="container">
      <nav aria-label="Breadcrumb" className="crumbs">
        <Link to="/">Home</Link> / <Link to={`/?cat=${product.category}`}>{product.category}</Link>
      </nav>

      <div className="detail">
        <div className="gallery">
          <ProductImage key={imgIndex} product={product} index={imgIndex} width={640} height={480} eager className="main" />
          <div className="thumbs" role="group" aria-label="Product photos">
            {[0, 1, 2, 3].map((n) => (
              <button key={n} aria-pressed={imgIndex === n} aria-label={`Show photo ${n + 1}`} onClick={() => setImgIndex(n)}>
                <ProductImage product={product} index={n} width={120} height={90} decorative />
              </button>
            ))}
          </div>
        </div>

        <div className="info">
          <h1>{product.name}</h1>
          <Stars rating={product.rating} count={product.reviews} />

          <div className="live-box" aria-live="polite">
            <PriceBlock price={product.price} mrp={product.mrp} large />
            <StockBadge stock={product.stock} />
          </div>
          {change && <p className="flash">{change}</p>}

          {!soldOut && (
            <div className="buy-row">
              <QtyStepper value={safeQty} onChange={setQty} max={maxQty} />
              <button className="btn" onClick={() => addItem(product, safeQty, { open: true })}>
                Add to cart
              </button>
              <button className="btn ghost" onClick={buyNow}>
                Buy now
              </button>
            </div>
          )}
          {soldOut && <p className="error">This item is sold out right now. Save it and we will keep it here for you.</p>}

          <button className="wish-btn" aria-pressed={wished} onClick={() => toggle(product.id)}>
            <HeartIcon filled={wished} /> {wished ? 'Saved to wishlist' : 'Save to wishlist'}
          </button>

          <form className="pin" onSubmit={checkPin}>
            <label htmlFor="pin">
              <TruckIcon /> Check delivery date
            </label>
            <div>
              <input id="pin" inputMode="numeric" maxLength={6} placeholder="Enter PIN code" value={pin} onChange={(e) => setPin(e.target.value.replace(/\D/g, ''))} />
              <button className="btn ghost" type="submit">Check</button>
            </div>
            <p role="status" className="muted">{eta}</p>
          </form>

          <p className="demo">
            Demo only:{' '}
            <button className="link" onClick={() => triggerSale(product.id)}>
              simulate a backend price change
            </button>
          </p>
        </div>
      </div>

      <Tabs label="Product information" tabs={tabs} />

      <Suspense fallback={<p className="muted">Loading suggestions...</p>}>
        <Recommendations productId={product.id} category={product.category} />
      </Suspense>
    </div>
  )
}
