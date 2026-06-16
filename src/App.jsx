import { useEffect, useState } from 'react'
import { AuthProvider, useAuth } from './hooks/useAuth'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import WorkoutsList from './pages/WorkoutsList'
import WorkoutDetail from './pages/WorkoutDetail'
import ExercisesPage from './pages/ExercisesPage'
import ProfilePage from './pages/ProfilePage'
import NewWorkout from './pages/NewWorkout'
import './index.css'

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'workouts', label: 'Séances', icon: '⊞' },
  { id: 'exercises', label: 'Exercices', icon: '⊕' },
  { id: 'profile', label: 'Profil', icon: '◎' },
]

const MOBILE_NAV = [
  { id: 'dashboard', label: 'Accueil', icon: '◈' },
  { id: 'workouts', label: 'Séances', icon: '⊞' },
  { id: 'new-workout', label: 'Nouveau', icon: '＋', accent: true },
  { id: 'exercises', label: 'Exos', icon: '⊕' },
  { id: 'profile', label: 'Profil', icon: '◎' },
]

function LoadingScreen() {
  return (
    <div className="loading-screen">
      <div className="loading-spinner" />
      <span className="loading-text">Chargement...</span>
    </div>
  )
}

function AppContent() {
  const { user, loading } = useAuth()
  const [page, setPage] = useState('dashboard')
  const [workoutId, setWorkoutId] = useState(null)
  const [toast, setToast] = useState(null)

  useEffect(() => {
    const hash = window.location.hash
    if (hash.includes('error=access_denied')) {
      const params = new URLSearchParams(hash.substring(1))
      const description = params.get('error_description') || 'Accès refusé'
      window.location.href = `/?auth_error=${encodeURIComponent(description)}`
    }
  }, [])

  const showToast = (message) => {
    setToast(message)
    setTimeout(() => setToast(null), 3000)
  }

  const navigate = (targetPage, id) => {
    setPage(targetPage)
    if (id) setWorkoutId(id)
  }

  if (loading) return <LoadingScreen />
  if (!user) return <AuthPage />

  const renderPage = () => {
    switch (page) {
      case 'dashboard': return <Dashboard onNavigate={navigate} />
      case 'workouts': return <WorkoutsList onNavigate={navigate} />
      case 'new-workout': return (
        <NewWorkout
          onNavigate={navigate}
          onSaved={() => showToast('✓ Séance enregistrée !')}
        />
      )
      case 'workout-detail': return <WorkoutDetail workoutId={workoutId} onNavigate={navigate} />
      case 'exercises': return <ExercisesPage />
      case 'profile': return <ProfilePage />
      default: return <Dashboard onNavigate={navigate} />
    }
  }

  const activeNav = ['dashboard', 'workouts', 'exercises', 'profile'].includes(page)
    ? page
    : 'workouts'

  const isMobileNavActive = (navId) => {
    if (navId === 'workouts') return ['workouts', 'workout-detail'].includes(page)
    return page === navId
  }

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>⚡ ATHLÉTIQ</h1>
          <span>Suivi de performance</span>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(item => (
            <button
              key={item.id}
              type="button"
              className={`nav-item ${activeNav === item.id ? 'active' : ''}`}
              onClick={() => navigate(item.id)}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </button>
          ))}

          <div className="sidebar-divider" />

          <button
            type="button"
            className="nav-item nav-item--accent"
            onClick={() => navigate('new-workout')}
          >
            <span className="nav-icon">＋</span>
            Nouvelle séance
          </button>
        </nav>

        <div className="sidebar-bottom">
          <span className="user-email">{user.email}</span>
        </div>
      </aside>

      <main className="main-content">
        {renderPage()}
      </main>

      <nav className="mobile-nav">
        {MOBILE_NAV.map(item => (
          <button
            key={item.id}
            type="button"
            className={`mobile-nav-item ${item.accent ? 'mobile-nav-item--accent' : ''} ${isMobileNavActive(item.id) ? 'active' : ''}`}
            onClick={() => navigate(item.id)}
          >
            <span className="mobile-nav-icon">{item.icon}</span>
            <span className="mobile-nav-label">{item.label}</span>
          </button>
        ))}
      </nav>

      {toast && <div className="toast" role="status">{toast}</div>}
    </div>
  )
}

export default function App() {
  return (
    <AuthProvider>
      <AppContent />
    </AuthProvider>
  )
}
