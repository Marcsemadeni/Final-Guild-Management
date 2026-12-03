import { Router } from 'express'
import type { PoolClient } from 'pg'
import { pool } from '../db/pool.js'
import { HttpError, notFound, parseId } from '../http/errors.js'
import { questInput, questQuery, stageToggleInput } from '../validation.js'

export const questsRouter = Router()

/** Today's date (YYYY-MM-DD) in the server's local time zone, for Overdue checks. */
function today() {
  const now = new Date()
  const pad = (n: number) => String(n).padStart(2, '0')
  return `${now.getFullYear()}-${pad(now.getMonth() + 1)}-${pad(now.getDate())}`
}

// Every query is scoped by guild_id, so a guild master can only reach their own quests.
// Calculated here, never stored (docs/features/scoring.md):
//   stageProgress: % of an epic quest's stages checked off (null with no stages)
//   isOverdue:     past its due date and not yet Completed or Failed
// $1 is always today's date.
const SELECT_QUEST = `
  SELECT q.id,
         q.guild_id          AS "guildId",
         q.group_id          AS "groupId",
         q.title,
         q.description,
         q.type,
         q.difficulty,
         q.due_date::text    AS "dueDate",
         q.status,
         q.completed_at      AS "completedAt",
         q.created_at        AS "createdAt",
         CASE WHEN g.id IS NULL THEN NULL
              ELSE json_build_object('id', g.id, 'name', g.name, 'bannerColor', g.banner_color)
         END                 AS "group",
         s.stages,
         s.completed         AS "stagesCompleted",
         s.total             AS "stageCount",
         CASE WHEN s.total = 0 THEN NULL ELSE round(100.0 * s.completed / s.total)::int END AS "stageProgress",
         (q.status NOT IN ('Completed', 'Failed') AND q.due_date < $1::date) AS "isOverdue"
  FROM quests q
  LEFT JOIN groups g ON g.id = q.group_id
  CROSS JOIN LATERAL (
    SELECT COALESCE(
             json_agg(json_build_object('id', st.id, 'title', st.title, 'order', st.position,
                                        'isComplete', st.is_complete) ORDER BY st.position)
               FILTER (WHERE st.id IS NOT NULL),
             '[]') AS stages,
           count(st.id) FILTER (WHERE st.is_complete)::int AS completed,
           count(st.id)::int AS total
    FROM quest_stages st
    WHERE st.quest_id = q.id
  ) s`

async function findQuest(id: string, guildId: string) {
  const { rows } = await pool.query(`${SELECT_QUEST} WHERE q.id = $2 AND q.guild_id = $3`, [today(), id, guildId])
  if (rows.length === 0) throw notFound('Quest')
  return rows[0]
}

/** The assigned group must belong to the same guild. */
async function assertGroupInGuild(client: PoolClient, groupId: string, guildId: string) {
  const { rowCount } = await client.query('SELECT 1 FROM groups WHERE id = $1 AND guild_id = $2', [groupId, guildId])
  if (!rowCount) throw new HttpError(400, 'Invalid input', { groupId: ['That group does not exist'] })
}

/** Run fn in a transaction: all of a quest's changes (details + stages) save together or not at all. */
async function inTransaction<T>(fn: (client: PoolClient) => Promise<T>): Promise<T> {
  const client = await pool.connect()
  try {
    await client.query('BEGIN')
    const result = await fn(client)
    await client.query('COMMIT')
    return result
  } catch (error) {
    await client.query('ROLLBACK')
    throw error
  } finally {
    client.release()
  }
}

// GET /api/quests?type=Ordinary|Epic&groupId=<id>&status=<status>
questsRouter.get('/', async (req, res) => {
  const query = questQuery.parse(req.query)
  const conditions = ['q.guild_id = $2']
  const params: unknown[] = [today(), res.locals.guildId]

  for (const [column, value] of [
    ['q.type', query.type],
    ['q.group_id', query.groupId],
    ['q.status', query.status],
  ] as const) {
    if (value) {
      params.push(value)
      conditions.push(`${column} = $${params.length}`)
    }
  }

  const { rows } = await pool.query(
    `${SELECT_QUEST} WHERE ${conditions.join(' AND ')} ORDER BY q.due_date, q.title`,
    params,
  )
  res.json(rows)
})

