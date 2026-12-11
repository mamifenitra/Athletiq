import { QueryClientProvider } from '@tanstack/react-query'
import { createBrowserRouter, Navigate, RouterProvider } from 'react-router-dom'
import { AuthProvider } from './hooks/useAuth'
import { queryClient } from './lib/queryClient'
import { ToastProvider } from './components/ToastProvider'
import ErrorBoundary from './components/ErrorBoundary'
import Layout from './components/Layout'
import { ProtectedRoute, PublicOnlyRoute } from './components/RouteGuards'
import AuthPage from './pages/AuthPage'
import Dashboard from './pages/Dashboard'
import WorkoutsList from './pages/WorkoutsList'
import WorkoutDetail from './pages/WorkoutDetail'
import ExercisesPage from './pages/ExercisesPage'
import ProfilePage from './pages/ProfilePage'
import NewWorkout from './pages/NewWorkout'
import './index.css'

const router = createBrowserRouter([
  {
    element: <PublicOnlyRoute />,
    children: [
      { path: '/login', element: <AuthPage /> },
    ],
  },
  {
    element: <ProtectedRoute />,
    children: [
      {
        element: <Layout />,
        children: [
          { index: true, element: <Dashboard /> },
          { path: 'workouts', element: <WorkoutsList /> },
          { path: 'workouts/new', element: <NewWorkout /> },
          { path: 'workouts/:id', element: <WorkoutDetail /> },
          { path: 'exercises', element: <ExercisesPage /> },
          { path: 'profile', element: <ProfilePage /> },
        ],
      },
    ],
  },
  { path: '*', element: <Navigate to="/" replace /> },
])

export default function App() {
  return (
    <ErrorBoundary>
      <AuthProvider>
        <QueryClientProvider client={queryClient}>
          <ToastProvider>
            <RouterProvider router={router} />
          </ToastProvider>
        </QueryClientProvider>
      </AuthProvider>
    </ErrorBoundary>
  )
}
