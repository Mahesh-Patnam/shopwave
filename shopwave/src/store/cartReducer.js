export function cartReducer(items, action) {
  switch (action.type) {
    case 'add': {
      const p = action.product
      const qty = action.qty || 1
      if (items.some((i) => i.id === p.id)) {
        return items.map((i) => (i.id === p.id ? { ...i, qty: i.qty + qty } : i))
      }
      return [...items, { id: p.id, name: p.name, keyword: p.keyword, category: p.category, price: p.price, qty }]
    }
    case 'remove_one':
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty - 1 } : i)).filter((i) => i.qty > 0)
    case 'rollback':
      return items.map((i) => (i.id === action.id ? { ...i, qty: i.qty - action.qty } : i)).filter((i) => i.qty > 0)
    case 'remove':
      return items.filter((i) => i.id !== action.id)
    case 'clear':
      return []
    default:
      return items
  }
}
