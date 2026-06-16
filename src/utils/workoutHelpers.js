export function getRpeClass(rpe) {
  if (!rpe) return ''
  if (rpe <= 4) return 'rpe-low'
  if (rpe <= 6) return 'rpe-mid'
  if (rpe <= 8) return 'rpe-high'
  return 'rpe-max'
}

export function getWorkoutCategories(workoutSets) {
  return [...new Set(
    (workoutSets || [])
      .map(s => s.exercises?.exercise_categories?.name)
      .filter(Boolean)
  )]
}

export function StarRating({ rating, size = 'md' }) {
  if (!rating) return null
  return (
    <div className={`star-rating star-rating--${size}`}>
      {'★'.repeat(rating)}{'☆'.repeat(5 - rating)}
    </div>
  )
}
