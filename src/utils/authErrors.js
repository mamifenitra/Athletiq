const MESSAGES = [
  ['Invalid login credentials', 'Email ou mot de passe incorrect.'],
  ['Email not confirmed', 'Veuillez confirmer votre adresse e-mail avant de vous connecter.'],
  ['User already registered', 'Un compte existe déjà avec cette adresse e-mail.'],
  ['Password should be at least', 'Le mot de passe doit contenir au moins 6 caractères.'],
  ['Unable to validate email address', 'Adresse e-mail invalide.'],
  ['Email rate limit exceeded', 'Trop de tentatives. Réessayez dans quelques minutes.'],
  ['For security purposes', 'Pour des raisons de sécurité, patientez avant de réessayer.'],
  ['Signup requires a valid password', 'Le mot de passe est invalide.'],
  ['New password should be different from the old password', 'Le nouveau mot de passe doit être différent de l’ancien.'],
  ['Auth session missing', 'Votre session a expiré. Reconnectez-vous.'],
]

export function getAuthErrorMessage(message) {
  if (!message) return ''
  const normalized = message.toLowerCase()
  const match = MESSAGES.find(([pattern]) => normalized.includes(pattern.toLowerCase()))
  return match ? match[1] : message
}
