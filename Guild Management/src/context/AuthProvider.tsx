import { useQuery } from '@tanstack/react-query'
import { useMemo, type ReactNode } from 'react'
import { api, ApiError } from '../lib/api'
import { authKeys } from '../lib/queryKeys'
import type { AuthResponse } from '../types'
import { AuthContext, type AuthState } from './authContext'

/** GET /api/auth/me, with "not logged in" (401) turned into null instead of an error. */
async function fetchMe(): Promise<AuthResponse | null> {
  try {
    return await api.get<AuthResponse>('/auth/me')
  } catch (error) {
    if (error instanceof ApiError && error.status === 401) return null
    throw error
  }
}

/**
 * Checks who is logged in when the app loads. The answer lives in the TanStack Query
 * cache (server data is never copied into state); this context just exposes it.
 * Login, register, and logout update it through lib/session.ts.
 */
export default function AuthProvider({ children }: { children: ReactNode }) {
  const me = useQuery({
    queryKey: authKeys.me(),
    queryFn: fetchMe,
    staleTime: Infinity, // only changes on login/logout, or when a request gets a 401
  })

  const value = useMemo<AuthState>(
    () => ({
      user: me.data ?? null,
      isLoading: me.isPending && me.fetchStatus !== 'idle',
      error: me.isError ? me.error : null,
      retry: () => void me.refetch(),
    }),
    [me],
  )

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>
}
