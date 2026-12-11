import { useState } from 'react'
import { Link } from 'react-router-dom'
import { useDeleteWorkout, useWorkoutsInfinite } from '../hooks/useWorkoutQueries'
import { useDebouncedValue } from '../hooks/useDebouncedValue'
import { formatWorkoutDate } from '../utils/dateHelpers'
import WorkoutCard from '../components/WorkoutCard'
import ConfirmDialog from '../components/ConfirmDialog'
import { useToast } from '../components/ToastProvider'

export default function WorkoutsList() {
  const [search, setSearch] = useState('')
  const [toDelete, setToDelete] = useState(null)
  const debouncedSearch = useDebouncedValue(search)
  const showToast = useToast()

  const {
    data,
    isLoading,
    isError,
    isFetchingNextPage,
    hasNextPage,
    fetchNextPage,
    refetch,
  } = useWorkoutsInfinite(debouncedSearch)
  const deleteMutation = useDeleteWorkout()

  const workouts = data?.pages.flatMap(page => page.items) ?? []
  const total = data?.pages[0]?.count ?? 0

  const handleConfirmDelete = async () => {
    if (!toDelete) return
    try {
      await deleteMutation.mutateAsync(toDelete.id)
      showToast('Séance supprimée.')
      setToDelete(null)
    } catch (error) {
      showToast(error.message || 'Suppression impossible.', 'error')
    }
  }

  const groupByMonth = list => {
    const groups = {}
    list.forEach(workout => {
      const key = formatWorkoutDate(workout.date, 'MMMM yyyy')
      if (!groups[key]) groups[key] = []
      groups[key].push(workout)
    })
    return groups
  }

  const groups = groupByMonth(workouts)

  return (
    <div>
      <div className="page-header">
        <div>
          <h1 className="page-title">Séances</h1>
          <p className="page-subtitle">
            {total} entraînement{total > 1 ? 's' : ''} enregistré{total > 1 ? 's' : ''}
          </p>
        </div>
        <Link to="/workouts/new" className="btn btn-primary">
          + Nouvelle séance
        </Link>
      </div>

      <div className="search-bar">
        <input
          className="form-input"
          type="search"
          placeholder="Rechercher une séance..."
          value={search}
          onChange={event => setSearch(event.target.value)}
          aria-label="Rechercher une séance"
        />
      </div>

      {isLoading ? (
        <div className="empty-state">
          <div className="loading-spinner" />
          <p style={{ marginTop: 16 }}>Chargement...</p>
        </div>
      ) : isError ? (
        <div className="empty-state">
          <h3>Impossible de charger les séances</h3>
          <button type="button" className="btn btn-secondary" onClick={() => refetch()}>
            Réessayer
          </button>
        </div>
      ) : workouts.length === 0 ? (
        <div className="empty-state">
          <div className="empty-state-icon">🏋️</div>
          <h3>{search ? 'Aucun résultat' : 'Aucune séance'}</h3>
          <p>
            {search
              ? 'Aucune séance ne correspond à votre recherche.'
              : 'Commencez par enregistrer votre premier entraînement.'}
          </p>
          {!search && (
            <Link to="/workouts/new" className="btn btn-primary">
              + Démarrer maintenant
            </Link>
          )}
        </div>
      ) : (
        <>
          {Object.entries(groups).map(([month, monthWorkouts]) => (
            <div key={month} className="month-group">
              <div className="month-divider">
                <span>{month}</span>
                <span className="month-divider-line" />
                <span>{monthWorkouts.length} séance{monthWorkouts.length > 1 ? 's' : ''}</span>
              </div>
              <div className="workout-list">
                {monthWorkouts.map(workout => (
                  <WorkoutCard
                    key={workout.id}
                    workout={workout}
                    showNotes
                    showSets
                    ratingSize="sm"
                    onDelete={setToDelete}
                    deleting={deleteMutation.isPending && toDelete?.id === workout.id}
                  />
                ))}
              </div>
            </div>
          ))}

          {hasNextPage && (
            <div className="load-more">
              <button
                type="button"
                className="btn btn-secondary"
                onClick={() => fetchNextPage()}
                disabled={isFetchingNextPage}
              >
                {isFetchingNextPage ? 'Chargement...' : 'Charger plus'}
              </button>
            </div>
          )}
        </>
      )}

      <ConfirmDialog
        open={Boolean(toDelete)}
        title="Supprimer cette séance ?"
        message={toDelete ? `« ${toDelete.title} » sera définitivement supprimée.` : ''}
        confirmLabel="Supprimer"
        onConfirm={handleConfirmDelete}
        onCancel={() => setToDelete(null)}
        busy={deleteMutation.isPending}
      />
    </div>
  )
}
