import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { adventurerKeys, dashboardKeys, groupKeys, questKeys } from '../lib/queryKeys'
import type { GroupInput, GroupResponse } from '../types'

export function useGroups() {
  return useQuery({
    queryKey: groupKeys.list(),
    queryFn: () => api.get<GroupResponse[]>('/groups'),
  })
}

export function useGroup(id: string) {
  return useQuery({
    queryKey: groupKeys.detail(id),
    queryFn: () => api.get<GroupResponse>(`/groups/${id}`),
  })
}

export function useCreateGroup() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: GroupInput) => api.post<GroupResponse>('/groups', input),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: groupKeys.list() }),
  })
}

export function useUpdateGroup(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: GroupInput) => api.put<GroupResponse>(`/groups/${id}`, input),
    onSuccess: (group) => {
      queryClient.setQueryData(groupKeys.detail(id), group)
      queryClient.invalidateQueries({ queryKey: groupKeys.list() })
      // Adventurers show their group's name and color.
      queryClient.invalidateQueries({ queryKey: adventurerKeys.all })
    },
  })
}

export function useDisbandGroup(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete(`/groups/${id}`),
    onSuccess: () => {
      // The page navigates away. Drop the detail instead of refetching a 404.
      queryClient.removeQueries({ queryKey: groupKeys.detail(id) })
      queryClient.invalidateQueries({ queryKey: groupKeys.list() })
      // Members moved to Unassigned, and the group's quests now have no group.
      queryClient.invalidateQueries({ queryKey: adventurerKeys.all })
      queryClient.invalidateQueries({ queryKey: questKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
    },
  })
}
