import { format, subDays } from 'date-fns'
import { supabase } from '../lib/supabase'

export const PAGE_SIZE = 20

export const WORKOUT_SELECT = `
  *,
  workout_sets (
    *,
    exercises (
      id, name, category_id,
      exercise_categories ( name, icon, color )
    )
  )
`

const STATS_SELECT = `
  id, date, duration_minutes, rating, perceived_effort,
  workout_sets (
    exercise_id,
    exercises ( id, exercise_categories ( name, color ) )
  )
`

export async function fetchWorkoutsPage({ userId, page = 0, search = '' }) {
  const from = page * PAGE_SIZE
  const to = from + PAGE_SIZE - 1

  let query = supabase
    .from('workouts')
    .select(WORKOUT_SELECT, { count: 'exact' })
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .range(from, to)

  const term = search.trim()
  if (term) query = query.ilike('title', `%${term}%`)

  const { data, error, count } = await query
  if (error) throw error

  const items = data || []
  return {
    items,
    count: count ?? 0,
    nextPage: items.length === PAGE_SIZE ? page + 1 : undefined,
  }
}

export async function fetchRecentWorkouts(userId, limit = 5) {
  const { data, error } = await supabase
    .from('workouts')
    .select(WORKOUT_SELECT)
    .eq('user_id', userId)
    .order('date', { ascending: false })
    .order('created_at', { ascending: false })
    .limit(limit)
  if (error) throw error
  return data || []
}

export async function fetchWorkoutById(id) {
  const { data, error } = await supabase
    .from('workouts')
    .select(WORKOUT_SELECT)
    .eq('id', id)
    .single()
  if (error) throw error
  return data
}

export async function fetchStatsWorkouts(userId, days = 30) {
  const since = format(subDays(new Date(), days - 1), 'yyyy-MM-dd')
  const { data, error } = await supabase
    .from('workouts')
    .select(STATS_SELECT)
    .eq('user_id', userId)
    .gte('date', since)
  if (error) throw error
  return data || []
}

export async function createWorkout({ userId, workout, sets = [] }) {
  const { data, error } = await supabase
    .from('workouts')
    .insert({ ...workout, user_id: userId })
    .select()
    .single()
  if (error) throw error

  if (sets.length > 0) {
    const { error: setsError } = await supabase
      .from('workout_sets')
      .insert(sets.map(set => ({ ...set, workout_id: data.id })))
    if (setsError) {
      await supabase.from('workouts').delete().eq('id', data.id)
      throw setsError
    }
  }

  return data
}

export async function deleteWorkout(id, userId) {
  const { error } = await supabase
    .from('workouts')
    .delete()
    .eq('id', id)
    .eq('user_id', userId)
  if (error) throw error
}
