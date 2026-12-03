import { Router } from 'express'
import { pool } from '../db/pool.js'
import { loadThresholds } from '../stats/guildStats.js'
import { settingsInput } from '../validation.js'

export const settingsRouter = Router()

// GET /api/settings: the guild's at-risk thresholds
settingsRouter.get('/', async (_req, res) => {
  res.json(await loadThresholds(res.locals.guildId))
})

// PUT /api/settings  { scoreThreshold, completionThreshold }
settingsRouter.put('/', async (req, res) => {
  const input = settingsInput.parse(req.body)
  await pool.query('UPDATE guilds SET score_threshold = $1, completion_threshold = $2 WHERE id = $3', [
    input.scoreThreshold,
    input.completionThreshold,
    res.locals.guildId,
  ])
  res.json(await loadThresholds(res.locals.guildId))
})
