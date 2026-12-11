import { Link } from 'react-router-dom'
import ProductImage from './ProductImage'
import PriceTag from './PriceTag'

export default function ProductRail({ id, title, products }) {
  if (!products?.length) return null
  return (
    <section aria-labelledby={id} className="rail-section">
      <h2 id={id}>{title}</h2>
      <ul className="rail">
        {products.map((p) => (
          <li key={p.id}>
            <Link to={`/product/${p.id}`} className="rail-card">
              <ProductImage product={p} width={240} height={180} decorative />
              <span className="rail-name">{p.name}</span>
              <PriceTag price={p.price} />
            </Link>
          </li>
        ))}
      </ul>
    </section>
  )
}
