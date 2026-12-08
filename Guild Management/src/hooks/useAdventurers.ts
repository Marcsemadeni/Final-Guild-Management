import { keepPreviousData, useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { adventurerKeys, dashboardKeys, groupKeys, questKeys } from '../lib/queryKeys'
import type { AdventurerDetailResponse, AdventurerFilters, AdventurerInput, AdventurerResponse } from '../types'

function toQueryString(filters: AdventurerFilters) {
  const params = new URLSearchParams()
  if (filters.groupId) params.set('groupId', filters.groupId)
  if (filters.status) params.set('status', filters.status)
  if (filters.performance) params.set('performance', filters.performance)
  const query = params.toString()
  return query ? `?${query}` : ''
}

export function useAdventurers(filters: AdventurerFilters = {}, options: { keepPreviousWhileLoading?: boolean } = {}) {
  return useQuery({
    queryKey: adventurerKeys.list(filters),
    queryFn: () => api.get<AdventurerResponse[]>(`/adventurers${toQueryString(filters)}`),
    // For filter changes: keep showing the previous rows while the new ones load,
    // instead of flashing a spinner. Off by default so a different group's roster
    // never shows the last group's members.
    placeholderData: options.keepPreviousWhileLoading ? keepPreviousData : undefined,
  })
}

export function useAdventurer(id: string) {
  return useQuery({
    queryKey: adventurerKeys.detail(id),
    queryFn: () => api.get<AdventurerDetailResponse>(`/adventurers/${id}`),
  })
}

export function useRecruitAdventurer() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AdventurerInput) => api.post<AdventurerDetailResponse>('/adventurers', input),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adventurerKeys.lists() })
      queryClient.invalidateQueries({ queryKey: groupKeys.all }) // member counts
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
    },
  })
}

export function useUpdateAdventurer(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: AdventurerInput) => api.put<AdventurerDetailResponse>(`/adventurers/${id}`, input),
    onSuccess: (adventurer) => {
      queryClient.setQueryData(adventurerKeys.detail(id), adventurer)
      queryClient.invalidateQueries({ queryKey: adventurerKeys.lists() })
      // Group, or status (Retired members leave group averages), may have changed.
      queryClient.invalidateQueries({ queryKey: groupKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
    },
  })
}

export function useDismissAdventurer(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete(`/adventurers/${id}`),
    onSuccess: () => {
      // The page navigates away. Drop the detail instead of refetching a 404.
      queryClient.removeQueries({ queryKey: adventurerKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: adventurerKeys.lists() })
      queryClient.invalidateQueries({ queryKey: groupKeys.all }) // member counts, averages
      queryClient.invalidateQueries({ queryKey: questKeys.all }) // their results were removed
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
    },
  })
}
