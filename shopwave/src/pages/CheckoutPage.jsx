import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { placeOrder } from '../api/mockApi'
import { useCartActions } from '../store/CartContext'
import { useCartLines } from '../hooks/useCartLines'
import { useTitle } from '../hooks/useTitle'
import { formatPrice } from '../utils/format'
import { deliveryDate, shippingFee } from '../utils/shipping'
import ProductImage from '../components/ProductImage'

const payments = [
  ['upi', 'UPI', 'Pay with any UPI app'],
  ['card', 'Credit or debit card', 'Visa, Mastercard, RuPay'],
  ['cod', 'Cash on delivery', 'Pay when it arrives'],
]

export default function CheckoutPage() {
  useTitle('Checkout')
  const { dispatch } = useCartActions()
  const { lines, subtotal, isPending, refetch, hasChanges } = useCartLines({ fresh: true })
  const [payment, setPayment] = useState('upi')
  const [done, setDone] = useState(null)

  const fee = shippingFee(subtotal)
  const total = subtotal + fee

  const order = useMutation({
    mutationFn: () => placeOrder(lines),
    onSuccess: (res) => {
      setDone({ orderId: res.orderId, total })
      dispatch({ type: 'clear' })
    },
    onError: () => refetch(),
  })

  if (done) {
    return (
      <div className="container narrow success" role="status">
        <h1>Thanks, your order is placed</h1>
        <p>
          Order number <strong>{done.orderId}</strong> for {formatPrice(done.total)}.
        </p>
        <p>Expected delivery by {deliveryDate(3)}.</p>
        <Link to="/" className="btn">Keep shopping</Link>
      </div>
    )
  }

  if (lines.length === 0) {
    return (
      <div className="container empty">
        <h1>Checkout</h1>
        <p>There is nothing to check out yet.</p>
        <Link to="/" className="btn">Back to the shop</Link>
      </div>
    )
  }

  return (
    <div className="container">
      <h1>Checkout</h1>
      {hasChanges && (
        <p className="notice" role="status">
          Some prices changed since you added them. The totals here are the latest ones.
        </p>
      )}

      <div className="checkout">
        <form
          onSubmit={(e) => {
            e.preventDefault()
            order.mutate()
          }}
        >
          <fieldset>
            <legend>Delivery details</legend>
            <label>Full name<input name="name" required autoComplete="name" /></label>
            <label>Mobile number<input name="phone" required inputMode="tel" pattern="[0-9]{10}" title="10 digit mobile number" autoComplete="tel-national" /></label>
            <label>Address<textarea name="address" required rows={3} autoComplete="street-address" /></label>
            <div className="two">
              <label>City<input name="city" required autoComplete="address-level2" /></label>
              <label>PIN code<input name="pin" required inputMode="numeric" pattern="[0-9]{6}" title="6 digit PIN code" autoComplete="postal-code" /></label>
            </div>
          </fieldset>

          <fieldset>
            <legend>Payment</legend>
            {payments.map(([value, name, hint]) => (
              <label key={value} className={`radio ${payment === value ? 'selected' : ''}`}>
                <input type="radio" name="payment" value={value} checked={payment === value} onChange={() => setPayment(value)} />
                <span>
                  <strong>{name}</strong>
                  <small>{hint}</small>
                </span>
              </label>
            ))}
          </fieldset>

          {order.isError && (
            <p role="alert" className="error">
              {order.error.message}
            </p>
          )}

          <button className="btn" type="submit" disabled={order.isPending || isPending}>
            {order.isPending ? 'Placing order...' : `Place order, ${formatPrice(total)}`}
          </button>
        </form>

        <aside className="summary" aria-label="Order summary">
          <h2>Order summary</h2>
          {isPending && <p className="muted" role="status">Checking the latest prices...</p>}
          <ul>
            {lines.map((l) => (
              <li key={l.id}>
                <ProductImage product={l} width={72} height={54} decorative />
                <div>
                  <p>{l.name}</p>
                  <p className="muted">Qty {l.qty}{l.changed && <span className="flash small"> · price updated</span>}</p>
                </div>
                <strong>{formatPrice(l.price * l.qty)}</strong>
              </li>
            ))}
          </ul>
          <dl>
            <div><dt>Subtotal</dt><dd>{formatPrice(subtotal)}</dd></div>
            <div><dt>Delivery</dt><dd>{fee === 0 ? 'Free' : formatPrice(fee)}</dd></div>
            <div className="grand"><dt>Total</dt><dd>{formatPrice(total)}</dd></div>
          </dl>
        </aside>
      </div>
    </div>
  )
}
