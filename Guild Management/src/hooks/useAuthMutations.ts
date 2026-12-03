import { useMutation, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { endSession, startSession } from '../lib/session'
import type { AuthResponse, LoginInput, RegisterInput } from '../types'

export function useLogin() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: LoginInput) => api.post<AuthResponse>('/auth/login', input),
    onSuccess: (auth) => startSession(queryClient, auth),
  })
}

export function useRegister() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: RegisterInput) => api.post<AuthResponse>('/auth/register', input),
    onSuccess: (auth) => startSession(queryClient, auth),
  })
}

/** Clears the cookie on the server, then the auth state and every cached query. */
export function useLogout() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.post<void>('/auth/logout', {}),
    onSuccess: () => endSession(queryClient),
  })
}
