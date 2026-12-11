import { useWorkout } from '../hooks/useWorkouts'
import { getRpeClass } from '../utils/workoutHelpers'
import { formatWorkoutDate } from '../utils/dateHelpers'

export default function WorkoutDetail({ workoutId, onNavigate }) {
  const { workout, loading, error } = useWorkout(workoutId)

  if (loading) {
    return (
      <div className="empty-state">
        <div className="loading-spinner" />
        <p style={{ marginTop: 16 }}>Chargement...</p>
      </div>
    )
  }

  if (error || !workout) {
    return (
      <div className="empty-state">
        <h3>Séance introuvable</h3>
        <button type="button" className="btn btn-secondary" onClick={() => onNavigate('workouts')}>
          ← Retour
        </button>
      </div>
    )
  }

  const byExercise = {}
  ;(workout.workout_sets || []).forEach(s => {
    const key = s.exercise_id
    if (!byExercise[key]) byExercise[key] = { exercise: s.exercises, sets: [] }
    byExercise[key].sets.push(s)
  })

  const rpe = workout.perceived_effort

  return (
    <div>
      <div className="page-header">
        <div>
          <button
            type="button"
            className="btn btn-ghost btn-sm back-link"
            onClick={() => onNavigate('workouts')}
          >
            ← Retour
          </button>
          <h1 className="page-title">{workout.title}</h1>
          <p className="page-subtitle">
            {formatWorkoutDate(workout.date)}
          </p>
        </div>
      </div>

      <div className="card card--spaced-lg">
        <div className="workout-summary">
          {workout.duration_minutes && (
            <div>
              <div className="stat-label">Durée</div>
              <div className="stat-inline">
                {workout.duration_minutes}
                <span className="stat-unit">min</span>
              </div>
            </div>
          )}
          {rpe && (
            <div>
              <div className="stat-label">RPE</div>
              <div className={`rpe-badge ${getRpeClass(rpe)}`} style={{ marginTop: 4 }}>{rpe}</div>
            </div>
          )}
          {workout.rating && (
            <div>
              <div className="stat-label">Satisfaction</div>
              <div className="star-rating star-rating--lg" style={{ marginTop: 4 }}>
                {'★'.repeat(workout.rating)}{'☆'.repeat(5 - workout.rating)}
              </div>
            </div>
          )}
          <div>
            <div className="stat-label">Séries totales</div>
            <div className="stat-inline">{workout.workout_sets?.length || 0}</div>
          </div>
        </div>
        {workout.notes && (
          <p className="workout-notes">"{workout.notes}"</p>
        )}
      </div>

      {Object.values(byExercise).length === 0 ? (
        <div className="empty-state">
          <h3>Aucun exercice enregistré</h3>
        </div>
      ) : (
        Object.values(byExercise).map(({ exercise, sets }) => (
          <div key={exercise?.id} className="card card--spaced">
            <div className="card-header">
              <div className="exercise-block-header">
                <span className="exercise-block-icon">{exercise?.exercise_categories?.icon || '🏋️'}</span>
                <div>
                  <div className="exercise-block-name">{exercise?.name}</div>
                  <div className="exercise-block-meta">
                    {exercise?.exercise_categories?.name} · {sets.length} série{sets.length > 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            </div>
            <table className="sets-table">
              <thead>
                <tr>
                  <th>#</th>
                  {sets.some(s => s.reps) && <th>Reps</th>}
                  {sets.some(s => s.weight_kg) && <th>Poids</th>}
                  {sets.some(s => s.height_cm) && <th>Hauteur</th>}
                  {sets.some(s => s.rest_seconds) && <th>Repos</th>}
                </tr>
              </thead>
              <tbody>
                {sets.map(s => (
                  <tr key={s.id}>
                    <td className="text-muted" style={{ textAlign: 'center' }}>{s.set_number}</td>
                    {sets.some(x => x.reps) && <td>{s.reps ? `${s.reps} reps` : '—'}</td>}
                    {sets.some(x => x.weight_kg) && <td>{s.weight_kg ? `${s.weight_kg} kg` : '—'}</td>}
                    {sets.some(x => x.height_cm) && (
                      <td className="text-accent">{s.height_cm ? `${s.height_cm} cm` : '—'}</td>
                    )}
                    {sets.some(x => x.rest_seconds) && (
                      <td style={{ color: 'var(--text-2)' }}>{s.rest_seconds ? `${s.rest_seconds}s` : '—'}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  )
}
