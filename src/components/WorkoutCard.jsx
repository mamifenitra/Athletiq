import { useNavigate } from 'react-router-dom'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { getRpeClass, getWorkoutCategories } from '../utils/workoutHelpers'
import { parseWorkoutDate } from '../utils/dateHelpers'
import StarRating from './StarRating'

export default function WorkoutCard({
  workout,
  onDelete,
  deleting = false,
  showNotes = false,
  showSets = false,
  ratingSize = 'md',
}) {
  const navigate = useNavigate()
  const date = parseWorkoutDate(workout.date)
  const categories = getWorkoutCategories(workout.workout_sets)
  const totalSets = (workout.workout_sets || []).length
  const rpe = workout.perceived_effort

  const meta = []
  if (workout.duration_minutes) meta.push(`${workout.duration_minutes} min`)
  if (showSets && totalSets > 0) meta.push(`${totalSets} série${totalSets > 1 ? 's' : ''}`)
  if (categories.length > 0) meta.push(categories.join(', '))

  return (
    <div className="workout-card-row">
      <div
        className="workout-card"
        role="button"
        tabIndex={0}
        onClick={() => navigate(`/workouts/${workout.id}`)}
        onKeyDown={event => {
          if (event.key === 'Enter' || event.key === ' ') {
            event.preventDefault()
            navigate(`/workouts/${workout.id}`)
          }
        }}
      >
        <div className="workout-date-box">
          <div className="workout-date-day">{date ? format(date, 'd') : ''}</div>
          <div className="workout-date-month">{date ? format(date, 'MMM', { locale: fr }) : ''}</div>
        </div>
        <div className="workout-info">
          <div className="workout-title">{workout.title}</div>
          <div className="workout-meta">{meta.join(' · ')}</div>
          {showNotes && workout.notes && (
            <div className="workout-notes-preview">{workout.notes}</div>
          )}
        </div>
        {rpe && (
          <div className={`rpe-badge rpe-badge--sm ${getRpeClass(rpe)}`}>{rpe}</div>
        )}
        <StarRating rating={workout.rating} size={ratingSize} />
      </div>
      {onDelete && (
        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm workout-card-delete"
          onClick={() => onDelete(workout)}
          disabled={deleting}
          aria-label={`Supprimer la séance ${workout.title}`}
        >
          🗑
        </button>
      )}
    </div>
  )
}
