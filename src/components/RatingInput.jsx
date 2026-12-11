export default function RatingInput({ value, onChange }) {
  return (
    <fieldset className="form-group form-group--flush rating-fieldset">
      <legend className="form-label">Satisfaction</legend>
      <div className="rating-row">
        <div className="rating rating--lg">
          {[1, 2, 3, 4, 5].map(star => (
            <label
              key={star}
              className={`rating-star ${star <= value ? 'filled' : ''}`}
              title={`${star} étoile${star > 1 ? 's' : ''}`}
            >
              <input
                type="radio"
                name="rating"
                value={star}
                checked={value === star}
                onChange={() => onChange(star)}
                className="sr-only"
              />
              <span aria-hidden="true">★</span>
              <span className="sr-only">{star} étoile{star > 1 ? 's' : ''}</span>
            </label>
          ))}
        </div>
        {value > 0 && (
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(0)}>
            Effacer
          </button>
        )}
      </div>
    </fieldset>
  )
}
