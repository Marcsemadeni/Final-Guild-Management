import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { adventurerKeys, authKeys, dashboardKeys, groupKeys, settingsKeys } from '../lib/queryKeys'
import type { AuthResponse, Thresholds } from '../types'

export function useSettings() {
  return useQuery({
    queryKey: settingsKeys.all,
    queryFn: () => api.get<Thresholds>('/settings'),
  })
}

/**
 * Save the Warning Signs thresholds. At Risk badges come from the backend, so every query
 * that carries them is refreshed right away (docs/features/at-risk.md).
 */
export function useSaveSettings() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: Thresholds) => api.put<Thresholds>('/settings', input),
    onSuccess: (thresholds) => {
      queryClient.setQueryData(settingsKeys.all, thresholds)
      // Keep the logged-in guild's copy of the thresholds in step too.
      queryClient.setQueryData<AuthResponse | null>(authKeys.me(), (me) =>
        me ? { ...me, guild: { ...me.guild, ...thresholds } } : me,
      )
      queryClient.invalidateQueries({ queryKey: adventurerKeys.all })
      queryClient.invalidateQueries({ queryKey: groupKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
    },
  })
}
