export const FREE_SHIPPING_AT = 1999

export const shippingFee = (subtotal) => (subtotal === 0 || subtotal >= FREE_SHIPPING_AT ? 0 : 99)

export function deliveryDate(days) {
  const d = new Date()
  d.setDate(d.getDate() + days)
  return d.toLocaleDateString('en-IN', { weekday: 'short', day: 'numeric', month: 'short' })
}
