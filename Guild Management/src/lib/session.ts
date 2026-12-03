import type { QueryClient } from '@tanstack/react-query'
import type { AuthResponse } from '../types'
import { authKeys } from './queryKeys'

/**
 * Remove all cached guild data (groups, adventurers, ...) so nothing from one session
 * stays on screen or leaks into the next. Auth state itself is left alone.
 */
export function clearGuildData(queryClient: QueryClient) {
  queryClient.removeQueries({ predicate: (query) => query.queryKey[0] !== authKeys.all[0] })
  queryClient.getMutationCache().clear()
}

/** Mark the user as logged out and drop their data. ProtectedRoute then redirects to Login. */
export function endSession(queryClient: QueryClient) {
  queryClient.setQueryData<AuthResponse | null>(authKeys.me(), null)
  clearGuildData(queryClient)
}

/** Store a fresh login/registration. Guest-only pages then redirect into the app. */
export function startSession(queryClient: QueryClient, auth: AuthResponse) {
  clearGuildData(queryClient)
  queryClient.setQueryData<AuthResponse | null>(authKeys.me(), auth)
}
