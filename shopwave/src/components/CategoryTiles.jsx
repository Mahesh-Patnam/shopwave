import ProductImage from './ProductImage'

const tiles = [
  { name: 'Phones', keyword: 'smartphone', id: 9101 },
  { name: 'Laptops', keyword: 'laptop', id: 9102 },
  { name: 'Audio', keyword: 'headphones', id: 9103 },
  { name: 'Fashion', keyword: 'fashion', id: 9104 },
  { name: 'Home', keyword: 'interior', id: 9105 },
  { name: 'Books', keyword: 'books', id: 9106 },
]

export default function CategoryTiles({ onPick }) {
  return (
    <section aria-labelledby="cat-title">
      <h2 id="cat-title">Shop by category</h2>
      <ul className="tiles">
        {tiles.map((t) => (
          <li key={t.name}>
            <button className="tile" onClick={() => onPick(t.name)}>
              <ProductImage product={{ ...t, category: t.name }} width={320} height={200} decorative />
              <span>{t.name}</span>
            </button>
          </li>
        ))}
      </ul>
    </section>
  )
}
