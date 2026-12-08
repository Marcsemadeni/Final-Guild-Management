import { pool } from '../db/pool.js'
import {
  adventurerScore,
  completionStats,
  groupAverageScore,
  groupRiskReasons,
  isAdventurerAtRisk,
  performanceTier,
  type CompletionStats,
  type GroupRiskReason,
  type PerformanceTier,
  type QuestStatus,
  type QuestType,
  type Thresholds,
} from './scoring.js'

/** Today's date (YYYY-MM-DD) in the server's local time zone, for Overdue/ended checks. */
export function today() {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

export interface AdventurerStats {
  /** null until rated on at least one quest */
  performanceScore: number | null
  ratedQuestCount: number
  isAtRisk: boolean
  /** Bucket for the Performance filter; null with no score */
  performanceTier: PerformanceTier | null
}

export interface GroupStats extends CompletionStats {
  averageScore: number | null
  isAtRisk: boolean
  /** Which threshold(s) the group is below; empty when not at risk */
  atRiskReasons: GroupRiskReason[]
}

const NO_ADVENTURER_STATS: AdventurerStats = { performanceScore: null, ratedQuestCount: 0, isAtRisk: false, performanceTier: null }
const NO_GROUP_STATS: GroupStats = {
  averageScore: null,
  ordinaryCompletion: null,
  epicCompletion: null,
  overallCompletion: null,
  isAtRisk: false,
  atRiskReasons: [],
}

/** The guild's saved at-risk thresholds (Settings → Warning Signs). */
export async function loadThresholds(guildId: string): Promise<Thresholds> {
  const { rows } = await pool.query<Thresholds>(
    `SELECT score_threshold AS "scoreThreshold", completion_threshold AS "completionThreshold"
     FROM guilds WHERE id = $1`,
    [guildId],
  )
  // A missing guild only happens if the account was deleted mid-session; use the defaults.
  return rows[0] ?? { scoreThreshold: 60, completionThreshold: 50 }
}

/**
 * Every adventurer's score and at-risk flag in one guild, calculated from stored ratings
 * on request (never stored).
 */
export async function loadAdventurerStats(
  guildId: string,
  thresholds?: Thresholds,
): Promise<Map<string, AdventurerStats>> {
  const [ratings, adventurers, limits] = await Promise.all([
    pool.query<{ adventurerId: string; rating: number; questType: QuestType }>(
      `SELECT qr.adventurer_id AS "adventurerId", qr.rating, q.type AS "questType"
       FROM quest_results qr
       JOIN quests q ON q.id = qr.quest_id
       WHERE q.guild_id = $1`,
      [guildId],
    ),
    pool.query<{ id: string; status: string }>('SELECT id, status FROM adventurers WHERE guild_id = $1', [guildId]),
    thresholds ?? loadThresholds(guildId),
  ])

  const byAdventurer = new Map<string, { rating: number; questType: QuestType }[]>()
  for (const row of ratings.rows) {
    const list = byAdventurer.get(row.adventurerId) ?? []
    list.push(row)
    byAdventurer.set(row.adventurerId, list)
  }

  const stats = new Map<string, AdventurerStats>()
  for (const { id, status } of adventurers.rows) {
    const list = byAdventurer.get(id) ?? []
    const score = adventurerScore(list)
    stats.set(id, {
      performanceScore: score,
      ratedQuestCount: list.length,
      isAtRisk: isAdventurerAtRisk({ status, score }, limits),
      performanceTier: performanceTier({ status, score }, limits),
    })
  }
  return stats
}

export function statsFor(stats: Map<string, AdventurerStats>, adventurerId: string): AdventurerStats {
  return stats.get(adventurerId) ?? NO_ADVENTURER_STATS
}

/** Average score, completion percentages, and at-risk flag for every group in one guild. */
export async function loadGroupStats(guildId: string, thresholds?: Thresholds): Promise<Map<string, GroupStats>> {
  const limits = thresholds ?? (await loadThresholds(guildId))
  const [adventurerStats, members, groups, quests] = await Promise.all([
    loadAdventurerStats(guildId, limits),
    pool.query<{ id: string; groupId: string; status: string }>(
      `SELECT id, group_id AS "groupId", status FROM adventurers WHERE guild_id = $1 AND group_id IS NOT NULL`,
      [guildId],
    ),
    pool.query<{ id: string }>('SELECT id FROM groups WHERE guild_id = $1', [guildId]),
    pool.query<{ groupId: string; type: QuestType; status: QuestStatus; dueDate: string }>(
      `SELECT group_id AS "groupId", type, status, due_date::text AS "dueDate"
       FROM quests WHERE guild_id = $1 AND group_id IS NOT NULL`,
      [guildId],
    ),
  ])

  const date = today()
  const stats = new Map<string, GroupStats>()
  for (const { id: groupId } of groups.rows) {
    const groupMembers = members.rows
      .filter((m) => m.groupId === groupId)
      .map((m) => ({ status: m.status, score: statsFor(adventurerStats, m.id).performanceScore }))
    const groupQuests = quests.rows.filter((q) => q.groupId === groupId)
    const averageScore = groupAverageScore(groupMembers)
    const completion = completionStats(groupQuests, date)
    const reasons = groupRiskReasons({ averageScore, overallCompletion: completion.overallCompletion }, limits)
    stats.set(groupId, { averageScore, ...completion, isAtRisk: reasons.length > 0, atRiskReasons: reasons })
  }
  return stats
}

export function groupStatsFor(stats: Map<string, GroupStats>, groupId: string): GroupStats {
  return stats.get(groupId) ?? NO_GROUP_STATS
}
