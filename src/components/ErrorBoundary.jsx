import { Component } from 'react'

export default class ErrorBoundary extends Component {
  state = { error: null }

  static getDerivedStateFromError(error) {
    return { error }
  }

  componentDidCatch(error, info) {
    console.error('Erreur inattendue:', error, info)
  }

  render() {
    if (this.state.error) {
      return (
        <div className="empty-state">
          <h3>Une erreur est survenue</h3>
          <p className="text-muted">Rechargez la page pour réessayer.</p>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => window.location.reload()}
          >
            Recharger
          </button>
        </div>
      )
    }

    return this.props.children
  }
}
