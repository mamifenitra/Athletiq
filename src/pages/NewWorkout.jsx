import { useState } from 'react'
import { useWorkouts, useExercises } from '../hooks/useWorkouts'
import { format } from 'date-fns'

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
    <div style={{ position: 'relative' }}>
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
            <div key={ex.id} className="exercise-option" onMouseDown={() => select(ex)}>
              <span style={{ fontSize: 18 }}>{ex.exercise_categories?.icon || '🏋️'}</span>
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
      <td style={{ color: 'var(--text-3)', textAlign: 'center' }}>{index + 1}</td>
      <td>
        <input type="number" min="0" placeholder="—"
          className="form-input" style={{ padding: '6px 8px' }}
          value={set.reps || ''}
          onChange={e => onChange({ ...set, reps: e.target.value })}
        />
      </td>
      <td>
        <input type="number" min="0" step="0.5" placeholder="—"
          className="form-input" style={{ padding: '6px 8px' }}
          value={set.weight_kg || ''}
          onChange={e => onChange({ ...set, weight_kg: e.target.value })}
        />
      </td>
      <td>
        <input type="number" min="0" placeholder="—"
          className="form-input" style={{ padding: '6px 8px' }}
          value={set.height_cm || ''}
          onChange={e => onChange({ ...set, height_cm: e.target.value })}
        />
      </td>
      <td>
        <input type="number" min="0" placeholder="—"
          className="form-input" style={{ padding: '6px 8px' }}
          value={set.rest_seconds || ''}
          onChange={e => onChange({ ...set, rest_seconds: e.target.value })}
        />
      </td>
      <td>
        <button className="btn btn-ghost btn-icon btn-sm"
          onClick={onRemove} style={{ color: 'var(--red)' }}>✕</button>
      </td>
    </tr>
  )
}

