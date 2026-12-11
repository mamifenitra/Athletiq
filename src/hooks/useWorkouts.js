import { useState, useEffect, useCallback } from 'react'
import { addDays, format, parseISO, startOfWeek, subDays, subWeeks } from 'date-fns'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

const WORKOUT_SELECT = `
  *,
  workout_sets (
    *,
    exercises (
      id, name, category_id,
      exercise_categories ( name, icon, color )
    )
  )
`

export function useWorkouts() {
  const { user } = useAuth()
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchWorkouts = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('workouts')
      .select(WORKOUT_SELECT)
      .eq('user_id', user.id)
      .order('date', { ascending: false })
      .limit(50)
    if (!error) setWorkouts(data || [])
    setLoading(false)
  }, [user])

  useEffect(() => { fetchWorkouts() }, [fetchWorkouts])

  const createWorkout = async (workoutData) => {
    const { data, error } = await supabase
      .from('workouts')
      .insert({ ...workoutData, user_id: user.id })
      .select()
      .single()
    if (!error) setWorkouts(prev => [data, ...prev])
    return { data, error }
  }

  const deleteWorkout = async (id) => {
    const { error } = await supabase
      .from('workouts')
      .delete()
      .eq('id', id)
      .eq('user_id', user.id)
    if (!error) setWorkouts(prev => prev.filter(w => w.id !== id))
    return { error }
  }

  const addSet = async (workoutId, setData) => {
    const { data, error } = await supabase
      .from('workout_sets')
      .insert({ ...setData, workout_id: workoutId })
      .select(`
        *,
        exercises ( id, name, category_id,
          exercise_categories ( name, icon, color )
        )
      `)
      .single()
    if (!error) {
      setWorkouts(prev => prev.map(w =>
        w.id === workoutId
          ? { ...w, workout_sets: [...(w.workout_sets || []), data] }
          : w
      ))
    }
    return { data, error }
  }

  return { workouts, loading, fetchWorkouts, createWorkout, deleteWorkout, addSet }
}

export function useWorkout(id) {
  const [workout, setWorkout] = useState(null)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState(null)

  useEffect(() => {
    if (!id) {
      setWorkout(null)
      setLoading(false)
      return
    }

    let active = true
    setLoading(true)
    setError(null)

    supabase
      .from('workouts')
      .select(WORKOUT_SELECT)
      .eq('id', id)
      .single()
      .then(({ data, error: fetchError }) => {
        if (!active) return
        setWorkout(data || null)
        setError(fetchError || null)
        setLoading(false)
      })

    return () => { active = false }
  }, [id])

  return { workout, loading, error }
}

export function useExercises() {
  const [exercises, setExercises] = useState([])
  const [categories, setCategories] = useState([])

  useEffect(() => {
    supabase.from('exercise_categories').select('*').order('name')
      .then(({ data }) => setCategories(data || []))
    supabase.from('exercises')
      .select('*, exercise_categories(name, icon, color)')
      .order('name')
      .then(({ data }) => setExercises(data || []))
  }, [])

  return { exercises, categories }
}

export function useStats() {
  const { user } = useAuth()
  const [stats, setStats] = useState(null)

  useEffect(() => {
    if (!user) return
    const fetchStats = async () => {
      const now = new Date()
      const thirtyDaysAgo = format(subDays(now, 29), 'yyyy-MM-dd')

      const { data: workouts } = await supabase
        .from('workouts')
        .select(`
          id, date, duration_minutes, rating, perceived_effort,
          workout_sets (
            exercise_id,
            exercises ( id, exercise_categories ( name ) )
          )
        `)
        .eq('user_id', user.id)
        .gte('date', thirtyDaysAgo)

      if (!workouts) return

      const totalWorkouts = workouts.length
      const totalDuration = workouts.reduce((s, w) => s + (w.duration_minutes || 0), 0)
      const ratings = workouts.filter(w => w.rating)
      const avgRating = ratings.length
        ? (ratings.reduce((s, w) => s + w.rating, 0) / ratings.length).toFixed(1)
        : '—'

      const byCategory = {}
      workouts.forEach(w => {
        ;(w.workout_sets || []).forEach(s => {
          const cat = s.exercises?.exercise_categories?.name || 'Autre'
          byCategory[cat] = (byCategory[cat] || 0) + 1
        })
      })

      const weeklyVolume = Array.from({ length: 4 }, (_, i) => {
        const weekStart = startOfWeek(subWeeks(now, 3 - i), { weekStartsOn: 1 })
        const weekEnd = addDays(weekStart, 7)
        const sessions = workouts.filter(w => {
          const d = parseISO(w.date)
          return d >= weekStart && d < weekEnd
        }).length
        return { week: format(weekStart, 'dd/MM'), sessions }
      })

      setStats({ totalWorkouts, totalDuration, avgRating, byCategory, weeklyVolume })
    }
    fetchStats()
  }, [user])

  return stats
}
