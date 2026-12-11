import { createContext, useContext, useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { getAuthErrorMessage } from '../utils/authErrors'

const AuthContext = createContext({})

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null)
      setLoading(false)
    })

    const { data: { subscription } } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        setUser(session?.user ?? null)
      }
    )

    return () => subscription.unsubscribe()
  }, [])

  const signUp = async (email, password, fullname) => {
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: { data: { full_name: fullname } },
      })
      if (error) throw error
      return {
        user: data.user,
        session: data.session,
        needsConfirmation: !data.session,
        error: null,
      }
    } catch (error) {
      console.error("Erreur lors de l'inscription:", error.message)
      return { user: null, session: null, needsConfirmation: false, error: getAuthErrorMessage(error.message) }
    }
  }

  const signIn = async (email, password) => {
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password })
      if (error) throw error
      return { user: data.user, session: data.session, needsConfirmation: false, error: null }
    } catch (error) {
      console.error('Erreur lors de la connexion:', error.message)
      return { user: null, session: null, needsConfirmation: false, error: getAuthErrorMessage(error.message) }
    }
  }

  const signOut = async () => {
    try {
      const { error } = await supabase.auth.signOut()
      if (error) throw error
      return { error: null }
    } catch (error) {
      console.error('Erreur lors de la déconnexion:', error.message)
      return { error: getAuthErrorMessage(error.message) }
    }
  }

  const resetPassword = async (email) => {
    try {
      const { error } = await supabase.auth.resetPasswordForEmail(email, {
        redirectTo: `${window.location.origin}/reset-password`,
      })
      if (error) throw error
      return { error: null }
    } catch (error) {
      console.error("Erreur lors de l'envoi du lien:", error.message)
      return { error: getAuthErrorMessage(error.message) }
    }
  }

  const updatePassword = async (password) => {
    try {
      const { error } = await supabase.auth.updateUser({ password })
      if (error) throw error
      return { error: null }
    } catch (error) {
      console.error('Erreur lors de la mise à jour du mot de passe:', error.message)
      return { error: getAuthErrorMessage(error.message) }
    }
  }

  return (
    <AuthContext.Provider value={{
      user,
      loading,
      signUp,
      signIn,
      signOut,
      resetPassword,
      updatePassword,
    }}>
      {children}
    </AuthContext.Provider>
  )
}

export const useAuth = () => useContext(AuthContext)
