import { pool } from '../db/pool.js'
import {
  adventurerScore,
  completionStats,
  groupAverageScore,
  type CompletionStats,
  type QuestStatus,
  type QuestType,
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
}

export interface GroupStats extends CompletionStats {
  averageScore: number | null
}

/**
 * Every adventurer's score in one guild, calculated from stored ratings on request
 * (never stored). Adventurers with no ratings aren't in the map: use statsFor().
 */
export async function loadAdventurerStats(guildId: string): Promise<Map<string, AdventurerStats>> {
  const { rows } = await pool.query<{ adventurerId: string; rating: number; questType: QuestType }>(
    `SELECT qr.adventurer_id AS "adventurerId", qr.rating, q.type AS "questType"
     FROM quest_results qr
     JOIN quests q ON q.id = qr.quest_id
     WHERE q.guild_id = $1`,
    [guildId],
  )
  const byAdventurer = new Map<string, { rating: number; questType: QuestType }[]>()
  for (const row of rows) {
    const list = byAdventurer.get(row.adventurerId) ?? []
    list.push(row)
    byAdventurer.set(row.adventurerId, list)
  }
  const stats = new Map<string, AdventurerStats>()
  for (const [id, ratings] of byAdventurer) {
    stats.set(id, { performanceScore: adventurerScore(ratings), ratedQuestCount: ratings.length })
  }
  return stats
}

export function statsFor(stats: Map<string, AdventurerStats>, adventurerId: string): AdventurerStats {
  return stats.get(adventurerId) ?? { performanceScore: null, ratedQuestCount: 0 }
}

/** Average score and completion percentages for every group in one guild. */
export async function loadGroupStats(guildId: string): Promise<Map<string, GroupStats>> {
  const [adventurerStats, members, quests] = await Promise.all([
    loadAdventurerStats(guildId),
    pool.query<{ id: string; groupId: string; status: string }>(
      `SELECT id, group_id AS "groupId", status FROM adventurers WHERE guild_id = $1 AND group_id IS NOT NULL`,
      [guildId],
    ),
    pool.query<{ groupId: string; type: QuestType; status: QuestStatus; dueDate: string }>(
      `SELECT group_id AS "groupId", type, status, due_date::text AS "dueDate"
       FROM quests WHERE guild_id = $1 AND group_id IS NOT NULL`,
      [guildId],
    ),
  ])

  const date = today()
  const groupIds = new Set([...members.rows.map((m) => m.groupId), ...quests.rows.map((q) => q.groupId)])
  const stats = new Map<string, GroupStats>()
  for (const groupId of groupIds) {
    const groupMembers = members.rows
      .filter((m) => m.groupId === groupId)
      .map((m) => ({ status: m.status, score: statsFor(adventurerStats, m.id).performanceScore }))
    const groupQuests = quests.rows.filter((q) => q.groupId === groupId)
    stats.set(groupId, {
      averageScore: groupAverageScore(groupMembers),
      ...completionStats(groupQuests, date),
    })
  }
  return stats
}

export function groupStatsFor(stats: Map<string, GroupStats>, groupId: string): GroupStats {
  return (
    stats.get(groupId) ?? { averageScore: null, ordinaryCompletion: null, epicCompletion: null, overallCompletion: null }
  )
}
