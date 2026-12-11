import { supabase } from '../lib/supabase'

function toOptionalNumber(value) {
  if (value === '' || value === null || value === undefined) return null
  const number = Number(value)
  return Number.isFinite(number) ? number : null
}

export async function fetchProfile(userId) {
  const { data, error } = await supabase
    .from('profiles')
    .select('*')
    .eq('id', userId)
    .maybeSingle()
  if (error) throw error
  return data
}

export async function saveProfile(userId, profile) {
  const payload = {
    id: userId,
    full_name: profile.full_name || null,
    username: profile.username || null,
    weight_kg: toOptionalNumber(profile.weight_kg),
    height_cm: toOptionalNumber(profile.height_cm),
  }

  const { data, error } = await supabase
    .from('profiles')
    .upsert(payload)
    .select()
    .single()
  if (error) throw error
  return data
}
