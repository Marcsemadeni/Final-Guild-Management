import bcrypt from 'bcrypt'
import { Router } from 'express'
import { endSession, requireAuth, startSession } from '../auth/session.js'
import { pool } from '../db/pool.js'
import { HttpError } from '../http/errors.js'
import { loginInput, registerInput } from '../validation.js'

export const authRouter = Router()

const BCRYPT_ROUNDS = 12

// Compared against when the email doesn't exist, so a wrong email takes as long as a
// wrong password and response times don't reveal which emails are registered.
const DUMMY_HASH = bcrypt.hashSync('not-a-real-password', BCRYPT_ROUNDS)

const SELECT_ME = `
  SELECT json_build_object(
           'id', gm.id, 'displayName', gm.display_name, 'email', gm.email
         ) AS "guildMaster",
         json_build_object(
           'id', g.id, 'name', g.name,
           'scoreThreshold', g.score_threshold, 'completionThreshold', g.completion_threshold
         ) AS guild
  FROM guild_masters gm
  JOIN guilds g ON g.owner_id = gm.id`

/** The { guildMaster, guild } body returned by register, login, and me. Never includes the hash. */
async function findMe(guildMasterId: string) {
  const { rows } = await pool.query(`${SELECT_ME} WHERE gm.id = $1`, [guildMasterId])
  return rows[0] ?? null
}

// POST /api/auth/register: create a guild master and their guild, then log them in
authRouter.post('/register', async (req, res) => {
  const input = registerInput.parse(req.body)
  const passwordHash = await bcrypt.hash(input.password, BCRYPT_ROUNDS)

  const client = await pool.connect()
  let ids: { guildMasterId: string; guildId: string }
  try {
    await client.query('BEGIN')
    const master = await client.query(
      `INSERT INTO guild_masters (display_name, email, password_hash) VALUES ($1, $2, $3) RETURNING id`,
      [input.displayName, input.email, passwordHash],
    )
    const guild = await client.query(`INSERT INTO guilds (owner_id, name) VALUES ($1, $2) RETURNING id`, [
      master.rows[0].id,
      input.guildName,
    ])
    await client.query('COMMIT')
    ids = { guildMasterId: master.rows[0].id, guildId: guild.rows[0].id }
  } catch (error) {
    await client.query('ROLLBACK')
    if ((error as { code?: string }).code === '23505') {
      throw new HttpError(400, 'That email is already registered', {
        email: ['That email is already registered. Try logging in instead.'],
      })
    }
    throw error
  } finally {
    client.release()
  }

  startSession(res, ids.guildMasterId, ids.guildId)
  res.status(201).json(await findMe(ids.guildMasterId))
})

// POST /api/auth/login
authRouter.post('/login', async (req, res) => {
  const input = loginInput.parse(req.body)
  const { rows } = await pool.query(
    `SELECT gm.id, gm.password_hash AS "passwordHash", g.id AS "guildId"
     FROM guild_masters gm JOIN guilds g ON g.owner_id = gm.id
     WHERE gm.email = $1`,
    [input.email],
  )
  const account = rows[0]
  const passwordOk = await bcrypt.compare(input.password, account?.passwordHash ?? DUMMY_HASH)
  // Same message either way, so the form doesn't reveal which emails have accounts.
  if (!account || !passwordOk) throw new HttpError(401, 'Incorrect email or password')

  startSession(res, account.id, account.guildId)
  res.json(await findMe(account.id))
})

// POST /api/auth/logout: works whether or not the session is still valid
authRouter.post('/logout', (_req, res) => {
  endSession(res)
  res.status(204).end()
})

// GET /api/auth/me: who is logged in. 401 when no one is (the frontend treats that as logged out).
authRouter.get('/me', requireAuth, async (_req, res) => {
  const me = await findMe(res.locals.guildMasterId)
  if (!me) {
    // Valid token, but the account was deleted (e.g. the database was reset).
    endSession(res)
    throw new HttpError(401, 'Please log in to continue')
  }
  res.json(me)
})
