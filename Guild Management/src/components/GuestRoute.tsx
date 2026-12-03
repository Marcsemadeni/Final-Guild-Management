import { Navigate, Outlet, useLocation } from 'react-router'
import { useAuth } from '../context/authContext'
import { AuthCheckScreen } from './AuthCheckScreen'

/**
 * Wraps Login and Register. A logged-in guild master is sent into the app: to the page
 * they were trying to reach before being redirected to Login, or else the Dashboard.
 * This is also what moves the user on after a successful login or registration.
 */
export default function GuestRoute() {
  const { user, isLoading } = useAuth()
  const location = useLocation()

  if (isLoading) return <AuthCheckScreen error={null} onRetry={() => {}} />

  if (user) {
    const from = (location.state as { from?: unknown } | null)?.from
    // Only follow in-app paths, never a full URL to another site.
    const target = typeof from === 'string' && from.startsWith('/') && !from.startsWith('//') ? from : '/dashboard'
    return <Navigate to={target} replace />
  }

  return <Outlet />
}