function ExerciseBlock({ block, onChange, onRemove }) {
  const addSet = () => onChange({
    ...block,
    sets: [...block.sets, { reps: '', weight_kg: '', height_cm: '', rest_seconds: '' }]
  })
  const updateSet = (i, s) => onChange({ ...block, sets: block.sets.map((x, j) => j === i ? s : x) })
  const removeSet = (i) => onChange({ ...block, sets: block.sets.filter((_, j) => j !== i) })

  return (
    <div className="card" style={{ marginBottom: 16 }}>
      <div className="card-header">
        <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
          <span style={{ fontSize: 20 }}>{block.exercise?.exercise_categories?.icon || '🏋️'}</span>
          <div>
            <div style={{ fontFamily: 'Barlow Condensed', fontWeight: 700, fontSize: 18, textTransform: 'uppercase' }}>
              {block.exercise?.name}
            </div>
            <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
              {block.exercise?.exercise_categories?.name}
            </div>
          </div>
        </div>
        <button className="btn btn-ghost btn-icon" onClick={onRemove} style={{ color: 'var(--red)' }}>🗑</button>
      </div>

      {block.sets.length > 0 && (
        <div style={{ overflowX: 'auto', marginBottom: 12 }}>
          <table className="sets-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Reps</th>
                <th>Poids (kg)</th>
                <th>Hauteur (cm)</th>
                <th>Repos (s)</th>
                <th></th>
              </tr>
            </thead>
            <tbody>
              {block.sets.map((s, i) => (
                <SetRow key={i} set={s} index={i}
                  onChange={s => updateSet(i, s)}
                  onRemove={() => removeSet(i)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <button className="btn btn-secondary btn-sm" onClick={addSet}>
        + Ajouter une série
      </button>
    </div>
  )
}

export default function NewWorkout({ onNavigate, onSaved }) {
  const { createWorkout, addSet } = useWorkouts()
  const { exercises } = useExercises()
  const [title, setTitle] = useState('')
  const [date, setDate] = useState(format(new Date(), 'yyyy-MM-dd'))
  const [duration, setDuration] = useState('')
  const [rating, setRating] = useState(0)
  const [rpe, setRpe] = useState(0)
  const [notes, setNotes] = useState('')
  const [blocks, setBlocks] = useState([])
  const [saving, setSaving] = useState(false)

  const addExercise = (ex) => {
    setBlocks(prev => [...prev, {
      exercise: ex,
      sets: [{ reps: '', weight_kg: '', height_cm: '', rest_seconds: '' }]
    }])
  }

  const updateBlock = (i, b) => setBlocks(prev => prev.map((x, j) => j === i ? b : x))
  const removeBlock = (i) => setBlocks(prev => prev.filter((_, j) => j !== i))

  const save = async () => {
    if (!title) { alert('Donnez un titre à la séance'); return }
    setSaving(true)

    const { data: workout, error } = await createWorkout({
      title,
      date,
      duration_minutes: duration ? parseInt(duration) : null,
      rating: rating || null,
      perceived_effort: rpe || null,
      notes: notes || null,
      status: 'completed'
    })

    if (error) { alert(error.message); setSaving(false); return }

    for (const block of blocks) {
      for (let i = 0; i < block.sets.length; i++) {
        const s = block.sets[i]
        if (!s.reps && !s.weight_kg && !s.height_cm) continue
        await addSet(workout.id, {
          exercise_id: block.exercise.id,
          set_number: i + 1,
          reps: s.reps ? parseInt(s.reps) : null,
          weight_kg: s.weight_kg ? parseFloat(s.weight_kg) : null,
          height_cm: s.height_cm ? parseFloat(s.height_cm) : null,
          rest_seconds: s.rest_seconds ? parseInt(s.rest_seconds) : null,
        })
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
        <div style={{ display: 'flex', gap: 10 }}>
          <button className="btn btn-secondary" onClick={() => onNavigate('workouts')}>Annuler</button>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saving ? 'Enregistrement...' : '✓ Sauvegarder'}
          </button>
        </div>
      </div>

      {/* Infos générales */}
      <div className="card" style={{ marginBottom: 24 }}>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0, gridColumn: '1 / -1' }}>
            <label className="form-label">Titre de la séance *</label>
            <input className="form-input" style={{ fontSize: 18, fontWeight: 600 }}
              placeholder="Ex: Plio explosivité jambes"
              value={title} onChange={e => setTitle(e.target.value)}
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Date</label>
            <input className="form-input" type="date" value={date} onChange={e => setDate(e.target.value)} />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Durée (minutes)</label>
            <input className="form-input" type="number" placeholder="60"
              value={duration} onChange={e => setDuration(e.target.value)} />
          </div>
        </div>
      </div>

      {/* Recherche exercice */}
      <div style={{ marginBottom: 16 }}>
        <div style={{ marginBottom: 12, display: 'flex', alignItems: 'center', justifyContent: 'space-between' }}>
          <h2 style={{ fontSize: 20 }}>Exercices</h2>
          <span style={{ fontSize: 12, color: 'var(--text-3)' }}>
            {blocks.length} exercice{blocks.length > 1 ? 's' : ''}
          </span>
        </div>
        <ExerciseSearch exercises={exercises} onSelect={addExercise} />
      </div>

      {blocks.length === 0 && (
        <div className="empty-state">
          <div style={{ fontSize: 40, marginBottom: 12 }}>⚡</div>
          <h3>Aucun exercice</h3>
          <p>Recherchez et ajoutez vos exercices ci-dessus</p>
        </div>
      )}

      {blocks.map((block, i) => (
        <ExerciseBlock key={i} block={block}
          onChange={b => updateBlock(i, b)}
          onRemove={() => removeBlock(i)}
        />
      ))}

      {/* Évaluation */}
      <div className="card" style={{ marginTop: 24 }}>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Satisfaction</label>
            <div className="rating" style={{ gap: 6, marginTop: 4 }}>
              {[1,2,3,4,5].map(i => (
                <span key={i}
                  className={`rating-star ${i <= rating ? 'filled' : ''}`}
                  style={{ cursor: 'pointer', fontSize: 24 }}
                  onClick={() => setRating(i === rating ? 0 : i)}
                >★</span>
              ))}
            </div>
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">RPE — Effort perçu (1-10)</label>
            <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginTop: 4 }}>
              {[1,2,3,4,5,6,7,8,9,10].map(i => {
                const cls = i <= 4 ? 'rpe-low' : i <= 6 ? 'rpe-mid' : i <= 8 ? 'rpe-high' : 'rpe-max'
                return (
                  <button key={i}
                    className={`rpe-badge ${cls}`}
                    style={{ cursor: 'pointer', border: 'none', background: 'transparent',
                      opacity: rpe && i !== rpe ? 0.3 : 1, width: 36, height: 36, fontSize: 14 }}
                    onClick={() => setRpe(i === rpe ? 0 : i)}
                  >{i}</button>
                )
              })}
            </div>
          </div>
        </div>
        <div className="form-group" style={{ marginTop: 16, marginBottom: 0 }}>
          <label className="form-label">Notes</label>
          <textarea className="form-textarea"
            placeholder="Ressentis, conditions, objectifs atteints..."
            value={notes} onChange={e => setNotes(e.target.value)}
          />
        </div>
      </div>
    </div>
  )
}