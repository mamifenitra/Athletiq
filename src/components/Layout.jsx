import { NavLink, Outlet } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

const NAV = [
  { to: '/', label: 'Dashboard', icon: '◈', end: true },
  { to: '/workouts', label: 'Séances', icon: '⊞' },
  { to: '/exercises', label: 'Exercices', icon: '⊕' },
  { to: '/profile', label: 'Profil', icon: '◎' },
]

const MOBILE_NAV = [
  { to: '/', label: 'Accueil', icon: '◈', end: true },
  { to: '/workouts', label: 'Séances', icon: '⊞' },
  { to: '/workouts/new', label: 'Nouveau', icon: '＋', accent: true },
  { to: '/exercises', label: 'Exos', icon: '⊕' },
  { to: '/profile', label: 'Profil', icon: '◎' },
]

const navClass = ({ isActive }) => `nav-item ${isActive ? 'active' : ''}`
const mobileNavClass = item => ({ isActive }) =>
  `mobile-nav-item ${item.accent ? 'mobile-nav-item--accent' : ''} ${isActive ? 'active' : ''}`

export default function Layout() {
  const { user } = useAuth()

  return (
    <div className="app-layout">
      <aside className="sidebar">
        <div className="sidebar-logo">
          <h1>⚡ ATHLÉTIQ</h1>
          <span>Suivi de performance</span>
        </div>

        <nav className="sidebar-nav">
          {NAV.map(item => (
            <NavLink key={item.to} to={item.to} end={item.end} className={navClass}>
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}

          <div className="sidebar-divider" />

          <NavLink to="/workouts/new" className="nav-item nav-item--accent">
            <span className="nav-icon">＋</span>
            Nouvelle séance
          </NavLink>
        </nav>

        <div className="sidebar-bottom">
          <span className="user-email">{user?.email}</span>
        </div>
      </aside>

      <main className="main-content">
        <Outlet />
      </main>

      <nav className="mobile-nav">
        {MOBILE_NAV.map(item => (
          <NavLink key={item.to} to={item.to} end={item.end} className={mobileNavClass(item)}>
            <span className="mobile-nav-icon">{item.icon}</span>
            <span className="mobile-nav-label">{item.label}</span>
          </NavLink>
        ))}
      </nav>
    </div>
  )
}
