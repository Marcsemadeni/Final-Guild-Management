import { app } from './app.js'
import { pool } from './db/pool.js'

const port = Number(process.env.PORT ?? 3000)

// Fail fast with a helpful message instead of erroring on the first request.
try {
  await pool.query('SELECT 1 FROM guild_masters LIMIT 1')
} catch (error) {
  console.error('Could not reach the database:', (error as Error).message)
  console.error('Check server/.env, then run: npm run db:check (and npm run db:setup if tables are missing)')
  process.exit(1)
}

app.listen(port, () => {
  console.log(`API listening on http://localhost:${port}/api`)
})
