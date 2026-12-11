import { useEffect, useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../hooks/useAuth'
import { useProfile, useUpdateProfile } from '../hooks/useWorkoutQueries'
import { useToast } from '../components/ToastProvider'

export default function ProfilePage() {
  const navigate = useNavigate()
  const showToast = useToast()
  const { user, signOut } = useAuth()
  const { profile, loading, error, refetch } = useProfile()
  const updateProfile = useUpdateProfile()
  const [form, setForm] = useState({})

  useEffect(() => {
    if (profile) setForm(profile)
  }, [profile])

  const save = async () => {
    try {
      await updateProfile.mutateAsync(form)
      showToast('Profil sauvegardé !')
    } catch (saveError) {
      showToast(saveError.message || 'Sauvegarde impossible.', 'error')
    }
  }

  const handleSignOut = async () => {
    const result = await signOut()
    if (result.error) {
      showToast(result.error, 'error')
      return
    }
    navigate('/login')
  }

  const initials = (form.full_name || user?.email || '?')
    .split(' ')
    .map(word => word[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

  if (loading) {
    return (
      <div className="empty-state">
        <div className="loading-spinner" />
        <p style={{ marginTop: 16 }}>Chargement...</p>
      </div>
    )
  }

  if (error) {
    return (
      <div className="empty-state">
        <h3>Impossible de charger le profil</h3>
        <button type="button" className="btn btn-secondary" onClick={() => refetch()}>
          Réessayer
        </button>
      </div>
    )
  }

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profil</h1>
          <p className="page-subtitle">{user?.email}</p>
        </div>
      </div>

      <div className="card profile-card">
        <div style={{ display: 'flex', alignItems: 'center', gap: 16, marginBottom: 24 }}>
          <div style={{
            width: 56, height: 56, borderRadius: '50%',
            background: 'var(--accent-dim)', border: '2px solid var(--accent)',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'Barlow Condensed', fontSize: 20, fontWeight: 900, color: 'var(--accent)',
          }}>
            {initials}
          </div>
          <div>
            <div style={{ fontFamily: 'Barlow Condensed', fontSize: 20, fontWeight: 700, textTransform: 'uppercase' }}>
              {form.full_name || 'Athlète'}
            </div>
            <div className="text-muted" style={{ fontSize: 12 }}>{user?.email}</div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="full_name">Nom complet</label>
          <input
            id="full_name"
            className="form-input"
            value={form.full_name || ''}
            onChange={event => setForm(current => ({ ...current, full_name: event.target.value }))}
            placeholder="Jean Dupont"
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="username">Pseudo</label>
          <input
            id="username"
            className="form-input"
            value={form.username || ''}
            onChange={event => setForm(current => ({ ...current, username: event.target.value }))}
            placeholder="@athlete"
          />
        </div>
        <div className="grid-2">
          <div className="form-group form-group--flush">
            <label className="form-label" htmlFor="weight">Poids (kg)</label>
            <input
              id="weight"
              className="form-input"
              type="number"
              step="0.1"
              value={form.weight_kg || ''}
              onChange={event => setForm(current => ({ ...current, weight_kg: event.target.value }))}
              placeholder="75"
            />
          </div>
          <div className="form-group form-group--flush">
            <label className="form-label" htmlFor="height">Taille (cm)</label>
            <input
              id="height"
              className="form-input"
              type="number"
              step="0.5"
              value={form.height_cm || ''}
              onChange={event => setForm(current => ({ ...current, height_cm: event.target.value }))}
              placeholder="180"
            />
          </div>
        </div>
        <div className="btn-group" style={{ marginTop: 20 }}>
          <button
            type="button"
            className="btn btn-primary"
            onClick={save}
            disabled={updateProfile.isPending}
          >
            {updateProfile.isPending ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
          <button type="button" className="btn btn-danger" onClick={handleSignOut}>
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  )
}
