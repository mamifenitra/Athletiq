import { useWorkouts, useStats } from '../hooks/useWorkouts'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { getRpeClass, getWorkoutCategories, StarRating } from '../utils/workoutHelpers'
import { parseWorkoutDate } from '../utils/dateHelpers'

const CATEGORY_COLORS = {
  'Pliométrie': '#3b82f6',
  'Force': '#4ECDC4',
  'Cardio': '#45B7D1',
  'HIIT': '#FF4757',
  'Souplesse': '#96CEB4',
}

export default function Dashboard({ onNavigate }) {
  const { workouts, loading } = useWorkouts()
  const stats = useStats()
  const recent = workouts.slice(0, 5)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            {format(new Date(), 'EEEE d MMMM yyyy', { locale: fr })}
          </p>
        </div>
        <button type="button" className="btn btn-primary" onClick={() => onNavigate('new-workout')}>
          + Nouvel entraînement
        </button>
      </div>

      <div className="stats-grid">
        <div className="stat-card">
          <div className="stat-label">Sessions / 30j</div>
          <div className="stat-value">{stats?.totalWorkouts ?? '—'}</div>
          <div className="stat-trend">entraînements</div>
        </div>
        <div className="stat-card green">
          <div className="stat-label">Volume total</div>
          <div className="stat-value">
            {stats ? Math.round(stats.totalDuration / 60) : '—'}
            <span className="stat-unit">h</span>
          </div>
          <div className="stat-trend">{stats?.totalDuration ?? 0} minutes</div>
        </div>
        <div className="stat-card blue">
          <div className="stat-label">Satisfaction moy.</div>
          <div className="stat-value">
            {stats?.avgRating ?? '—'}
            <span className="stat-unit">/5</span>
          </div>
          <div className="stat-trend">sur 5 étoiles</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Cette semaine</div>
          <div className="stat-value">{stats?.weeklyVolume?.[3]?.sessions ?? '—'}</div>
          <div className="stat-trend">sessions</div>
        </div>
      </div>

      <div className="grid-2 card--spaced-lg">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Sessions par semaine</div>
          </div>
          {stats?.weeklyVolume ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={stats.weeklyVolume} barSize={32}>
                <XAxis dataKey="week" tick={{ fill: '#606060', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#606060', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip
                  contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 4, fontSize: 12 }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="sessions" fill="#3b82f6" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-placeholder">Chargement...</div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Par catégorie</div>
          </div>
          {stats?.byCategory && Object.keys(stats.byCategory).length > 0 ? (
            <div>
              {Object.entries(stats.byCategory).slice(0, 5).map(([cat, count]) => {
                const total = Object.values(stats.byCategory).reduce((a, b) => a + b, 0)
                const pct = Math.round((count / total) * 100)
                return (
                  <div key={cat} className="category-row">
                    <div className="category-row-header">
                      <span>{cat}</span>
                      <span className="text-muted">{pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{ width: `${pct}%`, background: CATEGORY_COLORS[cat] || 'var(--accent)' }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-muted" style={{ fontSize: 13 }}>Pas encore de données</p>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Dernières séances</div>
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => onNavigate('workouts')}>
            Voir tout →
          </button>
        </div>

        {loading ? (
          <p className="text-muted" style={{ fontSize: 13, padding: '20px 0' }}>Chargement...</p>
        ) : recent.length === 0 ? (
          <div className="empty-state empty-state--compact">
            <h3>Aucune séance</h3>
            <p>Commencez par enregistrer votre premier entraînement.</p>
            <button type="button" className="btn btn-primary" onClick={() => onNavigate('new-workout')}>
              + Démarrer une séance
            </button>
          </div>
        ) : (
          <div className="workout-list">
            {recent.map(w => {
              const d = parseWorkoutDate(w.date)
              const cats = getWorkoutCategories(w.workout_sets)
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
                      {w.duration_minutes && `${w.duration_minutes} min`}
                      {w.duration_minutes && cats.length > 0 && ' · '}
                      {cats.join(', ')}
                    </div>
                  </div>
                  {rpe && (
                    <div className={`rpe-badge rpe-badge--sm ${getRpeClass(rpe)}`}>{rpe}</div>
                  )}
                  <StarRating rating={w.rating} size="md" />
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}
