export default function SetRow({ set, index, onChange, onRemove }) {
  return (
    <tr>
      <td className="text-muted" style={{ textAlign: 'center' }}>{index + 1}</td>
      <td>
        <input
          type="number"
          min="0"
          placeholder="—"
          className="form-input form-input--sm"
          value={set.reps || ''}
          onChange={event => onChange({ ...set, reps: event.target.value })}
          aria-label={`Répétitions série ${index + 1}`}
        />
      </td>
      <td>
        <input
          type="number"
          min="0"
          step="0.5"
          placeholder="—"
          className="form-input form-input--sm"
          value={set.weight_kg || ''}
          onChange={event => onChange({ ...set, weight_kg: event.target.value })}
          aria-label={`Poids série ${index + 1}`}
        />
      </td>
      <td>
        <input
          type="number"
          min="0"
          placeholder="—"
          className="form-input form-input--sm"
          value={set.height_cm || ''}
          onChange={event => onChange({ ...set, height_cm: event.target.value })}
          aria-label={`Hauteur série ${index + 1}`}
        />
      </td>
      <td>
        <input
          type="number"
          min="0"
          placeholder="—"
          className="form-input form-input--sm"
          value={set.rest_seconds || ''}
          onChange={event => onChange({ ...set, rest_seconds: event.target.value })}
          aria-label={`Repos série ${index + 1}`}
        />
      </td>
      <td>
        <button
          type="button"
          className="btn btn-ghost btn-icon btn-sm"
          onClick={onRemove}
          style={{ color: 'var(--red)' }}
          aria-label="Supprimer la série"
        >
          ✕
        </button>
      </td>
    </tr>
  )
}
