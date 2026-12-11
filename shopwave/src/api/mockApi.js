export const categories = ['Phones', 'Laptops', 'Audio', 'Fashion', 'Home', 'Books']
export const MAX_PRICE = 130000

const BRANDS = ['Nova', 'Zenith', 'Aero', 'Pixel', 'Orbit', 'Kite', 'Bolt', 'Juno', 'Arlo', 'Mira']
const SERIES = ['Pro', 'Lite', 'Max', 'Air', 'Edge', 'Plus']

const CATALOG = {
  Phones: [{ noun: '5G Smartphone', kw: 'smartphone' }],
  Laptops: [
    { noun: 'Laptop 15.6"', kw: 'laptop' },
    { noun: 'Ultrabook 14"', kw: 'laptop' },
  ],
  Audio: [
    { noun: 'Wireless Headphones', kw: 'headphones' },
    { noun: 'True Wireless Earbuds', kw: 'earphones' },
    { noun: 'Bluetooth Speaker', kw: 'speaker' },
  ],
  Fashion: [
    { noun: 'Running Shoes', kw: 'sneakers' },
    { noun: 'Denim Jacket', kw: 'jacket' },
    { noun: 'Travel Backpack', kw: 'backpack' },
    { noun: 'Analog Watch', kw: 'wristwatch' },
  ],
  Home: [
    { noun: 'Desk Lamp', kw: 'lamp' },
    { noun: 'Ergonomic Chair', kw: 'chair' },
    { noun: 'Coffee Maker', kw: 'coffee' },
  ],
  Books: [
    { noun: 'Paperback Novel', kw: 'book' },
    { noun: 'Cookbook', kw: 'cookbook' },
  ],
}

const PRICE_RANGE = {
  Phones: [8999, 79999],
  Laptops: [29999, 129999],
  Audio: [799, 14999],
  Fashion: [699, 6999],
  Home: [899, 12999],
  Books: [199, 899],
}

const BLURB = {
  Phones: 'A fast, smooth everyday phone with a bright display and a battery that lasts the whole day.',
  Laptops: 'Light enough to carry around and quick enough for work, study and a bit of gaming.',
  Audio: 'Clear sound, comfortable fit and a battery that keeps up with your commute.',
  Fashion: 'Made to be worn a lot. Comfortable, hard wearing and easy to style.',
  Home: 'Simple, sturdy and designed to fit into a small space without looking out of place.',
  Books: 'A reader favourite. Easy to pick up, hard to put down.',
}

const SPECS = {
  Phones: [['Display', '6.6" AMOLED, 120 Hz'], ['Storage', '128 GB'], ['Battery', '5000 mAh'], ['Camera', '50 MP main + ultrawide']],
  Laptops: [['Display', '15.6" Full HD IPS'], ['Memory', '16 GB RAM'], ['Storage', '512 GB SSD'], ['Weight', '1.6 kg']],
  Audio: [['Battery', 'Up to 30 hours'], ['Connectivity', 'Bluetooth 5.3'], ['Charging', 'USB-C fast charge'], ['Warranty', '1 year']],
  Fashion: [['Material', 'Breathable woven fabric'], ['Fit', 'Regular'], ['Care', 'Machine wash cold'], ['Returns', '15 days']],
  Home: [['Material', 'Metal and recycled plastic'], ['Power', '220-240 V'], ['Assembly', 'Under 10 minutes'], ['Warranty', '2 years']],
  Books: [['Format', 'Paperback'], ['Language', 'English'], ['Pages', '320'], ['Publisher', 'Lantern Press']],
}

const REVIEWERS = ['Aarav', 'Diya', 'Rohan', 'Sneha', 'Karthik', 'Meera', 'Ishaan', 'Anaya']
const REVIEW_TEXT = [
  ['Worth the money', 'Got it during the sale and it has been great so far. Delivery was a day early.'],
  ['Does what it says', 'Good build quality. Setup was easy and nothing felt cheap.'],
  ['Happy with it', 'Looks better in person than in the photos. Would buy again.'],
  ['Good, not perfect', 'Great overall, packaging could be better. The product itself is solid.'],
]

const rnd = (seed) => {
  const x = Math.sin(seed * 12.9898) * 43758.5453
  return x - Math.floor(x)
}
const pick = (arr, seed) => arr[Math.floor(rnd(seed) * arr.length)]
const end9 = (n) => Math.round(n / 10) * 10 - 1

let products = Array.from({ length: 1200 }, (_, i) => {
  const id = i + 1
  const category = categories[i % categories.length]
  const item = pick(CATALOG[category], id + 1)
  const [min, max] = PRICE_RANGE[category]
  const price = end9(min + rnd(id + 4) * (max - min))
  const mrp = Math.max(end9(price * (1.08 + rnd(id + 5) * 0.45)), price + 10)
  return {
    id,
    name: `${pick(BRANDS, id + 2)} ${pick(SERIES, id + 3)} ${10 + Math.floor(rnd(id + 6) * 90)} ${item.noun}`,
    category,
    keyword: item.kw,
    price,
    mrp,
    stock: id % 11 === 0 ? 0 : id % 7 === 0 ? 2 + Math.floor(rnd(id + 7) * 4) : 10 + Math.floor(rnd(id + 8) * 80),
    rating: Number((3.4 + rnd(id + 9) * 1.5).toFixed(1)),
    reviews: 20 + Math.floor(rnd(id + 10) * 4000),
    version: 1,
  }
})

