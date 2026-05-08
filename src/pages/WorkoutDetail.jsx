import { useWorkouts } from '../hooks/useWorkouts'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function WorkoutDetail({ workoutId, onNavigate }) {
  const { workouts } = useWorkouts()
  const workout = workouts.find(w => w.id === workoutId)

  if (!workout) return (
    <div className="empty-state">
      <h3>Séance introuvable</h3>
      <button className="btn btn-secondary" onClick={() => onNavigate('workouts')}>← Retour</button>
    </div>
  )

  const byExercise = {}
  ;(workout.workout_sets || []).forEach(s => {
    const key = s.exercise_id
    if (!byExercise[key]) byExercise[key] = { exercise: s.exercises, sets: [] }
    byExercise[key].sets.push(s)
  })

  const rpe = workout.perceived_effort
  const rpeClass = !rpe ? '' : rpe <= 4 ? 'rpe-low' : rpe <= 6 ? 'rpe-mid' : rpe <= 8 ? 'rpe-high' : 'rpe-max'

  return (
    <div>
      <div className="page-header">
        <div>
          <button className="btn btn-ghost btn-sm"
            onClick={() => onNavigate('workouts')}
            style={{ marginBottom: 8, paddingLeft: 0 }}>← Retour</button>
          <h1 className="page-title">{workout.title}</h1>
          <p className="page-subtitle">
            {format(new Date(workout.date), "EEEE d MMMM yyyy", { locale: fr })}
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: 24 }}>
        <div style={{ display: 'flex', gap: 32, flexWrap: 'wrap' }}>
          {workout.duration_minutes && (
            <div>
              <div className="stat-label">Durée</div>
              <div style={{ fontFamily: 'Barlow Condensed', fontSize: 32, fontWeight: 900 }}>
                {workout.duration_minutes}
                <span style={{ fontSize: 14, color: 'var(--text-2)', marginLeft: 4 }}>min</span>
              </div>
            </div>
          )}
          {rpe && (
            <div>
              <div className="stat-label">RPE</div>
              <div className={`rpe-badge ${rpeClass}`} style={{ marginTop: 4 }}>{rpe}</div>
            </div>
          )}
          {workout.rating && (
            <div>
              <div className="stat-label">Satisfaction</div>
              <div style={{ fontSize: 24, marginTop: 4 }}>
                {'★'.repeat(workout.rating)}{'☆'.repeat(5 - workout.rating)}
              </div>
            </div>
          )}
          <div>
            <div className="stat-label">Séries totales</div>
            <div style={{ fontFamily: 'Barlow Condensed', fontSize: 32, fontWeight: 900 }}>
              {workout.workout_sets?.length || 0}
            </div>
          </div>
        </div>
        {workout.notes && (
          <div style={{ marginTop: 16, paddingTop: 16, borderTop: '1px solid var(--border)',
            fontSize: 14, color: 'var(--text-2)', fontStyle: 'italic' }}>
            "{workout.notes}"
          </div>
        )}
      </div>

      {Object.values(byExercise).length === 0 ? (
        <div className="empty-state"><h3>Aucun exercice enregistré</h3></div>
      ) : (
        Object.values(byExercise).map(({ exercise, sets }) => (
          <div key={exercise?.id} className="card" style={{ marginBottom: 16 }}>
            <div className="card-header">
              <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
                <span style={{ fontSize: 24 }}>{exercise?.exercise_categories?.icon || '🏋️'}</span>
                <div>
                  <div style={{ fontFamily: 'Barlow Condensed', fontWeight: 700,
                    fontSize: 20, textTransform: 'uppercase' }}>{exercise?.name}</div>
                  <div style={{ fontSize: 11, color: 'var(--text-3)' }}>
                    {exercise?.exercise_categories?.name} · {sets.length} série{sets.length > 1 ? 's' : ''}
                  </div>
                </div>
              </div>
            </div>
            <table className="sets-table">
              <thead>
                <tr>
                  <th>#</th>
                  {sets.some(s => s.reps) && <th>Reps</th>}
                  {sets.some(s => s.weight_kg) && <th>Poids</th>}
                  {sets.some(s => s.height_cm) && <th>Hauteur</th>}
                  {sets.some(s => s.rest_seconds) && <th>Repos</th>}
                </tr>
              </thead>
              <tbody>
                {sets.map(s => (
                  <tr key={s.id}>
                    <td style={{ color: 'var(--text-3)', textAlign: 'center' }}>{s.set_number}</td>
                    {sets.some(x => x.reps) && <td>{s.reps ? `${s.reps} reps` : '—'}</td>}
                    {sets.some(x => x.weight_kg) && <td>{s.weight_kg ? `${s.weight_kg} kg` : '—'}</td>}
                    {sets.some(x => x.height_cm) && <td style={{ color: 'var(--accent)' }}>{s.height_cm ? `${s.height_cm} cm` : '—'}</td>}
                    {sets.some(x => x.rest_seconds) && <td style={{ color: 'var(--text-2)' }}>{s.rest_seconds ? `${s.rest_seconds}s` : '—'}</td>}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))
      )}
    </div>
  )
}