import { useInfiniteQuery, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { useAuth } from './useAuth'
import {
  createWorkout,
  deleteWorkout,
  fetchRecentWorkouts,
  fetchStatsWorkouts,
  fetchWorkoutById,
  fetchWorkoutsPage,
  updateWorkout,
} from '../api/workouts'
import { fetchExerciseCategories, fetchExercises } from '../api/exercises'
import { fetchProfile, saveProfile } from '../api/profile'
import { computeStats } from '../utils/stats'

export function useWorkoutsInfinite(search = '') {
  const { user } = useAuth()
  return useInfiniteQuery({
    queryKey: ['workouts', 'list', user?.id, search],
    queryFn: ({ pageParam }) => fetchWorkoutsPage({
      userId: user.id,
      page: pageParam,
      search,
    }),
    initialPageParam: 0,
    getNextPageParam: lastPage => lastPage.nextPage,
    enabled: Boolean(user),
  })
}

export function useRecentWorkouts(limit = 5) {
  const { user } = useAuth()
  return useQuery({
    queryKey: ['workouts', 'recent', user?.id, limit],
    queryFn: () => fetchRecentWorkouts(user.id, limit),
    enabled: Boolean(user),
  })
}

export function useWorkout(id) {
  const query = useQuery({
    queryKey: ['workout', id],
    queryFn: () => fetchWorkoutById(id),
    enabled: Boolean(id),
  })

  return {
    workout: query.data ?? null,
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  }
}

export function useStats(days = 30) {
  const { user } = useAuth()
  const query = useQuery({
    queryKey: ['stats', user?.id, days],
    queryFn: () => fetchStatsWorkouts(user.id, days),
    enabled: Boolean(user),
    select: computeStats,
  })

  return {
    stats: query.data ?? null,
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  }
}

export function useExercises() {
  const query = useQuery({
    queryKey: ['exercises'],
    queryFn: fetchExercises,
    staleTime: 5 * 60_000,
  })

  return {
    exercises: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  }
}

export function useExerciseCategories() {
  const query = useQuery({
    queryKey: ['exercise-categories'],
    queryFn: fetchExerciseCategories,
    staleTime: 5 * 60_000,
  })

  return {
    categories: query.data ?? [],
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  }
}

export function useProfile() {
  const { user } = useAuth()
  const query = useQuery({
    queryKey: ['profile', user?.id],
    queryFn: () => fetchProfile(user.id),
    enabled: Boolean(user),
  })

  return {
    profile: query.data ?? null,
    loading: query.isLoading,
    error: query.error,
    refetch: query.refetch,
  }
}

function useInvalidateWorkoutData() {
  const queryClient = useQueryClient()
  const { user } = useAuth()

  return (workoutId) => {
    queryClient.invalidateQueries({ queryKey: ['workouts'] })
    queryClient.invalidateQueries({ queryKey: ['stats', user?.id] })
    if (workoutId) queryClient.invalidateQueries({ queryKey: ['workout', workoutId] })
  }
}

export function useCreateWorkout() {
  const invalidate = useInvalidateWorkoutData()

  return useMutation({
    mutationFn: ({ workout, sets }) => createWorkout({ workout, sets }),
    onSuccess: data => invalidate(data.id),
  })
}

export function useUpdateWorkout() {
  const invalidate = useInvalidateWorkoutData()

  return useMutation({
    mutationFn: ({ workoutId, workout, sets }) => updateWorkout({ workoutId, workout, sets }),
    onSuccess: data => invalidate(data.id),
  })
}

export function useDeleteWorkout() {
  const { user } = useAuth()
  const queryClient = useQueryClient()
  const invalidate = useInvalidateWorkoutData()

  return useMutation({
    mutationFn: id => deleteWorkout(id, user.id),
    onSuccess: (_data, id) => {
      queryClient.removeQueries({ queryKey: ['workout', id] })
      invalidate()
    },
  })
}

export function useUpdateProfile() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: profile => saveProfile(user.id, profile),
    onSuccess: data => queryClient.setQueryData(['profile', user.id], data),
  })
}
