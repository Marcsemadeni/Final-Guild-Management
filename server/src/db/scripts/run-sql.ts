import { readFile } from 'node:fs/promises'
import { env } from '../../env.js'
import { pool } from '../pool.js'

// Usage: tsx src/db/scripts/run-sql.ts <file in src/db/>
// Runs the whole file in one transaction, so a failure leaves the database unchanged.
const file = process.argv[2]
if (!file) {
  console.error('Usage: run-sql.ts <schema.sql | seed.sql>')
  process.exit(1)
}

const sql = await readFile(new URL(`../${file}`, import.meta.url), 'utf8')
const client = await pool.connect()

try {
  await client.query('BEGIN')
  await client.query(sql)
  await client.query('COMMIT')
  console.log(`Applied ${file} to "${env.PGDATABASE}".`)
} catch (error) {
  await client.query('ROLLBACK')
  console.error(`${file} failed, nothing was changed:`, (error as Error).message)
  process.exitCode = 1
} finally {
  client.release()
  await pool.end()
}
