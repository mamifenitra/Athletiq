import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { getAuthErrorMessage } from '../utils/authErrors'

export default function AuthPage() {
  const { signIn, signUp } = useAuth()
  const [tab, setTab] = useState('login')
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [name, setName] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.substring(1))
    const queryParams = new URLSearchParams(window.location.search)
    const description = queryParams.get('auth_error') || hashParams.get('error_description')
    if (description) {
      setError(getAuthErrorMessage(description))
      window.history.replaceState({}, '', window.location.pathname)
    }
  }, [])

  const switchTab = (newTab) => {
    setTab(newTab)
    setError('')
    setInfo('')
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)

    const result = tab === 'login'
      ? await signIn(email, password)
      : await signUp(email, password, name)

    if (result.error) {
      setError(result.error)
    } else if (result.needsConfirmation) {
      setInfo(`Un e-mail de confirmation a été envoyé à ${email}. Vérifiez votre boîte de réception.`)
    }
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">⚡ ATHLÉTIQ</h1>
        <p className="auth-tagline">Suivi d’entraînement et performance</p>

        <div className="auth-tabs">
          <button
            type="button"
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => switchTab('login')}
          >
            Connexion
          </button>
          <button
            type="button"
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => switchTab('register')}
          >
            Inscription
          </button>
        </div>

        {error && <div className="error-msg" role="alert">{error}</div>}
        {info && <div className="info-msg" role="status">{info}</div>}

        <form onSubmit={handleSubmit}>
          {tab === 'register' && (
            <div className="form-group">
              <label className="form-label" htmlFor="name">Nom complet</label>
              <input
                id="name"
                className="form-input"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                required
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label" htmlFor="email">Email</label>
            <input
              id="email"
              className="form-input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="password">Mot de passe</label>
            <input
              id="password"
              className="form-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              required
              minLength={6}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Chargement...' : tab === 'login' ? '→ Se connecter' : '→ Créer le compte'}
          </button>
        </form>

        {tab === 'login' && (
          <div className="auth-link-row">
            <Link to="/forgot-password">Mot de passe oublié ?</Link>
          </div>
        )}
      </div>
    </div>
  )
}
