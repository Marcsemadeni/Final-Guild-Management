import { Router } from 'express'
import { pool } from '../db/pool.js'
import { completionPercent, type QuestStatus, type QuestType } from '../stats/scoring.js'
import { groupStatsFor, loadAdventurerStats, loadGroupStats, loadThresholds, statsFor, today } from '../stats/guildStats.js'

export const dashboardRouter = Router()

// GET /api/dashboard: summary numbers, the At Risk panel, and chart data already shaped
// for each chart, all calculated on request.
dashboardRouter.get('/', async (_req, res) => {
  const guildId = res.locals.guildId
  const thresholds = await loadThresholds(guildId)
  const [adventurerStats, groupStats, adventurers, groups, quests, questRatings] = await Promise.all([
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
    // Chart 3: each rated quest of a group, oldest first, with the average of its ratings.
    pool.query<{
      groupId: string
      questId: string
      title: string
      type: QuestType
      completedAt: string
      rating: number
      ratingCount: number
    }>(
      `SELECT q.group_id AS "groupId", q.id AS "questId", q.title, q.type,
              q.completed_at AS "completedAt",
              ROUND(AVG(qr.rating))::int AS rating, COUNT(*)::int AS "ratingCount"
       FROM quests q
       JOIN quest_results qr ON qr.quest_id = q.id
       WHERE q.guild_id = $1 AND q.group_id IS NOT NULL AND q.completed_at IS NOT NULL
       GROUP BY q.id
       ORDER BY q.completed_at, q.title`,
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

  // Chart 1: average performance score by group (every group, alphabetical; null = no ratings).
  const groupScores = groups.rows.map(({ id, name, bannerColor }) => ({
    id,
    name,
    bannerColor,
    averageScore: groupStatsFor(groupStats, id).averageScore,
  }))

  // Chart 2: ordinary vs. epic completion % by group (null = none of that type has ended).
  const groupCompletion = groups.rows.map(({ id, name, bannerColor }) => {
    const { ordinaryCompletion, epicCompletion } = groupStatsFor(groupStats, id)
    return { id, name, bannerColor, ordinaryCompletion, epicCompletion }
  })

  // Chart 3: performance over time, one series per group (the page picks which to show).
  const performanceOverTime = groups.rows.map(({ id }) => ({
    groupId: id,
    points: questRatings.rows
      .filter((r) => r.groupId === id)
      .map(({ questId, title, type, completedAt, rating, ratingCount }) => ({
        questId,
        title,
        type,
        completedAt,
        rating,
        ratingCount,
      })),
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
    charts: { groupScores, groupCompletion, performanceOverTime },
  })
})
