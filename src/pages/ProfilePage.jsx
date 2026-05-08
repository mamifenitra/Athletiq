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

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Profil</h1>
          <p className="page-subtitle">{user?.email}</p>
        </div>
      </div>

      <div className="card" style={{ maxWidth: 480 }}>
        <div className="form-group">
          <label className="form-label">Nom complet</label>
          <input className="form-input"
            value={profile?.full_name || ''}
            onChange={e => setProfile(p => ({ ...p, full_name: e.target.value }))}
            placeholder="Jean Dupont"
          />
        </div>
        <div className="form-group">
          <label className="form-label">Pseudo</label>
          <input className="form-input"
            value={profile?.username || ''}
            onChange={e => setProfile(p => ({ ...p, username: e.target.value }))}
            placeholder="@athlete"
          />
        </div>
        <div className="grid-2">
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Poids (kg)</label>
            <input className="form-input" type="number" step="0.1"
              value={profile?.weight_kg || ''}
              onChange={e => setProfile(p => ({ ...p, weight_kg: e.target.value }))}
              placeholder="75"
            />
          </div>
          <div className="form-group" style={{ marginBottom: 0 }}>
            <label className="form-label">Taille (cm)</label>
            <input className="form-input" type="number" step="0.5"
              value={profile?.height_cm || ''}
              onChange={e => setProfile(p => ({ ...p, height_cm: e.target.value }))}
              placeholder="180"
            />
          </div>
        </div>
        <div style={{ display: 'flex', gap: 10, marginTop: 20 }}>
          <button className="btn btn-primary" onClick={save} disabled={saving}>
            {saved ? '✓ Sauvegardé !' : saving ? 'Sauvegarde...' : 'Sauvegarder'}
          </button>
          <button className="btn btn-danger" onClick={signOut}>Déconnexion</button>
        </div>
      </div>
    </div>
  )
}