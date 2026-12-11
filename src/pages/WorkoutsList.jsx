import { useState } from 'react'
import { useWorkouts } from '../hooks/useWorkouts'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { getRpeClass, getWorkoutCategories, StarRating } from '../utils/workoutHelpers'
import { formatWorkoutDate, parseWorkoutDate } from '../utils/dateHelpers'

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
      const key = formatWorkoutDate(w.date, 'MMMM yyyy')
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
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('new-workout')}>
          + Nouvelle séance
        </button>
      </div>

      <div className="search-bar">
        <input
          className="form-input"
          placeholder="Rechercher une séance..."
          value={filter}
          onChange={e => setFilter(e.target.value)}
        />
      </div>

      {loading ? (
        <div className="empty-state">
          <div className="loading-spinner" />
          <p style={{ marginTop: 16 }}>Chargement...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏋️</div>
          <h3>Aucune séance</h3>
          <p>Commencez par enregistrer votre premier entraînement.</p>
          <button type="button" className="btn btn-primary" onClick={() => onNavigate('new-workout')}>
            + Démarrer maintenant
          </button>
        </div>
      ) : (
        Object.entries(groups).map(([month, ws]) => (
          <div key={month} className="month-group">
            <div className="month-divider">
              <span>{month}</span>
              <span className="month-divider-line" />
              <span>{ws.length} séance{ws.length > 1 ? 's' : ''}</span>
            </div>
            <div className="workout-list">
              {ws.map(w => {
                const d = parseWorkoutDate(w.date)
                const cats = getWorkoutCategories(w.workout_sets)
                const totalSets = (w.workout_sets || []).length
                const rpe = w.perceived_effort

                return (
                  <div
                    key={w.id}
                    className="workout-card"
                    onClick={() => onNavigate('workout-detail', w.id)}
                    role="button"
                    tabIndex={0}
                    onKeyDown={e => e.key === 'Enter' && onNavigate('workout-detail', w.id)}
                  >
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
                        {cats.length > 0 ? ` · ${cats.join(', ')}` : ''}
                      </div>
                      {w.notes && <div className="workout-notes-preview">{w.notes}</div>}
                    </div>
                    {rpe && (
                      <div className={`rpe-badge rpe-badge--sm ${getRpeClass(rpe)}`}>{rpe}</div>
                    )}
                    <StarRating rating={w.rating} size="sm" />
                    <button
                      type="button"
                      className="btn btn-ghost btn-icon btn-sm"
                      style={{ color: 'var(--red)', opacity: 0.6 }}
                      onClick={e => handleDelete(e, w.id)}
                      disabled={deleting === w.id}
                      aria-label="Supprimer la séance"
                    >
                      🗑
                    </button>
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
