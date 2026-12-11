import { memo } from 'react'
import { Link } from 'react-router-dom'
import ProductImage from './ProductImage'
import PriceBlock from './PriceBlock'
import Stars from './Stars'
import StockBadge from './StockBadge'
import { HeartIcon } from './icons'
import { discountPercent } from '../utils/format'

function ProductCard({ product, wished = false, onAdd, onToggleWish, onQuickView }) {
  const soldOut = product.stock === 0
  const off = discountPercent(product.price, product.mrp)

  return (
    <article className="card">
      <div className="card-media">
        <Link to={`/product/${product.id}`} tabIndex={-1} aria-hidden="true">
          <ProductImage product={product} width={400} height={300} decorative />
        </Link>
        {off >= 25 && <span className="tag">{off}% off</span>}
        <button
          className="icon-btn heart"
          aria-pressed={wished}
          aria-label={wished ? `Remove ${product.name} from wishlist` : `Save ${product.name} to wishlist`}
          onClick={() => onToggleWish(product.id)}
        >
          <HeartIcon filled={wished} />
        </button>
        <button className="quick" onClick={() => onQuickView(product.id)} aria-label={`Quick view ${product.name}`}>
          Quick view
        </button>
      </div>
      <div className="card-body">
        <h3>
          <Link to={`/product/${product.id}`}>{product.name}</Link>
        </h3>
        <Stars rating={product.rating} count={product.reviews} />
        <PriceBlock price={product.price} mrp={product.mrp} />
        <StockBadge stock={product.stock} />
        <button className="btn" disabled={soldOut} onClick={() => onAdd(product)} aria-label={`Add ${product.name} to cart`}>
          {soldOut ? 'Sold out' : 'Add to cart'}
        </button>
      </div>
    </article>
  )
}

export default memo(ProductCard)
