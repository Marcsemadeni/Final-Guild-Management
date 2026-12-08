import { keepPreviousData, useMutation, useQuery, useQueryClient, type QueryClient } from '@tanstack/react-query'
import { api } from '../lib/api'
import { adventurerKeys, dashboardKeys, groupKeys, questKeys } from '../lib/queryKeys'
import type { QuestFilters, QuestInput, QuestResponse, RecordResultsInput } from '../types'

function toQueryString(filters: QuestFilters) {
  const params = new URLSearchParams()
  if (filters.type) params.set('type', filters.type)
  if (filters.groupId) params.set('groupId', filters.groupId)
  if (filters.status) params.set('status', filters.status)
  const query = params.toString()
  return query ? `?${query}` : ''
}

/**
 * After any quest change: refresh quest lists, and groups too (their completion
 * percentages will depend on quests once scoring exists, roadmap step 8).
 */
function invalidateQuestData(queryClient: QueryClient) {
  queryClient.invalidateQueries({ queryKey: questKeys.lists() })
  queryClient.invalidateQueries({ queryKey: groupKeys.all })
}

export function useQuests(filters: QuestFilters = {}, options: { keepPreviousWhileLoading?: boolean } = {}) {
  return useQuery({
    queryKey: questKeys.list(filters),
    queryFn: () => api.get<QuestResponse[]>(`/quests${toQueryString(filters)}`),
    // Same as useAdventurers: keep the old cards visible while a filter change loads.
    placeholderData: options.keepPreviousWhileLoading ? keepPreviousData : undefined,
  })
}

export function useQuest(id: string) {
  return useQuery({
    queryKey: questKeys.detail(id),
    queryFn: () => api.get<QuestResponse>(`/quests/${id}`),
  })
}

export function usePostQuest() {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: QuestInput) => api.post<QuestResponse>('/quests', input),
    onSuccess: (quest) => {
      queryClient.setQueryData(questKeys.detail(quest.id), quest)
      invalidateQuestData(queryClient)
    },
  })
}

export function useUpdateQuest(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: QuestInput) => api.put<QuestResponse>(`/quests/${id}`, input),
    onSuccess: (quest) => {
      queryClient.setQueryData(questKeys.detail(id), quest)
      invalidateQuestData(queryClient)
    },
  })
}

export function useDeleteQuest(id: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: () => api.delete(`/quests/${id}`),
    onSuccess: () => {
      // The page navigates away. Drop the detail instead of refetching a 404.
      queryClient.removeQueries({ queryKey: questKeys.detail(id) })
      invalidateQuestData(queryClient)
    },
  })
}

/** Check or uncheck an epic stage. The checkbox flips right away and rolls back if the save fails. */
export function useToggleStage(questId: string) {
  const queryClient = useQueryClient()
  const key = questKeys.detail(questId)
  const mutationKey = ['toggleStage', questId]
  return useMutation({
    mutationKey,
    mutationFn: ({ stageId, isComplete }: { stageId: string; isComplete: boolean }) =>
      api.patch<QuestResponse>(`/quests/${questId}/stages/${stageId}`, { isComplete }),
    onMutate: async ({ stageId, isComplete }) => {
      await queryClient.cancelQueries({ queryKey: key })
      const previous = queryClient.getQueryData<QuestResponse>(key)
      if (previous) {
        queryClient.setQueryData<QuestResponse>(key, {
          ...previous,
          stages: previous.stages.map((stage) => (stage.id === stageId ? { ...stage, isComplete } : stage)),
        })
      }
      return { previous }
    },
    onError: (_error, _vars, context) => {
      if (context?.previous) queryClient.setQueryData(key, context.previous)
    },
    onSuccess: (quest) => {
      // The server's copy has the recalculated progress and status. If more clicks are
      // still saving, wait for the last one so an older response can't undo a newer click.
      if (queryClient.isMutating({ mutationKey }) <= 1) queryClient.setQueryData(key, quest)
      invalidateQuestData(queryClient)
    },
  })
}

/**
 * Record or edit a quest's results. One save changes numbers on many pages, so it
 * refreshes quests, adventurers (scores, quest history), groups (averages, completion),
 * and the dashboard together (docs/architecture.md#tanstack-query).
 */
export function useRecordResults(questId: string) {
  const queryClient = useQueryClient()
  return useMutation({
    mutationFn: (input: RecordResultsInput) => api.put<QuestResponse>(`/quests/${questId}/results`, input),
    onSuccess: (quest) => {
      queryClient.setQueryData(questKeys.detail(questId), quest)
      invalidateQuestData(queryClient)
      queryClient.invalidateQueries({ queryKey: adventurerKeys.all })
      queryClient.invalidateQueries({ queryKey: dashboardKeys.all })
    },
  })
}
