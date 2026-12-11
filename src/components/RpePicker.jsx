import { getRpeClass } from '../utils/workoutHelpers'

const RPE_VALUES = [1, 2, 3, 4, 5, 6, 7, 8, 9, 10]

export default function RpePicker({ value, onChange }) {
  return (
    <fieldset className="form-group form-group--flush rpe-fieldset">
      <legend className="form-label">RPE — Effort perçu (1-10)</legend>
      <div className="rpe-picker">
        {RPE_VALUES.map(level => (
          <label
            key={level}
            className={`rpe-badge rpe-badge--sm rpe-badge--clickable ${getRpeClass(level)} ${value && value !== level ? 'rpe-badge--dimmed' : ''}`}
            title={`RPE ${level}`}
          >
            <input
              type="radio"
              name="rpe"
              value={level}
              checked={value === level}
              onChange={() => onChange(level)}
              className="sr-only"
            />
            <span aria-hidden="true">{level}</span>
            <span className="sr-only">RPE {level}</span>
          </label>
        ))}
      </div>
      {value > 0 && (
        <button type="button" className="btn btn-ghost btn-sm" onClick={() => onChange(0)}>
          Effacer le RPE
        </button>
      )}
    </fieldset>
  )
}
