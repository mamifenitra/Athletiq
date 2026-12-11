import { addDays, format, parseISO, startOfWeek, subWeeks } from 'date-fns'

export function computeWeeklyVolume(workouts, now = new Date()) {
  return Array.from({ length: 4 }, (_, i) => {
    const weekStart = startOfWeek(subWeeks(now, 3 - i), { weekStartsOn: 1 })
    const weekEnd = addDays(weekStart, 7)
    const sessions = workouts.filter(workout => {
      const date = parseISO(workout.date)
      return date >= weekStart && date < weekEnd
    }).length
    return { week: format(weekStart, 'dd/MM'), sessions }
  })
}

export function computeStats(workouts, now = new Date()) {
  const totalWorkouts = workouts.length
  const totalDuration = workouts.reduce((total, workout) => total + (workout.duration_minutes || 0), 0)

  const ratings = workouts.filter(workout => workout.rating)
  const avgRating = ratings.length
    ? (ratings.reduce((total, workout) => total + workout.rating, 0) / ratings.length).toFixed(1)
    : '—'

  const byCategory = {}
  const categoryColors = {}
  workouts.forEach(workout => {
    ;(workout.workout_sets || []).forEach(set => {
      const category = set.exercises?.exercise_categories
      const name = category?.name || 'Autre'
      byCategory[name] = (byCategory[name] || 0) + 1
      if (category?.color) categoryColors[name] = category.color
    })
  })

  return {
    totalWorkouts,
    totalDuration,
    avgRating,
    byCategory,
    categoryColors,
    weeklyVolume: computeWeeklyVolume(workouts, now),
  }
}
