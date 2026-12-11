import { useEffect, useRef, useState } from 'react'

const LISTBOX_ID = 'exercise-search-results'

export default function ExerciseSearch({ exercises, onSelect }) {
  const [query, setQuery] = useState('')
  const [open, setOpen] = useState(false)
  const [activeIndex, setActiveIndex] = useState(0)
  const inputRef = useRef(null)

  const filtered = query.length > 1
    ? exercises.filter(exercise =>
        exercise.name.toLowerCase().includes(query.toLowerCase()) ||
        exercise.exercise_categories?.name?.toLowerCase().includes(query.toLowerCase())
      ).slice(0, 8)
    : []

  useEffect(() => {
    setActiveIndex(0)
  }, [query])

  const select = (exercise) => {
    onSelect(exercise)
    setQuery('')
    setOpen(false)
    inputRef.current?.focus()
  }

  const handleKeyDown = (event) => {
    if (event.key === 'ArrowDown' && !open) {
      setOpen(true)
      return
    }

    if (!open || filtered.length === 0) return

    if (event.key === 'ArrowDown') {
      event.preventDefault()
      setActiveIndex(index => (index + 1) % filtered.length)
    } else if (event.key === 'ArrowUp') {
      event.preventDefault()
      setActiveIndex(index => (index - 1 + filtered.length) % filtered.length)
    } else if (event.key === 'Enter') {
      event.preventDefault()
      select(filtered[activeIndex])
    } else if (event.key === 'Escape') {
      setOpen(false)
    }
  }

  const showResults = open && filtered.length > 0

  return (
    <div className="exercise-search">
      <input
        ref={inputRef}
        className="form-input"
        placeholder="Rechercher un exercice... (ex: Box Jump, Squat)"
        value={query}
        onChange={event => { setQuery(event.target.value); setOpen(true) }}
        onFocus={() => setOpen(true)}
        onBlur={() => setTimeout(() => setOpen(false), 150)}
        onKeyDown={handleKeyDown}
        role="combobox"
        aria-label="Rechercher un exercice"
        aria-autocomplete="list"
        aria-expanded={showResults}
        aria-controls={LISTBOX_ID}
        aria-activedescendant={
          showResults ? `${LISTBOX_ID}-${filtered[activeIndex].id}` : undefined
        }
      />
      {showResults && (
        <div className="exercise-search-results" id={LISTBOX_ID} role="listbox">
          {filtered.map((exercise, index) => (
            <div
              key={exercise.id}
              id={`${LISTBOX_ID}-${exercise.id}`}
              className={`exercise-option ${index === activeIndex ? 'exercise-option--active' : ''}`}
              role="option"
              aria-selected={index === activeIndex}
              onMouseDown={event => event.preventDefault()}
              onMouseEnter={() => setActiveIndex(index)}
              onClick={() => select(exercise)}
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
