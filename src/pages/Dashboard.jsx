import { useWorkouts, useStats } from '../hooks/useWorkouts'
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from 'recharts'
import { format } from 'date-fns'
import { fr } from 'date-fns/locale'

export default function Dashboard({ onNavigate }) {
  const { workouts, loading } = useWorkouts()
  const stats = useStats()
  const recent = workouts.slice(0, 5)

  const categoryColors = {
    'Pliométrie': '#FF6B35', 'Force': '#4ECDC4',
    'Cardio': '#45B7D1', 'HIIT': '#FF4757',
    'Souplesse': '#96CEB4',
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Dashboard</h1>
          <p className="page-subtitle">
            {format(new Date(), "EEEE d MMMM yyyy", { locale: fr })}
          </p>
        </div>
        <button className="btn btn-primary" onClick={() => onNavigate('new-workout')}>
          + Nouvel entraînement
        </button>
      </div>

      {/* Stat cards */}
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
          <div className="stat-value">{stats?.avgRating ?? '—'}<span className="stat-unit">/5</span></div>
          <div className="stat-trend">sur 5 étoiles</div>
        </div>
        <div className="stat-card purple">
          <div className="stat-label">Cette semaine</div>
          <div className="stat-value">{stats?.weeklyVolume?.[3]?.sessions ?? '—'}</div>
          <div className="stat-trend">sessions</div>
        </div>
      </div>

      <div className="grid-2" style={{ gap: 16, marginBottom: 24 }}>
        {/* Graphique sessions */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Sessions par semaine</div>
          </div>
          {stats?.weeklyVolume ? (
            <ResponsiveContainer width="100%" height={160}>
              <BarChart data={stats.weeklyVolume} barSize={32}>
                <XAxis dataKey="week" tick={{ fill: '#606060', fontSize: 11 }} axisLine={false} tickLine={false} />
                <YAxis tick={{ fill: '#606060', fontSize: 11 }} axisLine={false} tickLine={false} />
                <Tooltip contentStyle={{ background: '#1a1a1a', border: '1px solid #2a2a2a', borderRadius: 4, fontSize: 12 }} cursor={{ fill: 'rgba(255,255,255,0.03)' }} />
                <Bar dataKey="sessions" fill="#FF6B35" radius={[2, 2, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          ) : (
            <div style={{ height: 160, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--text-3)' }}>
              Chargement...
            </div>
          )}
        </div>

        {/* Répartition catégories */}
        <div className="card">
          <div className="card-header">
            <div className="card-title">Par catégorie</div>
          </div>
          {stats?.byCategory && Object.keys(stats.byCategory).length > 0 ? (
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
              {Object.entries(stats.byCategory).slice(0, 5).map(([cat, count]) => {
                const total = Object.values(stats.byCategory).reduce((a, b) => a + b, 0)
                const pct = Math.round((count / total) * 100)
                return (
                  <div key={cat}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, marginBottom: 4 }}>
                      <span>{cat}</span>
                      <span style={{ color: 'var(--text-2)' }}>{pct}%</span>
                    </div>
                    <div className="progress-bar">
                      <div className="progress-fill" style={{ width: `${pct}%`, background: categoryColors[cat] || 'var(--accent)' }} />
                    </div>
                  </div>
                )
              })}
            </div>
          ) : (
            <div style={{ color: 'var(--text-3)', fontSize: 13 }}>Pas encore de données</div>
          )}
        </div>
      </div>

      {/* Dernières séances */}
      <div className="card">
        <div className="card-header">
          <div className="card-title">Dernières séances</div>
          <button className="btn btn-ghost btn-sm" onClick={() => onNavigate('workouts')}>
            Voir tout →
          </button>
        </div>
        {loading ? (
          <div style={{ color: 'var(--text-3)', fontSize: 13, padding: '20px 0' }}>Chargement...</div>
        ) : recent.length === 0 ? (
          <div className="empty-state" style={{ padding: '40px 0' }}>
            <h3>Aucune séance</h3>
            <p>Commencez par enregistrer votre premier entraînement.</p>
            <button className="btn btn-primary" onClick={() => onNavigate('new-workout')}>
              + Démarrer une séance
            </button>
          </div>
        ) : (
          <div className="workout-list">
            {recent.map(w => {
              const d = new Date(w.date)
              const cats = [...new Set(
                (w.workout_sets || [])
                  .map(s => s.exercises?.exercise_categories?.name)
                  .filter(Boolean)
              )]
              const rpe = w.perceived_effort
              const rpeClass = !rpe ? '' : rpe <= 4 ? 'rpe-low' : rpe <= 6 ? 'rpe-mid' : rpe <= 8 ? 'rpe-high' : 'rpe-max'
              return (
                <div key={w.id} className="workout-card" onClick={() => onNavigate('workout-detail', w.id)}>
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
                  {rpe && <div className={`rpe-badge ${rpeClass}`} style={{ width: 36, height: 36, fontSize: 14 }}>{rpe}</div>}
                  {w.rating && (
                    <div style={{ color: 'var(--yellow)', fontSize: 16 }}>
                      {'★'.repeat(w.rating)}{'☆'.repeat(5 - w.rating)}
                    </div>
                  )}
                </div>
              )
            })}
          </div>
        )}
      </div>
    </div>
  )
}