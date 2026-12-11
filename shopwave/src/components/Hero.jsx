import Countdown from './Countdown'
import ProductImage from './ProductImage'

const heroItems = [
  { id: 9001, keyword: 'headphones', category: 'Audio', name: 'Headphones' },
  { id: 9002, keyword: 'sneakers', category: 'Fashion', name: 'Sneakers' },
  { id: 9003, keyword: 'laptop', category: 'Laptops', name: 'Laptop' },
]

export default function Hero({ onShop }) {
  return (
    <section className="hero" aria-labelledby="hero-title">
      <div className="hero-text">
        <p className="live">
          <span className="dot" aria-hidden="true" /> Live prices and stock
        </p>
        <h1 id="hero-title">The big winter sale is on</h1>
        <p>Up to 40% off phones, laptops, audio and more. Prices update live, so what you see is what you pay.</p>
        <p className="muted-light">Sale ends in</p>
        <Countdown />
        <button className="btn light" onClick={onShop}>
          Shop the deals
        </button>
      </div>
      <div className="hero-pics" aria-hidden="true">
        {heroItems.map((p) => (
          <ProductImage key={p.id} product={p} width={300} height={380} decorative eager />
        ))}
      </div>
    </section>
  )
}
