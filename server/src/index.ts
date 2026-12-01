import { app } from './app.js'
import { DEMO_GUILD_ID } from './auth/currentGuild.js'
import { pool } from './db/pool.js'

const port = Number(process.env.PORT ?? 3000)

// Fail fast with a helpful message instead of erroring on the first request.
try {
  const { rowCount } = await pool.query('SELECT 1 FROM guilds WHERE id = $1', [DEMO_GUILD_ID])
  if (!rowCount) {
    console.warn('Demo guild not found. Run: npm run db:setup')
  }
} catch (error) {
  console.error('Could not reach the database:', (error as Error).message)
  console.error('Check server/.env, then run: npm run db:check')
  process.exit(1)
}

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}/api`)
})
