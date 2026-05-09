import { useState } from 'react';
import { useAuth } from '../hooks/useAuth';
// import { set } from 'date-fns';

export const AuthPage = () => {
    const { signIn, signUp } = useAuth();
    const [ tab, setTab ] = useState('login');
    const [email, setEmail] = useState('');
    const [ password, setPassword] = useState('');
    const [ name, setName ] = useState('');
    const [ error, setError ] = useState('');
    const [ loading, setLoading ] = useState(false);

    const handle = async (e) => {
        e.preventDefault();
        setError('error');
        setLoading(true);
        const { error } = tab === 'login'
         ? await signIn(email, password) 
         : await signUp(email, password, name);
        if (error) setError(error.message);
        setLoading(false);
    }

    return(
        <div className="auth-page">
      <div className="auth-card">
        <h1 className="auth-logo">⚡ ATHLÉTIQ</h1>
        <div className="auth-tagline">Suivi d'entraînement et performance</div>

        <div className="auth-tabs">
          <button
            className={`auth-tab ${tab === 'login' ? 'active' : ''}`}
            onClick={() => setTab('login')}
          >Connexion</button>
          <button
            className={`auth-tab ${tab === 'register' ? 'active' : ''}`}
            onClick={() => setTab('register')}
          >Inscription</button>
        </div>

        {error && <div className="error-msg">{error}</div>}

        <form onSubmit={handle}>
          {tab === 'register' && (
            <div className="form-group">
              <label className="form-label">Nom complet</label>
              <input
                className="form-input"
                type="text"
                value={name}
                onChange={e => setName(e.target.value)}
                placeholder="Peter Parker"
                required
              />
            </div>
          )}
          <div className="form-group">
            <label className="form-label">Email</label>
            <input
              className="form-input"
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="Peter@gmail.com"
              required
            />
          </div>
          <div className="form-group">
            <label className="form-label">Mot de passe</label>
            <input
              className="form-input"
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <button
            className="btn btn-primary"
            style={{ width: '100%', justifyContent: 'center', marginTop: 8 }}
            disabled={loading}
          >
            {loading ? 'Chargement...' : tab === 'login' ? '→ Se connecter' : '→ Créer le compte'}
          </button>
        </form>
      </div>
    </div>
    )
}

export default AuthPage;