export function getRpeClass(rpe) {
  if (!rpe) return ''
  if (rpe <= 4) return 'rpe-low'
  if (rpe <= 6) return 'rpe-mid'
  if (rpe <= 8) return 'rpe-high'
  return 'rpe-max'
}

export function getWorkoutCategories(workoutSets) {
  return [...new Set(
    (workoutSets || [])
      .map(set => set.exercises?.exercise_categories?.name)
      .filter(Boolean)
  )]
}
