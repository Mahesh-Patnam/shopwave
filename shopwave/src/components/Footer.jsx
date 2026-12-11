import { Link } from 'react-router-dom'

export default function Footer() {
  return (
    <footer className="footer">
      <div className="container footer-grid">
        <div>
          <p className="logo">shopwave</p>
          <p className="muted-light">Good things at honest prices, delivered to your door.</p>
        </div>
        <nav aria-label="Shop categories">
          <h2>Shop</h2>
          <ul>
            {['Phones', 'Laptops', 'Audio', 'Fashion', 'Home', 'Books'].map((c) => (
              <li key={c}>
                <Link to={`/?cat=${c}`}>{c}</Link>
              </li>
            ))}
          </ul>
        </nav>
        <div>
          <h2>Help</h2>
          <ul>
            <li>Track your order</li>
            <li>Returns within 7 days</li>
            <li>Secure payments</li>
            <li>Contact support</li>
          </ul>
        </div>
      </div>
      <p className="copy">© 2026 Shopwave. Demo project, no real orders are placed.</p>
    </footer>
  )
}