// POST /api/quests: post a quest (epic quests include their stages)
questsRouter.post('/', async (req, res) => {
  const input = questInput.parse(req.body)
  const guildId = res.locals.guildId

  const id = await inTransaction(async (client) => {
    await assertGroupInGuild(client, input.groupId, guildId)
    const { rows } = await client.query(
      `INSERT INTO quests (guild_id, group_id, title, description, type, difficulty, due_date, status)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8) RETURNING id`,
      [guildId, input.groupId, input.title, input.description, input.type, input.difficulty, input.dueDate, input.status],
    )
    const questId: string = rows[0].id
    for (const [position, stage] of input.stages.entries()) {
      await client.query('INSERT INTO quest_stages (quest_id, title, position) VALUES ($1, $2, $3)', [
        questId,
        stage.title,
        position,
      ])
    }
    return questId
  })

  res.status(201).json(await findQuest(id, guildId))
})

// GET /api/quests/:id
questsRouter.get('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Quest')
  res.json(await findQuest(id, res.locals.guildId))
})

// PUT /api/quests/:id: edit details and the stage list.
// Stages sent with an id keep their checked state; new ones start unchecked; stages left
// out are removed. A Completed/Failed quest keeps its status (results decide it).
questsRouter.put('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Quest')
  const input = questInput.parse(req.body)
  const guildId = res.locals.guildId

  await inTransaction(async (client) => {
    const existing = await client.query('SELECT status FROM quests WHERE id = $1 AND guild_id = $2 FOR UPDATE', [
      id,
      guildId,
    ])
    if (!existing.rowCount) throw notFound('Quest')
    await assertGroupInGuild(client, input.groupId, guildId)

    const current = existing.rows[0].status as string
    const status = current === 'Completed' || current === 'Failed' ? current : input.status
    await client.query(
      `UPDATE quests
       SET group_id = $1, title = $2, description = $3, type = $4, difficulty = $5, due_date = $6, status = $7
       WHERE id = $8`,
      [input.groupId, input.title, input.description, input.type, input.difficulty, input.dueDate, status, id],
    )

    const { rows: stageRows } = await client.query('SELECT id FROM quest_stages WHERE quest_id = $1', [id])
    const existingIds = new Set(stageRows.map((row) => row.id as string))
    const keptIds = input.stages.flatMap((stage) => (stage.id ? [stage.id] : []))
    if (keptIds.some((stageId) => !existingIds.has(stageId))) {
      throw new HttpError(400, 'Invalid input', { stages: ['One of the stages no longer exists. Reload and try again.'] })
    }

    await client.query('DELETE FROM quest_stages WHERE quest_id = $1 AND NOT (id = ANY($2::uuid[]))', [id, keptIds])
    for (const [position, stage] of input.stages.entries()) {
      if (stage.id) {
        await client.query('UPDATE quest_stages SET title = $1, position = $2 WHERE id = $3', [
          stage.title,
          position,
          stage.id,
        ])
      } else {
        await client.query('INSERT INTO quest_stages (quest_id, title, position) VALUES ($1, $2, $3)', [
          id,
          stage.title,
          position,
        ])
      }
    }
  })

  res.json(await findQuest(id, guildId))
})

// DELETE /api/quests/:id: its stages and results are removed too (ON DELETE CASCADE)
questsRouter.delete('/:id', async (req, res) => {
  const id = parseId(req.params.id, 'Quest')
  const { rowCount } = await pool.query('DELETE FROM quests WHERE id = $1 AND guild_id = $2', [
    id,
    res.locals.guildId,
  ])
  if (!rowCount) throw notFound('Quest')
  res.status(204).end()
})

// PATCH /api/quests/:id/stages/:stageId  { isComplete }: check or uncheck an epic stage.
// Checking the first stage of a Not Started quest moves it to In Progress.
questsRouter.patch('/:id/stages/:stageId', async (req, res) => {
  const id = parseId(req.params.id, 'Quest')
  const stageId = parseId(req.params.stageId, 'Stage')
  const { isComplete } = stageToggleInput.parse(req.body)
  const guildId = res.locals.guildId

  await inTransaction(async (client) => {
    const { rowCount } = await client.query(
      `UPDATE quest_stages st SET is_complete = $1
       FROM quests q
       WHERE st.id = $2 AND st.quest_id = $3 AND q.id = st.quest_id AND q.guild_id = $4`,
      [isComplete, stageId, id, guildId],
    )
    if (!rowCount) throw notFound('Stage')
    if (isComplete) {
      await client.query(`UPDATE quests SET status = 'In Progress' WHERE id = $1 AND status = 'Not Started'`, [id])
    }
  })

  res.json(await findQuest(id, guildId))
})
