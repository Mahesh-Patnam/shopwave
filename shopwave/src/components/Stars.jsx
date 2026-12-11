export default function Stars({ rating, count }) {
  return (
    <span className="rating">
      <span className="stars" role="img" aria-label={`Rated ${rating} out of 5`}>
        <span className="stars-fill" style={{ width: `${(rating / 5) * 100}%` }}>
          ★★★★★
        </span>
        ★★★★★
      </span>
      {count != null && <span className="muted"> ({new Intl.NumberFormat('en-IN').format(count)})</span>}
    </span>
  )
}
