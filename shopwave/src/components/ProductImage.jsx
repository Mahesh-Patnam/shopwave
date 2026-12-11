import { useState } from 'react'
import { CATEGORY_EMOJI, imageUrl } from '../utils/image'

export default function ProductImage({ product, index = 0, width = 480, height = 360, decorative = false, eager = false, className = '' }) {
  const [state, setState] = useState('loading')

  return (
    <div className={`img-wrap ${product.category} ${state} ${className}`}>
      {state === 'error' ? (
        <span className="img-fallback" aria-hidden="true">
          {CATEGORY_EMOJI[product.category]}
        </span>
      ) : (
        <img
          src={imageUrl(product, index, width, height)}
          alt={decorative ? '' : product.name}
          width={width}
          height={height}
          loading={eager ? 'eager' : 'lazy'}
          decoding="async"
          onLoad={() => setState('ready')}
          onError={() => setState('error')}
        />
      )}
    </div>
  )
}
