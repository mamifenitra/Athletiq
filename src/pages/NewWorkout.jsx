import { useState } from 'react'
import { useWorkouts, useExercises } from '../hooks/useWorkouts'
import { format } from 'date-fns'
import { getRpeClass } from '../utils/workoutHelpers'

function ExerciseSearch({ exercises, onSelect }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const filtered = query.length > 1
    ? exercises.filter(e =>
        e.name.toLowerCase().includes(query.toLowerCase()) ||
        e.exercise_categories?.name?.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : []

  const select = (ex) => {
    onSelect(ex)
    setQuery('')
    setOpen(false)
  }

  return (
    <div className="exercise-search">
      <input
        className="form-input"
        placeholder="Rechercher un exercice... (ex: Box Jump, Squat)"
        value={query}
        onChange={e => { setQuery(e.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
      />
      {open && filtered.length > 0 && (
        <div className="exercise-search-results">
          {filtered.map(ex => (
            <div
              key={ex.id}
              className="exercise-option"
              onMouseDown={() => select(ex)}
            >
              <span className="exercise-option-icon">{ex.exercise_categories?.icon || '🏋️'}</span>
              <div>
                <div className="exercise-option-name">{ex.name}</div>
                <div className="exercise-option-meta">
                  {ex.exercise_categories?.name} · Difficulté {ex.difficulty}/5
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}

function SetRow({ set, index, onChange, onRemove }) {
  return (
    <tr>
      <td className="text-muted" style={{ textAlign: 'center' }}>{index + 1}</td>
      <td>
        <input
          type="number"
          min="0"
          placeholder="—"
          className="form-input form-input--sm"
          value={set.reps || ''}
          onChange={e => onChange({ ...set, reps: e.target.value })}
        />
      </td>
      <td>
        <input
          type="number"
          min="0"
          step="0.5"
          placeholder="—"
          className="form-input form-input--sm"
          value={set.weight_kg || ''}
          onChange={e => onChange({ ...set, weight_kg: e.target.value })}
        />
      </td>
      <td>
        <input
          type="number"
          min="0"
          placeholder="—"
          className="form-input form-input--sm"
          value={set.height_cm || ''}
          onChange={e => onChange({ ...set, height_cm: e.target.value })}
        />
      </td>
      <td>
        <input
          type="number"
          min="0"
          placeholder="—"
          className="form-input form-input--sm"
          value={set.rest_seconds || ''}
          onChange={e => onChange({ ...set, rest_seconds: e.target.value })}
        />
      </td>
      <td>
        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm"
          onClick={onRemove}
          style={{ color: 'var(--red)' }}
          aria-label="Supprimer la série"
        >
          ✕
        </button>
      </td>
    </tr>
  )
}

function ExerciseBlock({ block, onChange, onRemove }) {
  const addSet = () => onChange({
    ...block,
    sets: [...block.sets, { reps: '', weight_kg: '', height_cm: '', rest_seconds: '' }],
  })

  const updateSet = (i, s) => onChange({
    ...block,
    sets: block.sets.map((x, j) => j === i ? s : x),
  })

  const removeSet = (i) => onChange({
    ...block,
    sets: block.sets.filter((_, j) => j !== i),
  })

  return (
    <div className="card card--spaced">
      <div className="card-header">
        <div className="exercise-block-header">
          <span className="exercise-block-icon">{block.exercise?.exercise_categories?.icon || '🏋️'}</span>
          <div>
            <div className="exercise-block-name">{block.exercise?.name}</div>
            <div className="exercise-block-meta">{block.exercise?.exercise_categories?.name}</div>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={onRemove}
          style={{ color: 'var(--red)' }}
          aria-label="Supprimer l'exercice"
        >
          🗑
        </button>
      </div>

      {block.sets.length > 0 && (
        <div className="sets-table-wrap">
          <table className="sets-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Reps</th>
                <th>Poids (kg)</th>
                <th>Hauteur (cm)</th>
                <th>Repos (s)</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {block.sets.map((s, i) => (
                <SetRow
                  key={i}
                  set={s}
                  index={i}
                  onChange={updated => updateSet(i, updated)}
                  onRemove={() => removeSet(i)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <button type="button" className="btn btn-secondary btn-sm" onClick={addSet}>
        + Ajouter une série
      </button>
    </div>
  )
}

export default function NewWorkout({ onNavigate, onSaved }) {
  const { createWorkout, addSet, deleteWorkout } = useWorkouts()
  const { exercises } = useExercises()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [duration, setDuration] = useState('')
  const [rating, setRating] = useState(0)
  const [rpe, setRpe] = useState(0)
  const [notes, setNotes] = useState('')
  const [blocks, setBlocks] = useState([])
  const [saving, setSaving] = useState(false)
  const [saveError, setSaveError] = useState('')

  const addExercise = (ex) => {
    setBlocks(prev => [...prev, {
      uid: crypto.randomUUID(),
      exercise: ex,
      sets: [{ reps: '', weight_kg: '', height_cm: '', rest_seconds: '' }],
    }])
  }

  const updateBlock = (i, b) => setBlocks(prev => prev.map((x, j) => j === i ? b : x))
  const removeBlock = (i) => setBlocks(prev => prev.filter((_, j) => j !== i))

  const save = async () => {
    if (!title) {
      setSaveError('Donnez un titre à la séance.')
      return
    }
    setSaveError('')
    setSaving(true)

    const { data: workout, error } = await createWorkout({
      title,
      date,
      duration_minutes: duration ? parseInt(duration, 10) : null,
      rating: rating || null,
      perceived_effort: rpe || null,
      notes: notes || null,
      status: 'completed',
    })

    if (error) {
      setSaveError(error.message)
      setSaving(false)
      return
    }

    for (const block of blocks) {
      for (let i = 0; i < block.sets.length; i++) {
        const s = block.sets[i]
        if (!s.reps && !s.weight_kg && !s.height_cm) continue
        const { error: setError } = await addSet(workout.id, {
          exercise_id: block.exercise.id,
          set_number: i + 1,
          reps: s.reps ? parseInt(s.reps, 10) : null,
          weight_kg: s.weight_kg ? parseFloat(s.weight_kg) : null,
          height_cm: s.height_cm ? parseFloat(s.height_cm) : null,
          rest_seconds: s.rest_seconds ? parseInt(s.rest_seconds, 10) : null,
        })
        if (setError) {
          await deleteWorkout(workout.id)
          setSaveError("La séance n'a pas pu être enregistrée entièrement. Réessayez.")
          setSaving(false)
          return
        }
      }
    }

    setSaving(false)
    if (onSaved) onSaved()
    onNavigate('workouts')
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Nouvelle séance</h1>
          <p className="page-subtitle">Enregistrez votre entraînement</p>
        </div>
        <div className="btn-group">
          <button type="button" className="btn btn-secondary" onClick={() => onNavigate('workouts')}>
            Annuler
          </button>
          <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Enregistrement...' : '✓ Sauvegarder'}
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
              onChange={e => setTitle(e.target.value)}
            />
          </div>
          <div className="form-group form-group--flush">
            <label className="form-label" htmlFor="date">Date</label>
            <input
              id="date"
              className="form-input"
              type="date"
              value={date}
              onChange={e => setDate(e.target.value)}
            />
          </div>
          <div className="form-group form-group--flush">
            <label className="form-label" htmlFor="duration">Durée (minutes)</label>
            <input
              id="duration"
              className="form-input"
              type="number"
              placeholder="60"
              value={duration}
              onChange={e => setDuration(e.target.value)}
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

      {blocks.map((block, i) => (
        <ExerciseBlock
          key={block.uid}
          block={block}
          onChange={b => updateBlock(i, b)}
          onRemove={() => removeBlock(i)}
        />
      ))}

      <div className="card" style={{ marginTop: 24 }}>
        <div className="grid-2">
          <div className="form-group form-group--flush">
            <label className="form-label">Satisfaction</label>
            <div className="rating rating--lg">
              {[1, 2, 3, 4, 5].map(i => (
                <span
                  key={i}
                  className={`rating-star ${i <= rating ? 'filled' : ''}`}
                  onClick={() => setRating(i === rating ? 0 : i)}
                  role="button"
                  tabIndex={0}
                  onKeyDown={e => e.key === 'Enter' && setRating(i === rating ? 0 : i)}
                >
                  ★
                </span>
              ))}
            </div>
          </div>
          <div className="form-group form-group--flush">
            <label className="form-label">RPE — Effort perçu (1-10)</label>
            <div className="rpe-picker">
              {[1, 2, 3, 4, 5, 6, 7, 8, 9, 10].map(i => (
                <button
                  key={i}
                  type="button"
                  className={`rpe-badge rpe-badge--sm rpe-badge--clickable ${getRpeClass(i)} ${rpe && i !== rpe ? 'rpe-badge--dimmed' : ''}`}
                  onClick={() => setRpe(i === rpe ? 0 : i)}
                >
                  {i}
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
            onChange={e => setNotes(e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}
