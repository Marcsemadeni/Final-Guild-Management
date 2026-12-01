import { Router } from 'express'
import { pool } from '../db/pool.js'
import { HttpError, notFound, parseId } from '../http/errors.js'
import { adventurerInput, adventurerQuery } from '../validation.js'

export const adventurersRouter = Router()

// Every query is scoped by guild_id, so a guild master can only reach their own adventurers.
// "group" is a small summary of the adventurer's group, or null when Unassigned.
const SELECT_ADVENTURER = `
  SELECT a.id,
         a.guild_id         AS "guildId",
         a.group_id         AS "groupId",
         a.name,
         a.adventurer_class AS "adventurerClass",
         a.level,
         a.status,
         a.notes,
         a.created_at       AS "createdAt",
         CASE WHEN g.id IS NULL THEN NULL
              ELSE json_build_object('id', g.id, 'name', g.name, 'bannerColor', g.banner_color)
         END                AS "group"
  FROM adventurers a
  LEFT JOIN groups g ON g.id = a.group_id`

async function findAdventurer(id: string, guildId: string) {
  const { rows } = await pool.query(`${SELECT_ADVENTURER} WHERE a.id = $1 AND a.guild_id = $2`, [id, guildId])
  if (rows.length === 0) throw notFound('Adventurer')
  return rows[0]
}

/** A groupId in the body must belong to the same guild. */
async function assertGroupInGuild(groupId: string | null, guildId: string) {
  if (groupId === null) return
  const { rowCount } = await pool.query('SELECT 1 FROM groups WHERE id = $1 AND guild_id = $2', [groupId, guildId])
  if (!rowCount) {
    throw new HttpError(400, 'Invalid input', { groupId: ['That group does not exist'] })
  }
}

// GET /api/adventurers?groupId=<id|unassigned>&status=<status>
adventurersRouter.get('/', async (req, res) => {
  const query = adventurerQuery.parse(req.query)
  const conditions = ['a.guild_id = $1']
  const params: unknown[] = [res.locals.guildId]

  if (query.groupId === 'unassigned') {
    conditions.push('a.group_id IS NULL')
  } else if (query.groupId) {
    params.push(query.groupId)
    conditions.push(`a.group_id = $${params.length}`)
  }
  if (query.status) {
    params.push(query.status)
    conditions.push(`a.status = $${params.length}`)
  }

  const { rows } = await pool.query(
    `${SELECT_ADVENTURER} WHERE ${conditions.join(' AND ')} ORDER BY a.name`,
    params,
  )
  res.json(rows)
})

// POST /api/adventurers: recruit
adventurersRouter.post('/', async (req, res) => {
  const input = adventurerInput.parse(req.body)
  await assertGroupInGuild(input.groupId, res.locals.guildId)
  const { rows } = await pool.query(
    `INSERT INTO adventurers (guild_id, group_id, name, adventurer_class, level, status, notes)
     VALUES ($1, $2, $3, $4, $5, $6, $7) RETURNING id`,
    [res.locals.guildId, input.groupId, input.name, input.adventurerClass, input.level, input.status, input.notes],
  )
  res.status(201).json(await findAdventurer(rows[0].id, res.locals.guildId))
})

// GET /api/adventurers/:id: profile (quest history is added with quests, roadmap step 6+)
adventurersRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Adventurer')
  res.json(await findAdventurer(id, res.locals.guildId))
})

// PUT /api/adventurers/:id: edit (full replace, including notes)
adventurersRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Adventurer')
  const input = adventurerInput.parse(req.body)
  await assertGroupInGuild(input.groupId, res.locals.guildId)
  const { rowCount } = await pool.query(
    `UPDATE adventurers
     SET group_id = $1, name = $2, adventurer_class = $3, level = $4, status = $5, notes = $6
     WHERE id = $7 AND guild_id = $8`,
    [input.groupId, input.name, input.adventurerClass, input.level, input.status, input.notes, id, res.locals.guildId],
  )
  if (!rowCount) throw notFound('Adventurer')
  res.json(await findAdventurer(id, res.locals.guildId))
})

// DELETE /api/adventurers/:id: dismiss. Their quest results are removed too (ON DELETE CASCADE).
adventurersRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Adventurer')
  const { rowCount } = await pool.query('DELETE FROM adventurers WHERE id = $1 AND guild_id = $2', [
    id,
    res.locals.guildId,
  ])
  if (!rowCount) throw notFound('Adventurer')
  res.status(204).end()
})
