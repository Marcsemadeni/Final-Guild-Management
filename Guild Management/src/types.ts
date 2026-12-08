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

/** GET /api/groups and /api/groups/:id. Stats are calculated by the backend (docs/features/scoring.md). */
export interface GroupResponse extends Group {
  memberCount: number
  /** Average of non-retired members' scores; null when none are scored */
  averageScore: number | null
  /** Completed ÷ ended quests, as a %; null when none have ended */
  ordinaryCompletion: number | null
  epicCompletion: number | null
  overallCompletion: number | null
  /** Below the minimum score and/or minimum completion (Settings → Warning Signs) */
  isAtRisk: boolean
  atRiskReasons: GroupRiskReason[]
}

export type GroupRiskReason = 'score' | 'completion'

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
  /** Weighted average rating (epic counts double); null = "No quests yet" */
  performanceScore: number | null
  ratedQuestCount: number
  /** Score below the minimum. Never true without a score, or for Retired adventurers. */
  isAtRisk: boolean
  /** Performance filter bucket; null with no score */
  performanceTier: PerformanceTier | null
}

/** One rated quest on an adventurer's profile. */
export interface QuestHistoryEntry {
  questId: string
  title: string
  type: 'Ordinary' | 'Epic'
  status: 'Not Started' | 'In Progress' | 'Completed' | 'Failed'
  completedAt: string | null
  rating: number
}

/** GET /api/adventurers/:id (and the PUT/POST responses): adds quest history, newest first. */
export interface AdventurerDetailResponse extends AdventurerResponse {
  questHistory: QuestHistoryEntry[]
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
  performance?: PerformanceTier
}

/** Performance filter buckets, decided on the backend (docs/features/filtering.md). */
export const PERFORMANCE_TIERS = ['atRisk', 'average', 'high'] as const
export type PerformanceTier = (typeof PERFORMANCE_TIERS)[number]
/** Matches HIGH_PERFORMANCE_SCORE on the server; used only for filter labels. */
export const HIGH_PERFORMANCE_SCORE = 80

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
  /** Recorded ratings, by adventurer name. Empty until results are recorded. */
  results: QuestResult[]
}

export interface QuestResult {
  adventurerId: string
  name: string
  adventurerClass: string
  /** 0–100 */
  rating: number
}

export const QUEST_OUTCOMES = ['Completed', 'Failed'] as const
export type QuestOutcome = (typeof QUEST_OUTCOMES)[number]

/** PUT /api/quests/:id/results */
export interface RecordResultsInput {
  outcome: QuestOutcome
  ratings: { adventurerId: string; rating: number }[]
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

// Warning Signs (docs/features/at-risk.md)

/** GET/PUT /api/settings */
export interface Thresholds {
  /** Minimum performance score, for adventurers and group averages (0–100) */
  scoreThreshold: number
  /** Minimum quest completion %, for groups (0–100) */
  completionThreshold: number
}

/** GET /api/dashboard */
export interface DashboardResponse {
  thresholds: Thresholds
  summary: {
    adventurerCount: number
    groupCount: number
    /** Guild-wide completed ÷ ended quests; null when none have ended */
    guildCompletion: number | null
    atRiskAdventurerCount: number
    atRiskGroupCount: number
  }
  atRisk: {
    /** Lowest score first */
    adventurers: {
      id: string
      name: string
      adventurerClass: string
      status: AdventurerStatus
      group: GroupSummary | null
      performanceScore: number
    }[]
    groups: {
      id: string
      name: string
      bannerColor: string
      averageScore: number | null
      overallCompletion: number | null
      atRiskReasons: GroupRiskReason[]
    }[]
  }
  /** Pre-shaped data for the dashboard charts */
  charts: {
    /** Chart 1: every group, alphabetical; averageScore null = no ratings yet */
    groupScores: GroupScorePoint[]
    /** Chart 2: every group, alphabetical; a null % = no quest of that type has ended */
    groupCompletion: GroupCompletionPoint[]
    /** Chart 3: one entry per group (same order as groupScores), points oldest first */
    performanceOverTime: { groupId: string; points: GroupTrendPoint[] }[]
  }
}

/** One rated quest on the performance-over-time chart. */
export interface TrendPoint {
  questId: string
  title: string
  type: 'Ordinary' | 'Epic'
  /** ISO timestamp the results were recorded */
  completedAt: string
  /** The adventurer's rating, or the group's average rating on this quest */
  rating: number
}

export interface GroupTrendPoint extends TrendPoint {
  /** How many adventurers were rated on this quest */
  ratingCount: number
}

export interface GroupCompletionPoint {
  id: string
  name: string
  bannerColor: string
  ordinaryCompletion: number | null
  epicCompletion: number | null
}

export interface GroupScorePoint {
  id: string
  name: string
  bannerColor: string
  averageScore: number | null
}
