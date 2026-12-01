import { env } from '../../env.js'
import { pool } from '../pool.js'

const appTables = [
  'guild_masters',
  'guilds',
  'groups',
  'adventurers',
  'quests',
  'quest_stages',
  'quest_results',
]

try {
  const { rows } = await pool.query<{ version: string }>('SELECT version()')
  console.log(`Connected to "${env.PGDATABASE}" on ${env.PGHOST}:${env.PGPORT} as ${env.PGUSER}`)
  console.log(rows[0].version)

  const existing = await pool.query<{ table_name: string }>(
    `SELECT table_name FROM information_schema.tables
     WHERE table_schema = current_schema() AND table_name = ANY($1)`,
    [appTables],
  )
  const found = new Set(existing.rows.map((r) => r.table_name))

  if (found.size === 0) {
    console.log('\nNo app tables yet. Run: npm run db:setup')
  } else {
    console.log('\nTable            Rows')
    for (const table of appTables) {
      if (!found.has(table)) {
        console.log(`${table.padEnd(16)} (missing)`)
        continue
      }
      // Table names come from the fixed list above, not user input.
      const count = await pool.query<{ n: string }>(`SELECT count(*) AS n FROM ${table}`)
      console.log(`${table.padEnd(16)} ${count.rows[0].n}`)
    }
  }
} catch (error) {
  console.error('Could not connect:', (error as Error).message)
  process.exitCode = 1
} finally {
  await pool.end()
}
