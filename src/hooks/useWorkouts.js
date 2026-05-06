import { useState, useEffect, useCallback } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from './useAuth'

export function useWorkouts() {
  const { user } = useAuth()
  const [workouts, setWorkouts] = useState([])
  const [loading, setLoading] = useState(true)

  const fetchWorkouts = useCallback(async () => {
    if (!user) return
    setLoading(true)
    const { data, error } = await supabase
      .from('workouts')
      .select(`
        *,
        workout_sets (
          *,
          exercises (
            name, category_id,
            exercise_categories ( name, icon, color )
          )
        )
      `)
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
    if (!error) setWorkouts(prev => prev.filter(w => w.id !== id))
    return { error }
  }

  const addSet = async (workoutId, setData) => {
    const { data, error } = await supabase
      .from('workout_sets')
      .insert({ ...setData, workout_id: workoutId })
      .select(`
        *,
        exercises ( name, category_id,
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
      const thirtyDaysAgo = new Date()
      thirtyDaysAgo.setDate(thirtyDaysAgo.getDate() - 30)

      const { data: workouts } = await supabase
        .from('workouts')
        .select(`
          id, date, duration_minutes, rating, perceived_effort,
          workout_sets (
            exercise_id,
            exercises ( exercise_categories ( name ) )
          )
        `)
        .eq('user_id', user.id)
        .gte('date', thirtyDaysAgo.toISOString().split('T')[0])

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
        const weekStart = new Date()
        weekStart.setDate(weekStart.getDate() - (3 - i) * 7)
        const weekEnd = new Date(weekStart)
        weekEnd.setDate(weekEnd.getDate() + 7)
        const count = workouts.filter(w => {
          const d = new Date(w.date)
          return d >= weekStart && d < weekEnd
        }).length
        return { week: `S${i + 1}`, sessions: count }
      })

      setStats({ totalWorkouts, totalDuration, avgRating, byCategory, weeklyVolume })
    }
    fetchStats()
  }, [user])

  return stats
}