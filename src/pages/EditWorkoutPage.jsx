import { Link, useNavigate, useParams } from 'react-router-dom'
import { useUpdateWorkout, useWorkout } from '../hooks/useWorkoutQueries'
import WorkoutForm from '../components/WorkoutForm'
import { useToast } from '../components/ToastProvider'

export default function EditWorkoutPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const showToast = useToast()
  const { workout, loading, error, refetch } = useWorkout(id)
  const updateWorkout = useUpdateWorkout()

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

  const byExercise = []
  const indexByExercise = new Map()
  const sortedSets = [...(workout.workout_sets || [])].sort((a, b) => a.set_number - b.set_number)

  sortedSets.forEach(set => {
    if (!indexByExercise.has(set.exercise_id)) {
      indexByExercise.set(set.exercise_id, byExercise.length)
      byExercise.push({
        uid: crypto.randomUUID(),
        exercise: set.exercises,
        sets: [],
      })
    }
    byExercise[indexByExercise.get(set.exercise_id)].sets.push({
      reps: set.reps ?? '',
      weight_kg: set.weight_kg ?? '',
      height_cm: set.height_cm ?? '',
      rest_seconds: set.rest_seconds ?? '',
    })
  })

  const handleSubmit = async ({ workout: payload, sets }) => {
    await updateWorkout.mutateAsync({ workoutId: id, workout: payload, sets })
    showToast('Séance mise à jour !')
    navigate(`/workouts/${id}`)
  }

  return (
    <WorkoutForm
      heading="Modifier la séance"
      subtitle="Mettez à jour votre entraînement"
      submitLabel="✓ Enregistrer les modifications"
      cancelTo={`/workouts/${id}`}
      initialWorkout={{
        title: workout.title,
        date: workout.date,
        duration_minutes: workout.duration_minutes,
        rating: workout.rating,
        perceived_effort: workout.perceived_effort,
        notes: workout.notes,
      }}
      initialBlocks={byExercise}
      onSubmit={handleSubmit}
    />
  )
}
