import { categories, MAX_PRICE } from '../api/mockApi'
import { formatPrice } from '../utils/format'

export default function FilterBar({ category, onCategory, sort, onSort, inStock, onInStock, maxPrice, onMaxPrice, canClear, onClear }) {
  return (
    <div className="filters">
      <div className="chips" role="group" aria-label="Categories">
        {['all', ...categories].map((c) => (
          <button key={c} className="chip" aria-pressed={category === c} onClick={() => onCategory(c)}>
            {c === 'all' ? 'All' : c}
          </button>
        ))}
      </div>
      <div className="filter-row">
        <label>
          Sort by
          <select value={sort} onChange={(e) => onSort(e.target.value)}>
            <option value="featured">Featured</option>
            <option value="price-asc">Price: low to high</option>
            <option value="price-desc">Price: high to low</option>
            <option value="rating">Top rated</option>
            <option value="discount">Biggest discount</option>
          </select>
        </label>
        <label className="range">
          <span>
            Max price <output>{maxPrice >= MAX_PRICE ? 'Any' : formatPrice(maxPrice)}</output>
          </span>
          <input type="range" min={500} max={MAX_PRICE} step={500} value={maxPrice} onChange={(e) => onMaxPrice(Number(e.target.value))} />
        </label>
        <label className="check">
          <input type="checkbox" checked={inStock} onChange={(e) => onInStock(e.target.checked)} />
          In stock only
        </label>
        {canClear && (
          <button className="link" onClick={onClear}>
            Clear filters
          </button>
        )}
      </div>
    </div>
  )
}
