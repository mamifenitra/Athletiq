import { useEffect, useRef, useState } from 'react'
import { useBlocker, useNavigate } from 'react-router-dom'
import { useExercises } from '../hooks/useWorkoutQueries'
import { todayInputValue } from '../utils/dateHelpers'
import ExerciseSearch from './ExerciseSearch'
import ExerciseBlock from './ExerciseBlock'
import RatingInput from './RatingInput'
import RpePicker from './RpePicker'
import ConfirmDialog from './ConfirmDialog'

export default function WorkoutForm({
  heading,
  subtitle,
  initialWorkout = {},
  initialBlocks = [],
  submitLabel = 'Sauvegarder',
  cancelTo = '/workouts',
  onSubmit,
}) {
  const navigate = useNavigate()
  const { exercises } = useExercises()

  const [title, setTitle] = useState(initialWorkout.title || '')
  const [date, setDate] = useState(initialWorkout.date || todayInputValue())
  const [duration, setDuration] = useState(
    initialWorkout.duration_minutes != null ? String(initialWorkout.duration_minutes) : ''
  )
  const [rating, setRating] = useState(initialWorkout.rating || 0)
  const [rpe, setRpe] = useState(initialWorkout.perceived_effort || 0)
  const [notes, setNotes] = useState(initialWorkout.notes || '')
  const [blocks, setBlocks] = useState(initialBlocks)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)
  const [dirty, setDirty] = useState(false)
  const allowNavigation = useRef(false)

  const blocker = useBlocker(({ currentLocation, nextLocation }) =>
    dirty && !allowNavigation.current && currentLocation.pathname !== nextLocation.pathname
  )

  useEffect(() => {
    if (!dirty) return
    const handleBeforeUnload = event => {
      event.preventDefault()
      event.returnValue = ''
    }
    window.addEventListener('beforeunload', handleBeforeUnload)
    return () => window.removeEventListener('beforeunload', handleBeforeUnload)
  }, [dirty])

  const update = (setter, value) => {
    setter(value)
    setDirty(true)
  }

  const addExercise = (exercise) => {
    setBlocks(prev => [...prev, {
      uid: crypto.randomUUID(),
      exercise,
      sets: [{ reps: '', weight_kg: '', height_cm: '', rest_seconds: '' }],
    }])
    setDirty(true)
  }

  const updateBlock = (index, block) => {
    setBlocks(prev => prev.map((current, i) => i === index ? block : current))
    setDirty(true)
  }

  const removeBlock = (index) => {
    setBlocks(prev => prev.filter((_, i) => i !== index))
    setDirty(true)
  }

  const cancel = () => navigate(cancelTo)

  const save = async () => {
    if (!title.trim()) {
      setError('Donnez un titre à la séance.')
      return
    }

    setError('')
    setSubmitting(true)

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
      allowNavigation.current = true
      setDirty(false)
      await onSubmit({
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
    } catch (submitError) {
      allowNavigation.current = false
      setDirty(true)
      setSubmitting(false)
      setError(submitError.message || "Impossible d'enregistrer la séance.")
    }
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">{heading}</h1>
          <p className="page-subtitle">{subtitle}</p>
        </div>
        <div className="btn-group">
          <button type="button" className="btn btn-secondary" onClick={cancel}>
            Annuler
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={save}
            disabled={submitting}
          >
            {submitting ? 'Enregistrement...' : submitLabel}
          </button>
        </div>
      </div>

      {error && <div className="error-msg" role="alert">{error}</div>}

      <div className="card card--spaced-lg">
        <div className="grid-2">
          <div className="form-group form-group--flush grid-span-full">
            <label className="form-label" htmlFor="title">Titre de la séance *</label>
            <input
              id="title"
              className="form-input form-input--lg"
              placeholder="Ex: Plio explosivité jambes"
              value={title}
              onChange={event => update(setTitle, event.target.value)}
            />
          </div>
          <div className="form-group form-group--flush">
            <label className="form-label" htmlFor="date">Date</label>
            <input
              id="date"
              className="form-input"
              type="date"
              value={date}
              onChange={event => update(setDate, event.target.value)}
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
              onChange={event => update(setDuration, event.target.value)}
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
          <RatingInput value={rating} onChange={value => update(setRating, value)} />
          <RpePicker value={rpe} onChange={value => update(setRpe, value)} />
        </div>
        <div className="form-group" style={{ marginTop: 16, marginBottom: 0 }}>
          <label className="form-label" htmlFor="notes">Notes</label>
          <textarea
            id="notes"
            className="form-textarea"
            placeholder="Ressentis, conditions, objectifs atteints..."
            value={notes}
            onChange={event => update(setNotes, event.target.value)}
          />
        </div>
      </div>

      <ConfirmDialog
        open={blocker.state === 'blocked'}
        title="Quitter sans sauvegarder ?"
        message="Les modifications non enregistrées seront perdues."
        confirmLabel="Quitter"
        cancelLabel="Rester"
        onConfirm={() => blocker.proceed()}
        onCancel={() => blocker.reset()}
      />
    </div>
  )
}
