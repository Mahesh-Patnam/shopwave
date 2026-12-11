import { Link } from 'react-router-dom'
import Modal from './Modal'
import ProductImage from './ProductImage'
import { CloseIcon } from './icons'
import { useCartActions } from '../store/CartContext'
import { useCartLines } from '../hooks/useCartLines'
import { formatPrice } from '../utils/format'
import { FREE_SHIPPING_AT } from '../utils/shipping'

export default function CartDrawer() {
  const { addItem, dispatch, closeCart } = useCartActions()
  const { lines, subtotal } = useCartLines()
  const count = lines.reduce((sum, l) => sum + l.qty, 0)
  const remaining = FREE_SHIPPING_AT - subtotal

  return (
    <Modal title="Shopping cart" onClose={closeCart} side="right">
      <div className="drawer-head">
        <h2>Your cart ({count})</h2>
        <button className="icon-btn" onClick={closeCart} aria-label="Close cart">
          <CloseIcon />
        </button>
      </div>

      {lines.length === 0 ? (
        <div className="drawer-empty">
          <p>Your cart is empty.</p>
          <button className="btn" onClick={closeCart}>
            Keep shopping
          </button>
        </div>
      ) : (
        <>
          <div className="shipping-note">
            <p>
              {remaining > 0 ? `Add ${formatPrice(remaining)} more for free delivery` : 'You get free delivery on this order'}
            </p>
            <div
              className="progress"
              role="progressbar"
              aria-label="Progress to free delivery"
              aria-valuemin={0}
              aria-valuemax={FREE_SHIPPING_AT}
              aria-valuenow={Math.min(subtotal, FREE_SHIPPING_AT)}
            >
              <span style={{ width: `${Math.min(100, (subtotal / FREE_SHIPPING_AT) * 100)}%` }} />
            </div>
          </div>

          <ul className="drawer-list">
            {lines.map((l) => (
              <li key={l.id}>
                <ProductImage product={l} width={96} height={72} decorative />
                <div>
                  <Link to={`/product/${l.id}`} onClick={closeCart}>
                    {l.name}
                  </Link>
                  <p className="price">{formatPrice(l.price)}</p>
                  {l.changed && <p className="flash small">Price changed since you added it</p>}
                  <div className="stepper small" role="group" aria-label={`Quantity for ${l.name}`}>
                    <button onClick={() => dispatch({ type: 'remove_one', id: l.id })} aria-label={`Remove one ${l.name}`}>
                      -
                    </button>
                    <output>{l.qty}</output>
                    <button onClick={() => addItem(l, 1)} aria-label={`Add one more ${l.name}`}>
                      +
                    </button>
                  </div>
                </div>
                <button className="link" onClick={() => dispatch({ type: 'remove', id: l.id })}>
                  Remove
                </button>
              </li>
            ))}
          </ul>

          <div className="drawer-foot">
            <p className="total">
              <span>Subtotal</span> <strong>{formatPrice(subtotal)}</strong>
            </p>
            <Link to="/checkout" className="btn" onClick={closeCart}>
              Go to checkout
            </Link>
          </div>
        </>
      )}
    </Modal>
  )
}
