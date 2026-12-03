import { createContext, useContext } from 'react'
import type { AuthResponse } from '../types'

export interface AuthState {
  /** The logged-in guild master and their guild, or null when logged out. */
  user: AuthResponse | null
  /** True while the first GET /api/auth/me check is running. Don't redirect yet. */
  isLoading: boolean
  /** Set when the check failed for a reason other than "not logged in" (e.g. server down). */
  error: Error | null
  retry: () => void
}

export const AuthContext = createContext<AuthState | null>(null)

export function useAuth(): AuthState {
  const auth = useContext(AuthContext)
  if (!auth) throw new Error('useAuth must be used inside <AuthProvider>')
  return auth
}
