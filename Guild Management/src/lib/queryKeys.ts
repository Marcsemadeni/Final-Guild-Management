import type { AdventurerFilters, QuestFilters } from '../types'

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

export const authKeys = {
  all: ['auth'] as const,
  /** The logged-in guild master, or null when logged out. */
  me: () => [...authKeys.all, 'me'] as const,
}

export const questKeys = {
  all: ['quests'] as const,
  lists: () => [...questKeys.all, 'list'] as const,
  list: (filters: QuestFilters) => [...questKeys.lists(), filters] as const,
  detail: (id: string) => [...questKeys.all, 'detail', id] as const,
}

/** Dashboard summary (roadmap step 11). Invalidated now by anything that changes its numbers. */
export const dashboardKeys = {
  all: ['dashboard'] as const,
}

export const settingsKeys = {
  all: ['settings'] as const,
}
