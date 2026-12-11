import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CartIcon, HeartIcon, MoonIcon, SearchIcon, SunIcon } from './icons'
import { useCartActions, useCartState } from '../store/CartContext'
import { useWishlist } from '../store/WishlistContext'
import { useTheme } from '../hooks/useTheme'

const suggestions = ['Headphones', 'Smartphone', 'Laptop', 'Sneakers', 'Backpack', 'Wristwatch', 'Coffee', 'Speaker']

export default function Header() {
  const { items } = useCartState()
  const { openCart } = useCartActions()
  const { ids } = useWishlist()
  const navigate = useNavigate()
  const [term, setTerm] = useState('')
  const [theme, setTheme] = useTheme()
  const count = items.reduce((sum, i) => sum + i.qty, 0)

  const onSearch = (e) => {
    e.preventDefault()
    const q = term.trim()
    navigate(q ? `/?q=${encodeURIComponent(q)}` : '/')
  }

  return (
    <header className="header">
      <p className="announce">Free delivery on orders above ₹1,999</p>
      <div className="container header-inner">
        <Link to="/" className="logo">
          shopwave
        </Link>

        <form className="search" role="search" onSubmit={onSearch}>
          <label htmlFor="site-search" className="sr-only">
            Search products
          </label>
          <input
            id="site-search"
            type="search"
            list="search-suggestions"
            placeholder="Search for headphones, laptops, shoes..."
            value={term}
            onChange={(e) => setTerm(e.target.value)}
          />
          <datalist id="search-suggestions">
            {suggestions.map((s) => (
              <option key={s} value={s} />
            ))}
          </datalist>
          <button type="submit" aria-label="Search">
            <SearchIcon />
          </button>
        </form>

        <nav aria-label="Account and cart" className="actions-nav">
          <button
            className="icon-btn"
            onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
            aria-label={theme === 'dark' ? 'Switch to light mode' : 'Switch to dark mode'}
          >
            {theme === 'dark' ? <SunIcon /> : <MoonIcon />}
          </button>
          <Link to="/?wish=1" className="icon-btn" aria-label={`Wishlist, ${ids.length} saved`}>
            <HeartIcon />
            {ids.length > 0 && <span className="count">{ids.length}</span>}
          </Link>
          <button className="icon-btn" onClick={openCart} aria-label={`Open cart, ${count} items`}>
            <CartIcon />
            {count > 0 && <span className="count">{count}</span>}
          </button>
        </nav>
      </div>
    </header>
  )
}
