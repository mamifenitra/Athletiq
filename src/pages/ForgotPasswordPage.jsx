import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'

export default function ForgotPasswordPage() {
  const { resetPassword } = useAuth()
  const [email, setEmail] = useState('')
  const [error, setError] = useState('')
  const [info, setInfo] = useState('')
  const [loading, setLoading] = useState(false)

  const handleSubmit = async (event) => {
    event.preventDefault()
    setError('')
    setInfo('')
    setLoading(true)

    const result = await resetPassword(email)
    if (result.error) {
      setError(result.error)
    } else {
      setInfo('Un e-mail de réinitialisation a été envoyé. Vérifiez votre boîte de réception.')
    }
    setLoading(false)
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">⚡ ATHLÉTIQ</h1>
        <p className="auth-tagline">Réinitialisation du mot de passe</p>

        {error && <div className="error-msg" role="alert">{error}</div>}
        {info && <div className="info-msg" role="status">{info}</div>}

        <form onSubmit={handleSubmit}>
          <div className="form-group">
            <label className="form-label" htmlFor="reset-email">Email</label>
            <input
              id="reset-email"
              className="form-input"
              type="email"
              value={email}
              onChange={event => setEmail(event.target.value)}
              required
            />
          </div>
          <button
            type="submit"
            className="btn btn-primary btn-full"
            disabled={loading}
          >
            {loading ? 'Envoi...' : '→ Envoyer le lien'}
          </button>
        </form>

        <div className="auth-link-row">
          <Link to="/login">← Retour à la connexion</Link>
        </div>
      </div>
    </div>
  )
}
