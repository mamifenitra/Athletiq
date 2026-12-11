import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useDeleteWorkout, useWorkout } from '../hooks/useWorkoutQueries'
import { getRpeClass } from '../utils/workoutHelpers'
import { formatWorkoutDate } from '../utils/dateHelpers'
import ConfirmDialog from '../components/ConfirmDialog'
import { useToast } from '../components/ToastProvider'

export default function WorkoutDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const showToast = useToast()
  const { workout, loading, error, refetch } = useWorkout(id)
  const deleteMutation = useDeleteWorkout()
  const [confirmDelete, setConfirmDelete] = useState(false)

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
        <div className="btn-group" style={{ justifyContent: 'center' }}>
          <Link to="/workouts" className="btn btn-secondary">← Retour</Link>
          <button type="button" className="btn btn-ghost" onClick={() => refetch()}>
            Réessayer
          </button>
        </div>
      </div>
    )
  }

  const byExercise = {}
  ;(workout.workout_sets || []).forEach(set => {
    const key = set.exercise_id
    if (!byExercise[key]) byExercise[key] = { exercise: set.exercises, sets: [] }
    byExercise[key].sets.push(set)
  })

  const rpe = workout.perceived_effort

  const handleDelete = async () => {
    try {
      await deleteMutation.mutateAsync(workout.id)
      showToast('Séance supprimée.')
      navigate('/workouts')
    } catch (deleteError) {
      showToast(deleteError.message || 'Suppression impossible.', 'error')
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <Link to="/workouts" className="btn btn-ghost btn-sm back-link">
            ← Retour
          </Link>
          <h1 className="page-title">{workout.title}</h1>
          <p className="page-subtitle">{formatWorkoutDate(workout.date)}</p>
        </div>
        <div className="btn-group">
          <Link to={`/workouts/${workout.id}/edit`} className="btn btn-secondary">
            Modifier
          </Link>
          <button
            type="button"
            className="btn btn-danger"
            onClick={() => setConfirmDelete(true)}
          >
            Supprimer
          </button>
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
          <div key={exercise?.id || sets[0]?.exercise_id} className="card card--spaced">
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
                  {sets.some(set => set.reps) && <th>Reps</th>}
                  {sets.some(set => set.weight_kg) && <th>Poids</th>}
                  {sets.some(set => set.height_cm) && <th>Hauteur</th>}
                  {sets.some(set => set.rest_seconds) && <th>Repos</th>}
                </tr>
              </thead>
              <tbody>
                {sets.map(set => (
                  <tr key={set.id}>
                    <td className="text-muted" style={{ textAlign: 'center' }}>{set.set_number}</td>
                    {sets.some(item => item.reps) && <td>{set.reps ? `${set.reps} reps` : '—'}</td>}
                    {sets.some(item => item.weight_kg) && <td>{set.weight_kg ? `${set.weight_kg} kg` : '—'}</td>}
                    {sets.some(item => item.height_cm) && (
                      <td className="text-accent">{set.height_cm ? `${set.height_cm} cm` : '—'}</td>
                    )}
                    {sets.some(item => item.rest_seconds) && (
                      <td style={{ color: 'var(--text-2)' }}>{set.rest_seconds ? `${set.rest_seconds}s` : '—'}</td>
                    )}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}

      <ConfirmDialog
        open={confirmDelete}
        title="Supprimer cette séance ?"
        message={`« ${workout.title} » sera définitivement supprimée.`}
        confirmLabel="Supprimer"
        onConfirm={handleDelete}
        onCancel={() => setConfirmDelete(false)}
        busy={deleteMutation.isPending}
      />
    </div>
  )
}
