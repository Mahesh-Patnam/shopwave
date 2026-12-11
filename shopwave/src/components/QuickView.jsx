import { Link } from 'react-router-dom'
import Modal from './Modal'
import ProductImage from './ProductImage'
import PriceBlock from './PriceBlock'
import Stars from './Stars'
import StockBadge from './StockBadge'
import { CloseIcon } from './icons'

export default function QuickView({ product, onClose, onAdd }) {
  return (
    <Modal title={`Quick view: ${product.name}`} onClose={onClose}>
      <button className="icon-btn close" onClick={onClose} aria-label="Close quick view">
        <CloseIcon />
      </button>
      <div className="quickview">
        <ProductImage product={product} width={480} height={360} eager />
        <div>
          <h2>{product.name}</h2>
          <Stars rating={product.rating} count={product.reviews} />
          <div aria-live="polite">
            <PriceBlock price={product.price} mrp={product.mrp} large />
            <StockBadge stock={product.stock} />
          </div>
          <div className="actions">
            <button
              className="btn"
              disabled={product.stock === 0}
              onClick={() => {
                onAdd(product)
                onClose()
              }}
            >
              Add to cart
            </button>
            <Link to={`/product/${product.id}`} className="btn ghost" onClick={onClose}>
              Full details
            </Link>
          </div>
        </div>
      </div>
    </Modal>
  )
}
