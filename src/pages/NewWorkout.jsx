import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useCreateWorkout, useExercises } from '../hooks/useWorkoutQueries'
import { getRpeClass } from '../utils/workoutHelpers'
import { todayInputValue } from '../utils/dateHelpers'
import ExerciseSearch from '../components/ExerciseSearch'
import ExerciseBlock from '../components/ExerciseBlock'
import { useToast } from '../components/ToastProvider'

export default function NewWorkout() {
  const navigate = useNavigate()
  const showToast = useToast()
  const { exercises } = useExercises()
  const createWorkout = useCreateWorkout()

  const [title, setTitle] = useState('')
  const [date, setDate] = useState(todayInputValue)
  const [duration, setDuration] = useState('')
  const [rating, setRating] = useState(0)
  const [rpe, setRpe] = useState(0)
  const [notes, setNotes] = useState('')
  const [blocks, setBlocks] = useState([])
  const [saveError, setSaveError] = useState('')

  const addExercise = (exercise) => {
    setBlocks(prev => [...prev, {
      uid: crypto.randomUUID(),
      exercise,
      sets: [{ reps: '', weight_kg: '', height_cm: '', rest_seconds: '' }],
    }])
  }

  const updateBlock = (index, block) => setBlocks(prev =>
    prev.map((current, i) => i === index ? block : current)
  )

  const removeBlock = (index) => setBlocks(prev => prev.filter((_, i) => i !== index))

  const save = async () => {
    if (!title.trim()) {
      setSaveError('Donnez un titre à la séance.')
      return
    }

    setSaveError('')

    const sets = []
    const setCounts = {}
    blocks.forEach(block => {
      block.sets.forEach(set => {
        if (!set.reps && !set.weight_kg && !set.height_cm) return
        const exerciseId = block.exercise.id
        setCounts[exerciseId] = (setCounts[exerciseId] || 0) + 1
        sets.push({
          exercise_id: exerciseId,
          set_number: setCounts[exerciseId],
          reps: set.reps ? parseInt(set.reps, 10) : null,
          weight_kg: set.weight_kg ? parseFloat(set.weight_kg) : null,
          height_cm: set.height_cm ? parseFloat(set.height_cm) : null,
          rest_seconds: set.rest_seconds ? parseInt(set.rest_seconds, 10) : null,
        })
      })
    })

    try {
      await createWorkout.mutateAsync({
        workout: {
          title: title.trim(),
          date,
          duration_minutes: duration ? parseInt(duration, 10) : null,
          rating: rating || null,
          perceived_effort: rpe || null,
          notes: notes.trim() || null,
          status: 'completed',
        },
        sets,
      })
      showToast('Séance enregistrée !')
      navigate('/workouts')
    } catch (error) {
      setSaveError(error.message || "Impossible d'enregistrer la séance.")
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Nouvelle séance</h1>
          <p className="page-subtitle">Enregistrez votre entraînement</p>
        </div>
        <div className="btn-group">
          <button type="button" className="btn btn-secondary" onClick={() => navigate('/workouts')}>
            Annuler
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={save}
            disabled={createWorkout.isPending}
          >
            {createWorkout.isPending ? 'Enregistrement...' : '✓ Sauvegarder'}
          </button>
        </div>
      </div>

      {saveError && <div className="error-msg" role="alert">{saveError}</div>}

      <div className="card card--spaced-lg">
        <div className="grid-2">
          <div className="form-group form-group--flush grid-span-full">
            <label className="form-label" htmlFor="title">Titre de la séance *</label>
            <input
              id="title"
              className="form-input form-input--lg"
              placeholder="Ex: Plio explosivité jambes"
              value={title}
              onChange={event => setTitle(event.target.value)}
            />
          </div>
          <div className="form-group form-group--flush">
            <label className="form-label" htmlFor="date">Date</label>
            <input
              id="date"
              className="form-input"
              type="date"
              value={date}
              onChange={event => setDate(event.target.value)}
            />
          </div>
          <div className="form-group form-group--flush">
            <label className="form-label" htmlFor="duration">Durée (minutes)</label>
            <input
              id="duration"
              className="form-input"
              type="number"
              min="0"
              placeholder="60"
              value={duration}
              onChange={event => setDuration(event.target.value)}
            />
          </div>
        </div>
      </div>

      <div className="section-header">
        <h2 className="section-title">Exercices</h2>
        <span className="section-count">
          {blocks.length} exercice{blocks.length > 1 ? 's' : ''}
        </span>
      </div>
      <ExerciseSearch exercises={exercises} onSelect={addExercise} />

      {blocks.length === 0 && (
        <div className="empty-state">
          <div className="empty-state-icon" style={{ fontSize: 40 }}>⚡</div>
          <h3>Aucun exercice</h3>
          <p>Recherchez et ajoutez vos exercices ci-dessus</p>
        </div>
      )}

      {blocks.map((block, index) => (
        <ExerciseBlock
          key={block.uid}
          block={block}
          onChange={updated => updateBlock(index, updated)}
          onRemove={() => removeBlock(index)}
        />
      ))}

      <div className="card" style={{ marginTop: 24 }}>
        <div className="grid-2">
          <div className="form-group form-group--flush">
            <label className="form-label" id="rating-label">Satisfaction</label>
            <div className="rating rating--lg" role="group" aria-labelledby="rating-label">
              {[1, 2, 3, 4, 5].map(value => (
                <button
                  key={value}
                  type="button"
                  className={`rating-star ${value <= rating ? 'filled' : ''}`}
                  onClick={() => setRating(value === rating ? 0 : value)}
                  aria-label={`${value} étoile${value > 1 ? 's' : ''}`}
                  aria-pressed={value <= rating}
                >
                  ★
                </button>
              ))}
            </div>
          </div>
          <div className="form-group form-group--flush">
            <label className="form-label" id="rpe-label">RPE — Effort perçu (1-10)</label>
            <div className="rpe-picker" role="group" aria-labelledby="rpe-label">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(value => (
                <button
                  key={value}
                  type="button"
                  className={`rpe-badge rpe-badge--sm rpe-badge--clickable ${getRpeClass(value)} ${rpe && value !== rpe ? 'rpe-badge--dimmed' : ''}`}
                  onClick={() => setRpe(value === rpe ? 0 : value)}
                  aria-pressed={value === rpe}
                  aria-label={`RPE ${value}`}
                >
                  {value}
                </button>
              ))}
            </div>
          </div>
        </div>
        <div className="form-group" style={{ marginTop: 16, marginBottom: 0 }}>
          <label className="form-label" htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            className="form-textarea"
            placeholder="Ressentis, conditions, objectifs atteints..."
            value={notes}
            onChange={event => setNotes(event.target.value)}
          />
        </div>
      </div>
    </div>
  )
}
