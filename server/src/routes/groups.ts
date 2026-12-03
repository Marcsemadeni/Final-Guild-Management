import { Router } from 'express'
import { pool } from '../db/pool.js'
import { notFound, parseId } from '../http/errors.js'
import { groupStatsFor, loadGroupStats } from '../stats/guildStats.js'
import { groupInput } from '../validation.js'

export const groupsRouter = Router()

// Every query is scoped by guild_id, so a guild master can only reach their own groups.
const SELECT_GROUP = `
  SELECT g.id,
         g.guild_id     AS "guildId",
         g.name,
         g.description,
         g.banner_color AS "bannerColor",
         g.created_at   AS "createdAt",
         (SELECT count(*)::int FROM adventurers a WHERE a.group_id = g.id) AS "memberCount"
  FROM groups g`

async function findGroup(id: string, guildId: string) {
  const { rows } = await pool.query(`${SELECT_GROUP} WHERE g.id = $1 AND g.guild_id = $2`, [id, guildId])
  if (rows.length === 0) throw notFound('Group')
  return (await withStats(rows, guildId))[0]
}

/** Adds averageScore and completion percentages, calculated on request (docs/features/scoring.md). */
async function withStats<T extends { id: string }>(groups: T[], guildId: string) {
  const stats = await loadGroupStats(guildId)
  return groups.map((group) => ({ ...group, ...groupStatsFor(stats, group.id) }))
}

// GET /api/groups: list groups with member counts
groupsRouter.get('/', async (_req, res) => {
  const { rows } = await pool.query(`${SELECT_GROUP} WHERE g.guild_id = $1 ORDER BY g.created_at, g.name`, [
    res.locals.guildId,
  ])
  res.json(await withStats(rows, res.locals.guildId))
})

// POST /api/groups: form a new group
groupsRouter.post('/', async (req, res) => {
  const input = groupInput.parse(req.body)
  const { rows } = await pool.query(
    `INSERT INTO groups (guild_id, name, description, banner_color)
     VALUES ($1, $2, $3, $4) RETURNING id`,
    [res.locals.guildId, input.name, input.description, input.bannerColor],
  )
  res.status(201).json(await findGroup(rows[0].id, res.locals.guildId))
})

// GET /api/groups/:id
groupsRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Group')
  res.json(await findGroup(id, res.locals.guildId))
})

// PUT /api/groups/:id: edit name, description, banner color
groupsRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Group')
  const input = groupInput.parse(req.body)
  const { rowCount } = await pool.query(
    `UPDATE groups SET name = $1, description = $2, banner_color = $3
     WHERE id = $4 AND guild_id = $5`,
    [input.name, input.description, input.bannerColor, id, res.locals.guildId],
  )
  if (!rowCount) throw notFound('Group')
  res.json(await findGroup(id, res.locals.guildId))
})

// DELETE /api/groups/:id: disband. Members become Unassigned (ON DELETE SET NULL), not deleted.
groupsRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Group')
  const { rowCount } = await pool.query('DELETE FROM groups WHERE id = $1 AND guild_id = $2', [
    id,
    res.locals.guildId,
  ])
  if (!rowCount) throw notFound('Group')
  res.status(204).end()
})
