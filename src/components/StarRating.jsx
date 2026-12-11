export default function StarRating({ rating, size = 'md' }) {
  if (!rating) return null

  return (
    <div
      className={`star-rating star-rating--${size}`}
      role="img"
      aria-label={`${rating} étoile${rating > 1 ? 's' : ''} sur 5`}
    >
      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
    </div>
  )
}
