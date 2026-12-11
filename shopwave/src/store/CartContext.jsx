import { createContext, useCallback, useContext, useEffect, useMemo, useReducer, useRef, useState } from 'react'
import { cartReducer } from './cartReducer'
import { validateAdd } from '../api/mockApi'

const StateContext = createContext(null)
const ActionsContext = createContext(null)
const KEY = 'shopwave:cart'

function loadCart() {
  try {
    return JSON.parse(localStorage.getItem(KEY)) || []
  } catch {
    return []
  }
}

export function CartProvider({ children }) {
  const [items, dispatch] = useReducer(cartReducer, [], loadCart)
  const [notice, setNotice] = useState('')
  const [cartOpen, setCartOpen] = useState(false)
  const itemsRef = useRef(items)
  itemsRef.current = items

  useEffect(() => {
    try {
      localStorage.setItem(KEY, JSON.stringify(items))
    } catch {
      // ignore
    }
  }, [items])

  useEffect(() => {
    if (!notice) return
    const t = setTimeout(() => setNotice(''), 3500)
    return () => clearTimeout(t)
  }, [notice])

  // optimistic: the cart updates right away, we roll back if the server says no
  const addItem = useCallback(async (product, qty = 1, { open = false } = {}) => {
    const total = (itemsRef.current.find((i) => i.id === product.id)?.qty || 0) + qty
    dispatch({ type: 'add', product, qty })
    if (open) setCartOpen(true)
    try {
      await validateAdd(product.id, total)
      setNotice(`Added to cart: ${product.name}`)
      return true
    } catch (err) {
      dispatch({ type: 'rollback', id: product.id, qty })
      setNotice(err.message)
      return false
    }
  }, [])

  const openCart = useCallback(() => setCartOpen(true), [])
  const closeCart = useCallback(() => setCartOpen(false), [])

  const actions = useMemo(() => ({ addItem, dispatch, openCart, closeCart }), [addItem, openCart, closeCart])
  const state = useMemo(() => ({ items, notice, cartOpen }), [items, notice, cartOpen])

  return (
    <ActionsContext.Provider value={actions}>
      <StateContext.Provider value={state}>
        {children}
        <div className="toast" role="status" aria-live="polite">
          {notice}
        </div>
      </StateContext.Provider>
    </ActionsContext.Provider>
  )
}

export const useCartState = () => useContext(StateContext)
export const useCartActions = () => useContext(ActionsContext)
