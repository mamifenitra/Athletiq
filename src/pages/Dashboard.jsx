import { Link } from 'react-router-dom'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'
import { useRecentWorkouts, useStats } from '../hooks/useWorkoutQueries'
import WorkoutCard from '../components/WorkoutCard'

export default function Dashboard() {
  const { data: recent = [], isLoading, error, refetch } = useRecentWorkouts(5)
  const { stats, loading: statsLoading, error: statsError, refetch: refetchStats } = useStats(30)

  const categoryTotal = stats?.byCategory
    ? Object.values(stats.byCategory).reduce((total, count) => total + count, 0)
    : 0

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            {format(new Date(), 'EEEE d MMMM yyyy', { locale: fr })}
          </p>
        </div>
        <Link to="/workouts/new" className="btn btn-primary">
          + Nouvel entraînement
        </Link>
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

      {statsError && (
        <div className="error-msg" role="alert">
          Impossible de charger les statistiques.
          <button type="button" className="btn btn-ghost btn-sm" onClick={() => refetchStats()}>
            Réessayer
          </button>
        </div>
      )}

      <div className="grid-2 card--spaced-lg">
        <div className="card">
          <div className="card-header">
            <div className="card-title">Sessions par semaine</div>
          </div>
          {stats?.weeklyVolume ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={stats.weeklyVolume} barSize={32}>
                <XAxis dataKey="week" tick={{ fill: '#606060', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#606060', fontSize: 11 }} axisLine={false} tickLine={false} allowDecimals={false} />
                <Tooltip
                  contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 4, fontSize: 12 }}
                  cursor={{ fill: 'rgba(255,255,255,0.03)' }}
                />
                <Bar dataKey="sessions" fill="#3b82f6" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div className="chart-placeholder">
              {statsLoading ? 'Chargement...' : 'Pas encore de données'}
            </div>
          )}
        </div>

        <div className="card">
          <div className="card-header">
            <div className="card-title">Par catégorie</div>
          </div>
          {stats?.byCategory && Object.keys(stats.byCategory).length > 0 ? (
            <div>
              {Object.entries(stats.byCategory).slice(0, 5).map(([category, count]) => {
                const percentage = categoryTotal ? Math.round((count / categoryTotal) * 100) : 0
                return (
                  <div key={category} className="category-row">
                    <div className="category-row-header">
                      <span>{category}</span>
                      <span className="text-muted">{percentage}%</span>
                    </div>
                    <div className="progress-bar">
                      <div
                        className="progress-fill"
                        style={{
                          width: `${percentage}%`,
                          background: stats.categoryColors?.[category] || 'var(--accent)',
                        }}
                      />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <p className="text-muted" style={{ fontSize: 13 }}>
              {statsLoading ? 'Chargement...' : 'Pas encore de données'}
            </p>
          )}
        </div>
      </div>

      <div className="card">
        <div className="card-header">
          <div className="card-title">Dernières séances</div>
          <Link to="/workouts" className="btn btn-ghost btn-sm">
            Voir tout →
          </Link>
        </div>

        {isLoading ? (
          <p className="text-muted" style={{ fontSize: 13, padding: '20px 0' }}>Chargement...</p>
        ) : error ? (
          <div className="empty-state empty-state--compact">
            <h3>Impossible de charger les séances</h3>
            <button type="button" className="btn btn-secondary" onClick={() => refetch()}>
              Réessayer
            </button>
          </div>
        ) : recent.length === 0 ? (
          <div className="empty-state empty-state--compact">
            <h3>Aucune séance</h3>
            <p>Commencez par enregistrer votre premier entraînement.</p>
            <Link to="/workouts/new" className="btn btn-primary">
              + Démarrer une séance
            </Link>
          </div>
        ) : (
          <div className="workout-list">
            {recent.map(workout => (
              <WorkoutCard key={workout.id} workout={workout} />
            ))}
          </div>
        )}
      </div>
    </div>
  )
}
