// Shared data types. Source of truth: docs/data-model.md and docs/api.md.

export const ADVENTURER_STATUSES = ['Active', 'Resting', 'Injured', 'Retired'] as const
export type AdventurerStatus = (typeof ADVENTURER_STATUSES)[number]

export const SUGGESTED_CLASSES = ['Warrior', 'Mage', 'Rogue', 'Cleric', 'Paladin', 'Ranger', 'Bard'] as const

export interface Group {
  id: string
  guildId: string
  name: string
  description: string
  bannerColor: string
  createdAt: string
}

/** GET /api/groups and /api/groups/:id */
export interface GroupResponse extends Group {
  memberCount: number
}

export interface GroupInput {
  name: string
  description: string
  bannerColor: string
}

export interface Adventurer {
  id: string
  guildId: string
  /** null means Unassigned */
  groupId: string | null
  name: string
  adventurerClass: string
  level: number
  status: AdventurerStatus
  notes: string
  createdAt: string
}

export interface GroupSummary {
  id: string
  name: string
  bannerColor: string
}

/** GET /api/adventurers and /api/adventurers/:id */
export interface AdventurerResponse extends Adventurer {
  group: GroupSummary | null
}

export interface AdventurerInput {
  name: string
  adventurerClass: string
  level: number
  groupId: string | null
  status: AdventurerStatus
  notes: string
}

export interface AdventurerFilters {
  /** A group ID, or "unassigned" */
  groupId?: string
  status?: AdventurerStatus
}
