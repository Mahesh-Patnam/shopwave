export const CATEGORY_EMOJI = {
  Phones: '📱',
  Laptops: '💻',
  Audio: '🎧',
  Fashion: '👟',
  Home: '🛋️',
  Books: '📚',
}

// photos come from loremflickr (tagged flickr photos). lock keeps the same photo per product.
// swap this one function if you want to use your own image CDN later.
export const imageUrl = (product, n = 0, w = 480, h = 360) =>
  `https://loremflickr.com/${w}/${h}/${product.keyword}?lock=${product.id * 7 + n}`
