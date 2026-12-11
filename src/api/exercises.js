import { supabase } from '../lib/supabase'

export async function fetchExercises() {
  const { data, error } = await supabase
    .from('exercises')
    .select('*, exercise_categories(id, name, icon, color)')
    .order('name')
  if (error) throw error
  return data || []
}

export async function fetchExerciseCategories() {
  const { data, error } = await supabase
    .from('exercise_categories')
    .select('*')
    .order('name')
  if (error) throw error
  return data || []
}
