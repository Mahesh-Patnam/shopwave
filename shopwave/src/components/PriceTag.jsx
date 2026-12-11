import { formatPrice } from '../utils/format'

export default function PriceTag({ price, className = '' }) {
  return <span className={`price ${className}`}>{formatPrice(price)}</span>
}
