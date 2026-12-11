import { format, parseISO } from 'date-fns'
import { fr } from 'date-fns/locale'

export function parseWorkoutDate(value) {
  if (!value) return null
  const date = typeof value === 'string' ? parseISO(value) : value
  return Number.isNaN(date.getTime()) ? null : date
}

export function formatWorkoutDate(value, pattern = 'EEEE d MMMM yyyy') {
  const date = parseWorkoutDate(value)
  return date ? format(date, pattern, { locale: fr }) : ''
}

export function todayInputValue() {
  return format(new Date(), 'yyyy-MM-dd')
}
