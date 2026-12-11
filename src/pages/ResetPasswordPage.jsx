import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import LoadingScreen from '../components/LoadingScreen'
import { useToast } from '../components/ToastProvider'

export default function ResetPasswordPage() {
  const { user, loading, updatePassword } = useAuth()
  const navigate = useNavigate()
  const showToast = useToast()
  const [password, setPassword] = useState('')
  const [confirm, setConfirm] = useState('')
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  if (loading) return <LoadingScreen />

  if (!user) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <h1 className="auth-logo">⚡ ATHLÉTIQ</h1>
          <p className="auth-tagline">Lien invalide ou expiré</p>
          <p className="text-muted" style={{ fontSize: 13 }}>
            Demandez un nouveau lien de réinitialisation depuis la page de connexion.
          </p>
          <div className="auth-link-row">
            <Link to="/forgot-password">Demander un nouveau lien</Link>
          </div>
        </div>
      </div>
    )
  }

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')

    if (password.length < 6) {
      setError('Le mot de passe doit contenir au moins 6 caractères.')
      return
    }
    if (password !== confirm) {
      setError('Les mots de passe ne correspondent pas.')
      return
    }

    setSubmitting(true)
    const result = await updatePassword(password)
    setSubmitting(false)

    if (result.error) {
      setError(result.error)
      return
    }

    showToast('Mot de passe mis à jour !')
    navigate('/')
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">⚡ ATHLÉTIQ</h1>
        <p className="auth-tagline">Nouveau mot de passe</p>

        {error && <div className="error-msg" role="alert">{error}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="new-password">Nouveau mot de passe</label>
            <input
              id="new-password"
              className="form-input"
              type="password"
              value={password}
              onChange={event => setPassword(event.target.value)}
              required
              minLength={6}
            />
          </div>
          <div className="form-group">
            <label className="form-label" htmlFor="confirm-password">Confirmation</label>
            <input
              id="confirm-password"
              className="form-input"
              type="password"
              value={confirm}
              onChange={event => setConfirm(event.target.value)}
              required
              minLength={6}
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={submitting}
          >
            {submitting ? 'Mise à jour...' : '→ Mettre à jour'}
          </button>
        </form>
      </div>
    </div>
  )
}
