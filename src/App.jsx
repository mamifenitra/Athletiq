import { useEffect, useState } from 'react';
import { AuthProvider, useAuth } from './hooks/useAuth';
import AuthPage from './pages/AuthPage';
import Dashboard from './pages/Dashboard';
import WorkoutsList from './pages/WorkoutsList';
import WorkoutDetail from './pages/WorkoutDetail';
import ExercisesPage from './pages/ExercisesPage';
import ProfilePage from './pages/ProfilePage';
import NewWorkout from './pages/NewWorkout';
import "./index.css";

const NAV = [
  { id: 'dashboard', label: 'Dashboard', icon: '◈' },
  { id: 'workouts', label: 'Séances', icon: '⊞' },
  { id: 'exercises', label: 'Exercices', icon: '⊕' },
  { id: 'profile', label: 'Profil', icon: '◎' },
]

function AppContent() {
  const { user, loading } = useAuth();
  const [ Page, setPage ] = useState('dashboard');
  const [ workoutId, setWorkoutId ] = useState(null);
  const [ toast, setToast ] = useState(null);

  useEffect(() => {
  const hash = window.location.hash;
  if (hash.includes('error = access_denied')) {
    const params = new URLSearchParams(hash.substring(1));
    const description = params.get('error_description') || 'Accès refusé';
    console.error('Auth Error:', description);

    window.location.href = '/?auth_error=' + description;
  }
}, [])

  const showToast = (message) => {
    setToast(message);
    setTimeout(() => setToast(null), 3000);
  }

  const navigate = (p, id) => {
    setPage(p);
    if (id) setWorkoutId(id);
  }

  if (loading) return (
    <div style={{
      display: 'flex', alignItems: 'center', justifyContent: 'center',
      height: '100vh', color: 'var(--text-3)',
      fontFamily: 'Barlow Condensed', fontSize: 24, letterSpacing: '0.2em'
    }}>
      CHARGEMENT...
    </div>
  )

  if (!user) return <AuthPage />

   const renderPage = () => {
    switch (Page) {
      case 'dashboard':      return <Dashboard onNavigate={navigate} />
      case 'workouts':       return <WorkoutsList onNavigate={navigate} />
      case 'new-workout':    return <NewWorkout onNavigate={navigate} onSaved={() => showToast('✓ Séance enregistrée !')} />
      case 'workout-detail': return <WorkoutDetail workoutId={workoutId} onNavigate={navigate} />
      case 'exercises':      return <ExercisesPage />
      case 'profile':        return <ProfilePage />
      default:               return <Dashboard onNavigate={navigate} />
    }
  }

  const activeNav = ['dashboard','workouts','exercises','profile'].includes(Page) ? Page : 'workouts';

  return (
    <div className="app-layout">
      {/* Sidebar */}
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>⚡ ATHLÉTIQ</h1>
          <span>Suivi de performance</span>
        </div>
        <nav className="sidebar-nav">
          {NAV.map(n => (
            <button key={n.id}
              className={`nav-item ${activeNav === n.id ? 'active' : ''}`}
              onClick={() => navigate(n.id)}
            >
              <span style={{ fontSize: 18, width: 24, textAlign: 'center' }}>{n.icon}</span>
              {n.label}
            </button>
          ))}
          <div style={{ margin: '16px 20px', height: 1, background: 'var(--border)' }} />
          <button className="nav-item" onClick={() => navigate('new-workout')}
            style={{ color: 'var(--accent)' }}>
            <span style={{ fontSize: 18, width: 24, textAlign: 'center' }}>＋</span>
            Nouvelle séance
          </button>
        </nav>
        <div className="sidebar-bottom">
          <div style={{ fontSize: 12, color: 'var(--text-3)' }}>{user.email}</div>
        </div>
      </aside>

      {/* Contenu principal */}
      <main className="main-content">
        {renderPage()}
      </main>

      {/* Notification toast */}
      {toast && <div className="toast">{toast}</div>}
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