const wait = (ms) => new Promise((r) => setTimeout(r, ms))
const latency = () => wait(200 + Math.random() * 200)
const off = (p) => (p.mrp - p.price) / p.mrp

const sorters = {
  'price-asc': (a, b) => a.price - b.price,
  'price-desc': (a, b) => b.price - a.price,
  rating: (a, b) => b.rating - a.rating,
  discount: (a, b) => off(b) - off(a),
}

export async function fetchProducts({ category = 'all', search = '', sort = 'featured', maxPrice, inStock } = {}) {
  await latency()
  const q = search.trim().toLowerCase()
  const list = products
    .filter((p) => category === 'all' || p.category === category)
    .filter((p) => !q || p.name.toLowerCase().includes(q) || p.category.toLowerCase().includes(q) || p.keyword.includes(q))
    .filter((p) => !maxPrice || p.price <= maxPrice)
    .filter((p) => !inStock || p.stock > 0)
    .map((p) => ({ ...p }))
  return sorters[sort] ? list.sort(sorters[sort]) : list
}

// works like an ETag check: if nothing changed we skip sending the whole body
export async function fetchProduct(id, knownVersion) {
  await latency()
  const p = products.find((item) => item.id === Number(id))
  if (!p) throw new Error('We could not find that product.')
  if (knownVersion === p.version) return { notModified: true }
  const reviewList = [0, 1, 2].map((n) => {
    const [title, body] = REVIEW_TEXT[(p.id + n) % REVIEW_TEXT.length]
    return { id: n, name: REVIEWERS[(p.id + n * 3) % REVIEWERS.length], stars: Math.min(5, Math.max(3, Math.round(p.rating) - (n === 2 ? 1 : 0))), title, body }
  })
  return { ...p, description: BLURB[p.category], specs: SPECS[p.category], reviewList }
}

export async function fetchProductsByIds(ids) {
  await latency()
  return products.filter((p) => ids.includes(p.id)).map((p) => ({ ...p }))
}

export async function fetchRecommendations(cats, excludeId) {
  await latency()
  return products
    .filter((p) => cats.includes(p.category) && p.id !== excludeId && p.stock > 0)
    .sort((a, b) => b.rating - a.rating || a.id - b.id)
    .slice(0, 6)
    .map((p) => ({ ...p }))
}

export async function validateAdd(id, qty) {
  await latency()
  const p = products.find((item) => item.id === id)
  if (!p || p.stock <= 0) throw new Error('Sorry, that item just sold out')
  if (p.stock < qty) throw new Error(`Only ${p.stock} left of ${p.name}`)
  return true
}

export async function placeOrder(items) {
  await latency()
  for (const item of items) {
    const p = products.find((x) => x.id === item.id)
    if (!p || p.stock < item.qty) {
      const err = new Error(`${item.name} does not have enough stock anymore`)
      err.code = 'OUT_OF_STOCK'
      throw err
    }
    if (p.price !== item.price) {
      const err = new Error('A price changed while you were checking out. Please review the new total.')
      err.code = 'PRICE_CHANGED'
      throw err
    }
  }
  return { orderId: 'SW' + Math.floor(100000 + Math.random() * 900000) }
}

const listeners = new Set()
let timer = null

function change(id, patch) {
  const i = products.findIndex((p) => p.id === id)
  if (i === -1) return
  const next = { ...products[i], ...patch, version: products[i].version + 1 }
  products = products.map((p, idx) => (idx === i ? next : p))
  listeners.forEach((cb) => cb({ id: next.id, price: next.price, stock: next.stock, version: next.version }))
}

function tick() {
  for (let n = 0; n < 4; n++) {
    const p = products[Math.floor(Math.random() * products.length)]
    change(p.id, {
      price: Math.min(p.mrp - 1, Math.max(99, Math.round(p.price * (0.9 + Math.random() * 0.18)))),
      stock: Math.max(0, p.stock - Math.floor(Math.random() * 5)),
    })
  }
}

// stands in for a websocket / SSE connection
export function subscribe(cb) {
  listeners.add(cb)
  if (!timer) timer = setInterval(tick, 6000)
  return () => {
    listeners.delete(cb)
    if (!listeners.size) {
      clearInterval(timer)
      timer = null
    }
  }
}

// only used by the demo button on the product page
export function triggerSale(id) {
  const p = products.find((x) => x.id === id)
  if (!p) return
  change(id, { price: Math.round(p.price * 0.8), stock: Math.max(0, p.stock - 3) })
}
