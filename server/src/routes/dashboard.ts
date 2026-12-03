import { Router } from 'express'
import { pool } from '../db/pool.js'
import { completionPercent, type QuestStatus, type QuestType } from '../stats/scoring.js'
import { groupStatsFor, loadAdventurerStats, loadGroupStats, loadThresholds, statsFor, today } from '../stats/guildStats.js'

export const dashboardRouter = Router()

// GET /api/dashboard: summary numbers and the At Risk panel, calculated on request.
// Chart data is added with roadmap step 11.
dashboardRouter.get('/', async (_req, res) => {
  const guildId = res.locals.guildId
  const thresholds = await loadThresholds(guildId)
  const [adventurerStats, groupStats, adventurers, groups, quests] = await Promise.all([
    loadAdventurerStats(guildId, thresholds),
    loadGroupStats(guildId, thresholds),
    pool.query(
      `SELECT a.id, a.name, a.adventurer_class AS "adventurerClass", a.status,
              CASE WHEN g.id IS NULL THEN NULL
                   ELSE json_build_object('id', g.id, 'name', g.name, 'bannerColor', g.banner_color)
              END AS "group"
       FROM adventurers a LEFT JOIN groups g ON g.id = a.group_id
       WHERE a.guild_id = $1`,
      [guildId],
    ),
    pool.query(
      `SELECT id, name, banner_color AS "bannerColor" FROM groups WHERE guild_id = $1 ORDER BY name`,
      [guildId],
    ),
    pool.query<{ type: QuestType; status: QuestStatus; dueDate: string }>(
      `SELECT type, status, due_date::text AS "dueDate" FROM quests WHERE guild_id = $1`,
      [guildId],
    ),
  ])

  const atRiskAdventurers = adventurers.rows
    .map((a) => ({ ...a, ...statsFor(adventurerStats, a.id) }))
    .filter((a) => a.isAtRisk)
    .sort((a, b) => (a.performanceScore ?? 0) - (b.performanceScore ?? 0) || a.name.localeCompare(b.name))
    .map(({ id, name, adventurerClass, status, group, performanceScore }) => ({
      id,
      name,
      adventurerClass,
      status,
      group,
      performanceScore,
    }))

  const atRiskGroups = groups.rows
    .map((g) => ({ ...g, ...groupStatsFor(groupStats, g.id) }))
    .filter((g) => g.isAtRisk)
    .map(({ id, name, bannerColor, averageScore, overallCompletion, atRiskReasons }) => ({
      id,
      name,
      bannerColor,
      averageScore,
      overallCompletion,
      atRiskReasons,
    }))

  res.json({
    thresholds,
    summary: {
      adventurerCount: adventurers.rows.length,
      groupCount: groups.rows.length,
      // Guild-wide: every quest, including any whose group was disbanded.
      guildCompletion: completionPercent(quests.rows, today()),
      atRiskAdventurerCount: atRiskAdventurers.length,
      atRiskGroupCount: atRiskGroups.length,
    },
    atRisk: { adventurers: atRiskAdventurers, groups: atRiskGroups },
  })
})
