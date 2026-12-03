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

// Auth (docs/features/auth.md). The password hash never leaves the backend.

export interface GuildMaster {
  id: string
  displayName: string
  email: string
}

export interface Guild {
  id: string
  name: string
  scoreThreshold: number
  completionThreshold: number
}

/** POST /api/auth/register, POST /api/auth/login, GET /api/auth/me */
export interface AuthResponse {
  guildMaster: GuildMaster
  guild: Guild
}

export interface LoginInput {
  email: string
  password: string
}

export interface RegisterInput {
  guildName: string
  displayName: string
  email: string
  password: string
}

// Quests (docs/features/quests.md)

export const QUEST_TYPES = ['Ordinary', 'Epic'] as const
export type QuestType = (typeof QUEST_TYPES)[number]

export const QUEST_DIFFICULTIES = ['Easy', 'Medium', 'Hard', 'Legendary'] as const
export type QuestDifficulty = (typeof QUEST_DIFFICULTIES)[number]

export const QUEST_STATUSES = ['Not Started', 'In Progress', 'Completed', 'Failed'] as const
export type QuestStatus = (typeof QUEST_STATUSES)[number]

/** Statuses the quest form can set. Completed/Failed come from recording results. */
export const OPEN_QUEST_STATUSES = ['Not Started', 'In Progress'] as const
export type OpenQuestStatus = (typeof OPEN_QUEST_STATUSES)[number]

export interface QuestStage {
  id: string
  title: string
  order: number
  isComplete: boolean
}

/** GET /api/quests and /api/quests/:id. Calculated fields come from the backend. */
export interface QuestResponse {
  id: string
  guildId: string
  /** null if the group was disbanded */
  groupId: string | null
  title: string
  description: string
  type: QuestType
  difficulty: QuestDifficulty
  /** YYYY-MM-DD */
  dueDate: string
  status: QuestStatus
  completedAt: string | null
  createdAt: string
  group: GroupSummary | null
  /** In order. Always empty for ordinary quests. */
  stages: QuestStage[]
  stagesCompleted: number
  stageCount: number
  /** % of stages checked off; null when there are no stages */
  stageProgress: number | null
  /** Past its due date and not yet Completed or Failed */
  isOverdue: boolean
}

export interface QuestInput {
  title: string
  description: string
  type: QuestType
  difficulty: QuestDifficulty
  dueDate: string
  groupId: string
  status: OpenQuestStatus
  /** Existing stages keep their id (and checked state); new stages have none. */
  stages: { id?: string; title: string }[]
}

export interface QuestFilters {
  type?: QuestType
  groupId?: string
  status?: QuestStatus
}
