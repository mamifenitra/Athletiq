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

      <div style={{ marginBottom: 20 }}>
        <input className="form-input" style={{ marginBottom: 12 }}
          placeholder="🔍 Rechercher un exercice..."
          value={search} onChange={e => setSearch(e.target.value)}
        />
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          <button
            className={`btn ${!catFilter ? 'btn-primary' : 'btn-secondary'} btn-sm`}
            onClick={() => setCatFilter(null)}>Tous</button>
          {categories.map(c => (
            <button key={c.id}
              className={`btn ${catFilter === c.id ? 'btn-primary' : 'btn-secondary'} btn-sm`}
              onClick={() => setCatFilter(catFilter === c.id ? null : c.id)}>
              {c.icon} {c.name}
            </button>
          ))}
        </div>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 12 }}>
        {filtered.map(ex => (
          <div key={ex.id} className="card">
            <div style={{ display: 'flex', gap: 12, alignItems: 'flex-start' }}>
              <span style={{ fontSize: 28, flexShrink: 0 }}>{ex.exercise_categories?.icon || '🏋️'}</span>
              <div style={{ flex: 1 }}>
                <div style={{ fontFamily: 'Barlow Condensed', fontWeight: 700,
                  fontSize: 16, textTransform: 'uppercase', marginBottom: 4 }}>{ex.name}</div>
                {ex.description && (
                  <div style={{ fontSize: 12, color: 'var(--text-2)', marginBottom: 8, lineHeight: 1.4 }}>
                    {ex.description}
                  </div>
                )}
                {ex.difficulty && (
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 8 }}>
                    <div style={{ display: 'flex', gap: 2 }}>
                      {[1,2,3,4,5].map(i => (
                        <div key={i} style={{ width: 8, height: 8, borderRadius: 1,
                          background: i <= ex.difficulty
                            ? (ex.exercise_categories?.color || 'var(--accent)')
                            : 'var(--bg-4)' }} />
                      ))}
                    </div>
                    <span style={{ fontSize: 10, color: 'var(--text-3)' }}>{DIFFICULTY[ex.difficulty]}</span>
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