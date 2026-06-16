import { useState, useEffect } from 'react'
import { useAuth } from '../hooks/useAuth'
import { supabase } from '../lib/supabase'

export default function ProfilePage() {
  const { user, signOut } = useAuth()
  const [profile, setProfile] = useState({})
  const [saving, setSaving] = useState(false)
  const [saved, setSaved] = useState(false)

  useEffect(() => {
    if (!user) return
    supabase.from('profiles').select('*').eq('id', user.id).single()
      .then(({ data }) => { if (data) setProfile(data) })
  }, [user])

  const save = async () => {
    setSaving(true)
    await supabase.from('profiles').upsert({ ...profile, id: user.id })
    setSaving(false)
    setSaved(true)
    setTimeout(() => setSaved(false), 2000)
  }

  const initials = (profile?.full_name || user?.email || '?')
    .split(' ')
    .map(w => w[0])
    .join('')
    .slice(0, 2)
    .toUpperCase()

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
              {profile?.full_name || 'Athlète'}
            </div>
            <div className="text-muted" style={{ fontSize: 12 }}>{user?.email}</div>
          </div>
        </div>

        <div className="form-group">
          <label className="form-label" htmlFor="full_name">Nom complet</label>
          <input
            id="full_name"
            className="form-input"
            value={profile?.full_name || ''}
            onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))}
            placeholder="Jean Dupont"
          />
        </div>
        <div className="form-group">
          <label className="form-label" htmlFor="username">Pseudo</label>
          <input
            id="username"
            className="form-input"
            value={profile?.username || ''}
            onChange={e => setProfile(p => ({ ...p, username: e.target.value }))}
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
              value={profile?.weight_kg || ''}
              onChange={e => setProfile(p => ({ ...p, weight_kg: e.target.value }))}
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
              value={profile?.height_cm || ''}
              onChange={e => setProfile(p => ({ ...p, height_cm: e.target.value }))}
              placeholder="180"
            />
          </div>
        </div>
        <div className="btn-group" style={{ marginTop: 20 }}>
          <button type="button" className="btn btn-primary" onClick={save} disabled={saving}>
            {saved ? '✓ Sauvegardé !' : saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
          <button type="button" className="btn btn-danger" onClick={signOut}>
            Déconnexion
          </button>
        </div>
      </div>
    </div>
  )
}
