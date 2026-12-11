import { cartReducer } from '../store/cartReducer'

const phone = { id: 1, name: 'Nova Phone', keyword: 'smartphone', category: 'Phones', price: 20000 }

describe('cartReducer', () => {
  it('adds a new item with qty 1', () => {
    expect(cartReducer([], { type: 'add', product: phone })).toEqual([{ ...phone, qty: 1 }])
  })

  it('adds several at once', () => {
    expect(cartReducer([], { type: 'add', product: phone, qty: 3 })[0].qty).toBe(3)
  })

  it('increments qty when the item is already there', () => {
    const once = cartReducer([], { type: 'add', product: phone })
    expect(cartReducer(once, { type: 'add', product: phone })[0].qty).toBe(2)
  })

  it('drops the item when the last one is removed', () => {
    const once = cartReducer([], { type: 'add', product: phone })
    expect(cartReducer(once, { type: 'remove_one', id: 1 })).toEqual([])
  })

  it('rolls back an optimistic add', () => {
    const three = cartReducer([], { type: 'add', product: phone, qty: 3 })
    expect(cartReducer(three, { type: 'rollback', id: 1, qty: 2 })[0].qty).toBe(1)
  })

  it('clears everything', () => {
    const once = cartReducer([], { type: 'add', product: phone })
    expect(cartReducer(once, { type: 'clear' })).toEqual([])
  })
})
