import SetRow from './SetRow'

export default function ExerciseBlock({ block, onChange, onRemove }) {
  const addSet = () => onChange({
    ...block,
    sets: [...block.sets, { reps: '', weight_kg: '', height_cm: '', rest_seconds: '' }],
  })

  const updateSet = (index, set) => onChange({
    ...block,
    sets: block.sets.map((current, i) => i === index ? set : current),
  })

  const removeSet = (index) => onChange({
    ...block,
    sets: block.sets.filter((_, i) => i !== index),
  })

  return (
    <div className="card card--spaced">
      <div className="card-header">
        <div className="exercise-block-header">
          <span className="exercise-block-icon">{block.exercise?.exercise_categories?.icon || '🏋️'}</span>
          <div>
            <div className="exercise-block-name">{block.exercise?.name}</div>
            <div className="exercise-block-meta">{block.exercise?.exercise_categories?.name}</div>
          </div>
        </div>
        <button
          type="button"
          className="btn btn-ghost btn-icon"
          onClick={onRemove}
          style={{ color: 'var(--red)' }}
          aria-label="Supprimer l'exercice"
        >
          🗑
        </button>
      </div>

      {block.sets.length > 0 && (
        <div className="sets-table-wrap">
          <table className="sets-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Reps</th>
                <th>Poids (kg)</th>
                <th>Hauteur (cm)</th>
                <th>Repos (s)</th>
                <th />
              </tr>
            </thead>
            <tbody>
              {block.sets.map((set, index) => (
                <SetRow
                  key={index}
                  set={set}
                  index={index}
                  onChange={updated => updateSet(index, updated)}
                  onRemove={() => removeSet(index)}
                />
              ))}
            </tbody>
          </table>
        </div>
      )}
      <button type="button" className="btn btn-secondary btn-sm" onClick={addSet}>
        + Ajouter une série
      </button>
    </div>
  )
}
