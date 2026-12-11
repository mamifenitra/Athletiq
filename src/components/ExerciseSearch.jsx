import { useState } from 'react'

export default function ExerciseSearch({ exercises, onSelect }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)

  const filtered = query.length > 1
    ? exercises.filter(exercise =>
        exercise.name.toLowerCase().includes(query.toLowerCase()) ||
        exercise.exercise_categories?.name?.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : []

  const select = (exercise) => {
    onSelect(exercise)
    setQuery('')
    setOpen(false)
  }

  return (
    <div className="exercise-search">
      <input
        className="form-input"
        placeholder="Rechercher un exercice... (ex: Box Jump, Squat)"
        value={query}
        onChange={event => { setQuery(event.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 200)}
        aria-label="Rechercher un exercice"
      />
      {open && filtered.length > 0 && (
        <div className="exercise-search-results">
          {filtered.map(exercise => (
            <div
              key={exercise.id}
              className="exercise-option"
              onMouseDown={() => select(exercise)}
            >
              <span className="exercise-option-icon">{exercise.exercise_categories?.icon || '🏋️'}</span>
              <div>
                <div className="exercise-option-name">{exercise.name}</div>
                <div className="exercise-option-meta">
                  {exercise.exercise_categories?.name} · Difficulté {exercise.difficulty}/5
                </div>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  )
}
