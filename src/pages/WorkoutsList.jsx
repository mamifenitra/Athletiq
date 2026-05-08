import { useState } from 'react'
import { useWorkouts } from '../hooks/useWorkouts'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function WorkoutsList({ onNavigate }) {
  const { workouts, loading, deleteWorkout } = useWorkouts()
  const [filter, setFilter] = useState('')
  const [deleting, setDeleting] = useState(null)

  const filtered = workouts.filter(w =>
    w.title.toLowerCase().includes(filter.toLowerCase())
  )

  const handleDelete = async (e, id) => {
    e.stopPropagation()
    if (!window.confirm('Supprimer cette séance ?')) return
    setDeleting(id)
    await deleteWorkout(id)
    setDeleting(null)
  }

  const groupByMonth = (list) => {
    const groups = {}
    list.forEach(w => {
      const key = format(new Date(w.date), 'MMMM yyyy', { locale: fr })
      if (!groups[key]) groups[key] = []
      groups[key].push(w)
    })
    return groups
  }

  const groups = groupByMonth(filtered)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Séances</h1>
          <p className="page-subtitle">
            {workouts.length} entraînement{workouts.length > 1 ? 's' : ''} enregistré{workouts.length > 1 ? 's' : ''}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('new-workout')}>
          + Nouvelle séance
        </button>
      </div>

      <div style={{ marginBottom: 24 }}>
        <input className="form-input"
          placeholder="🔍  Rechercher une séance..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
      </div>

      {loading ? (
        <div style={{ color: 'var(--text-3)', textAlign: 'center', padding: 60 }}>Chargement...</div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div style={{ fontSize: 48, marginBottom: 12 }}>🏋️</div>
          <h3>Aucune séance</h3>
          <p>Commencez par enregistrer votre premier entraînement.</p>
          <button className="btn btn-primary" onClick={() => onNavigate('new-workout')}>
            + Démarrer maintenant
          </button>
        </div>
      ) : (
        Object.entries(groups).map(([month, ws]) => (
          <div key={month} style={{ marginBottom: 32 }}>
            <div style={{
              fontSize: 12, fontWeight: 700, textTransform: 'uppercase',
              letterSpacing: '0.1em', color: 'var(--text-3)', marginBottom: 12,
              display: 'flex', alignItems: 'center', gap: 12
            }}>
              {month}
              <div style={{ flex: 1, height: 1, background: 'var(--border)' }} />
              <span>{ws.length} séance{ws.length > 1 ? 's' : ''}</span>
            </div>
            <div className="workout-list">
              {ws.map(w => {
                const d = new Date(w.date)
                const cats = [...new Set(
                  (w.workout_sets || [])
                    .map(s => s.exercises?.exercise_categories?.name)
                    .filter(Boolean)
                )]
                const totalSets = (w.workout_sets || []).length
                const rpe = w.perceived_effort
                const rpeClass = !rpe ? '' : rpe <= 4 ? 'rpe-low' : rpe <= 6 ? 'rpe-mid' : rpe <= 8 ? 'rpe-high' : 'rpe-max'

                return (
                  <div key={w.id} className="workout-card"
                    onClick={() => onNavigate('workout-detail', w.id)}>
                    <div className="workout-date-box">
                      <div className="workout-date-day">{format(d, 'd')}</div>
                      <div className="workout-date-month">{format(d, 'MMM', { locale: fr })}</div>
                    </div>
                    <div className="workout-info">
                      <div className="workout-title">{w.title}</div>
                      <div className="workout-meta">
                        {w.duration_minutes ? `${w.duration_minutes} min` : ''}
                        {w.duration_minutes && totalSets > 0 ? ' · ' : ''}
                        {totalSets > 0 ? `${totalSets} série${totalSets > 1 ? 's' : ''}` : ''}
                        {cats.length > 0 ? ' · ' + cats.join(', ') : ''}
                      </div>
                      {w.notes && (
                        <div style={{ fontSize: 11, color: 'var(--text-3)', marginTop: 4,
                          whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: 320 }}>
                          {w.notes}
                        </div>
                      )}
                    </div>
                    {rpe && <div className={`rpe-badge ${rpeClass}`} style={{ width: 36, height: 36, fontSize: 14 }}>{rpe}</div>}
                    {w.rating && (
                      <div style={{ color: 'var(--yellow)', fontSize: 14 }}>
                        {'★'.repeat(w.rating)}{'☆'.repeat(5 - w.rating)}
                      </div>
                    )}
                    <button
                      className="btn btn-ghost btn-icon btn-sm"
                      style={{ color: 'var(--red)', opacity: 0.6 }}
                      onClick={e => handleDelete(e, w.id)}
                      disabled={deleting === w.id}
                    >🗑</button>
                  </div>
                )
              })}
            </div>
          </div>
        ))
      )}
    </div>
  )
}