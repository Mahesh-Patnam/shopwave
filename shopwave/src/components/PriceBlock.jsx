import { discountPercent, formatPrice } from '../utils/format'

export default function PriceBlock({ price, mrp, large = false }) {
  const off = discountPercent(price, mrp)
  return (
    <div className={`price-block ${large ? 'large' : ''}`}>
      <span className="price">{formatPrice(price)}</span>
      {off > 0 && (
        <>
          <s className="mrp">
            <span className="sr-only">Original price </span>
            {formatPrice(mrp)}
          </s>
          <span className="off">{off}% off</span>
        </>
      )}
    </div>
  )
}
