import { useState } from 'react'
import { useExerciseCategories, useExercises } from '../hooks/useWorkoutQueries'

const DIFFICULTY = ['', 'Débutant', 'Facile', 'Intermédiaire', 'Avancé', 'Expert']

export default function ExercisesPage() {
  const { exercises, loading, error, refetch } = useExercises()
  const { categories } = useExerciseCategories()
  const [catFilter, setCatFilter] = useState(null)
  const [search, setSearch] = useState('')

  const filtered = exercises.filter(exercise => {
    if (catFilter && exercise.category_id !== catFilter) return false
    if (search && !exercise.name.toLowerCase().includes(search.toLowerCase())) return false
    return true
  })

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Bibliothèque</h1>
          <p className="page-subtitle">{exercises.length} exercices disponibles</p>
        </div>
      </div>

      <div className="search-bar">
        <input
          className="form-input"
          type="search"
          style={{ marginBottom: 12 }}
          placeholder="Rechercher un exercice..."
          value={search}
          onChange={event => setSearch(event.target.value)}
          aria-label="Rechercher un exercice"
        />
        <div className="category-filters">
          <button
            type="button"
            className={`btn ${!catFilter ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setCatFilter(null)}
          >
            Tous
          </button>
          {categories.map(category => (
            <button
              key={category.id}
              type="button"
              className={`btn ${catFilter === category.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              onClick={() => setCatFilter(catFilter === category.id ? null : category.id)}
            >
              {category.icon} {category.name}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="empty-state">
          <div className="loading-spinner" />
          <p style={{ marginTop: 16 }}>Chargement...</p>
        </div>
      ) : error ? (
        <div className="empty-state">
          <h3>Impossible de charger les exercices</h3>
          <button type="button" className="btn btn-secondary" onClick={() => refetch()}>
            Réessayer
          </button>
        </div>
      ) : (
        <>
          <div className="exercise-grid">
            {filtered.map(exercise => (
              <div key={exercise.id} className="card">
                <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
                  <span className="exercise-card-icon">{exercise.exercise_categories?.icon || '🏋️'}</span>
                  <div style={{ flex: 1 }}>
                    <div className="exercise-card-name">{exercise.name}</div>
                    {exercise.description && (
                      <p className="exercise-card-desc">{exercise.description}</p>
                    )}
                    {exercise.difficulty && (
                      <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                        <div className="difficulty-dots">
                          {[1, 2, 3, 4, 5].map(level => (
                            <div
                              key={level}
                              className={`difficulty-dot ${level <= exercise.difficulty ? 'difficulty-dot--filled' : ''}`}
                              style={level <= exercise.difficulty
                                ? { background: exercise.exercise_categories?.color || undefined }
                                : undefined}
                            />
                          ))}
                        </div>
                        <span className="text-muted" style={{ fontSize: 10 }}>{DIFFICULTY[exercise.difficulty]}</span>
                      </div>
                    )}
                    {exercise.muscle_groups?.length > 0 && (
                      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                        {exercise.muscle_groups.map(muscle => (
                          <span key={muscle} className="tag">{muscle}</span>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>

          {filtered.length === 0 && (
            <div className="empty-state">
              <h3>Aucun exercice trouvé</h3>
              <p>Modifiez vos filtres</p>
            </div>
          )}
        </>
      )}
    </div>
  )
}
