import { useState } from 'react'
import { useExercises } from '../hooks/useWorkouts'

const DIFFICULTY = ['', 'Débutant', 'Facile', 'Intermédiaire', 'Avancé', 'Expert']

export default function ExercisesPage() {
  const { exercises, categories } = useExercises()
  const [catFilter, setCatFilter] = useState(null)
  const [search, setSearch] = useState('')

  const filtered = exercises.filter(e => {
    if (catFilter && e.category_id !== catFilter) return false
    if (search && !e.name.toLowerCase().includes(search.toLowerCase())) return false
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
          style={{ marginBottom: 12 }}
          placeholder="Rechercher un exercice..."
          value={search}
          onChange={e => setSearch(e.target.value)}
        />
        <div className="category-filters">
          <button
            type="button"
            className={`btn ${!catFilter ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setCatFilter(null)}
          >
            Tous
          </button>
          {categories.map(c => (
            <button
              key={c.id}
              type="button"
              className={`btn ${catFilter === c.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              onClick={() => setCatFilter(catFilter === c.id ? null : c.id)}
            >
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      </div>

      <div className="exercise-grid">
        {filtered.map(ex => (
          <div key={ex.id} className="card">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span className="exercise-card-icon">{ex.exercise_categories?.icon || '🏋️'}</span>
              <div style={{ flex: 1 }}>
                <div className="exercise-card-name">{ex.name}</div>
                {ex.description && (
                  <p className="exercise-card-desc">{ex.description}</p>
                )}
                {ex.difficulty && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <div className="difficulty-dots">
                      {[1, 2, 3, 4, 5].map(i => (
                        <div
                          key={i}
                          className={`difficulty-dot ${i <= ex.difficulty ? 'difficulty-dot--filled' : ''}`}
                          style={i <= ex.difficulty ? { background: ex.exercise_categories?.color || undefined } : undefined}
                        />
                      ))}
                    </div>
                    <span className="text-muted" style={{ fontSize: 10 }}>{DIFFICULTY[ex.difficulty]}</span>
                  </div>
                )}
                {ex.muscle_groups?.length > 0 && (
                  <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
                    {ex.muscle_groups.map(m => (
                      <span key={m} className="tag">{m}</span>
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
    </div>
  )
}
