import { useNavigate } from 'react-router-dom'
import { useCreateWorkout } from '../hooks/useWorkoutQueries'
import WorkoutForm from '../components/WorkoutForm'
import { useToast } from '../components/ToastProvider'

export default function NewWorkout() {
  const navigate = useNavigate()
  const showToast = useToast()
  const createWorkout = useCreateWorkout()

  const handleSubmit = async ({ workout, sets }) => {
    await createWorkout.mutateAsync({ workout, sets })
    showToast('Séance enregistrée !')
    navigate('/workouts')
  }

  return (
    <WorkoutForm
      heading="Nouvelle séance"
      subtitle="Enregistrez votre entraînement"
      submitLabel="✓ Sauvegarder"
      onSubmit={handleSubmit}
    />
  )
}
