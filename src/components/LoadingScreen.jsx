export default function LoadingScreen({ label = 'Chargement...' }) {
  return (
    <div className="loading-screen">
      <div className="loading-spinner" />
      <span className="loading-text">{label}</span>
    </div>
  )
}
