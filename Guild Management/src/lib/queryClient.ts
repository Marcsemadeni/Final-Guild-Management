import { MutationCache, QueryCache, QueryClient } from '@tanstack/react-query'
import { ApiError } from './api'
import { authKeys } from './queryKeys'
import { endSession } from './session'

/**
 * Any 401 while logged in means the session expired or was revoked: log out locally,
 * and ProtectedRoute sends the user to Login (docs/features/auth.md). 401s while
 * already logged out (e.g. a wrong password on the Login form) are left to the form.
 */
function handleUnauthorized(error: unknown) {
  if (!(error instanceof ApiError) || error.status !== 401) return
  if (!queryClient.getQueryData(authKeys.me())) return
  endSession(queryClient)
}

export const queryClient = new QueryClient({
  queryCache: new QueryCache({ onError: handleUnauthorized }),
  mutationCache: new MutationCache({ onError: handleUnauthorized }),
  defaultOptions: {
    queries: {
      staleTime: 30_000,
      // Retry once for network/server hiccups, never for 4xx (a 404 won't fix itself,
      // and retrying would delay the Not Found page).
      retry: (failureCount, error) =>
        failureCount < 1 && !(error instanceof ApiError && error.status >= 400 && error.status < 500),
      refetchOnWindowFocus: false,
    },
  },
})
