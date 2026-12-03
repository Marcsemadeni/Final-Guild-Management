import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/authContext'
import { AuthCheckScreen } from './AuthCheckScreen'

/**
 * Wraps every page that needs a logged-in guild master. Waits for the session check
 * before deciding, so a refresh never flashes the Login page.
 */
export default function ProtectedRoute() {
  const { user, isLoading, error, retry } = useAuth()
  const location = useLocation()

  if (isLoading || (error && !user)) return <AuthCheckScreen error={error} onRetry={retry} />

  if (!user) {
    // Remember where they were headed so Login can send them back there.
    const from = location.pathname + location.search + location.hash
    return <Navigate to="/login" replace state={{ from }} />
  }

  return <Outlet />
}
