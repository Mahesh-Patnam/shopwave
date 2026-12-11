import { lazy, Suspense } from 'react'
import { Link, Route, Routes } from 'react-router-dom'
import Header from './components/Header'
import Footer from './components/Footer'
import CartDrawer from './components/CartDrawer'
import Home from './pages/Home'
import { useCartState } from './store/CartContext'

const ProductPage = lazy(() => import('./pages/ProductPage'))
const CheckoutPage = lazy(() => import('./pages/CheckoutPage'))

const skipToMain = (e) => {
  e.preventDefault()
  document.getElementById('main')?.focus()
}

export default function App() {
  const { cartOpen } = useCartState()

  return (
    <>
      <a href="#main" className="skip" onClick={skipToMain}>
        Skip to content
      </a>
      <Header />
      <main id="main" tabIndex={-1}>
        <Suspense fallback={<div className="container"><div className="skeleton-detail" role="status" aria-label="Loading" /></div>}>
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/product/:id" element={<ProductPage />} />
            <Route path="/checkout" element={<CheckoutPage />} />
            <Route
              path="*"
              element={
                <div className="container empty">
                  <h1>Page not found</h1>
                  <Link to="/" className="btn">Back to the shop</Link>
                </div>
              }
            />
          </Routes>
        </Suspense>
      </main>
      <Footer />
      {cartOpen && <CartDrawer />}
    </>
  )
}
