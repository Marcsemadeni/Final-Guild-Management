import type { AdventurerFilters } from '../types'

// TanStack Query keys. Invalidating a prefix (e.g. groupKeys.all) refreshes everything under it.

export const groupKeys = {
  all: ['groups'] as const,
  list: () => [...groupKeys.all, 'list'] as const,
  detail: (id: string) => [...groupKeys.all, 'detail', id] as const,
}

export const adventurerKeys = {
  all: ['adventurers'] as const,
  lists: () => [...adventurerKeys.all, 'list'] as const,
  list: (filters: AdventurerFilters) => [...adventurerKeys.lists(), filters] as const,
  detail: (id: string) => [...adventurerKeys.all, 'detail', id] as const,
}
