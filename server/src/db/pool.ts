import pg from 'pg'
import { env } from '../env.js'

export function createPool(database: string = env.PGDATABASE) {
  return new pg.Pool({
    host: env.PGHOST,
    port: env.PGPORT,
    user: env.PGUSER,
    password: env.PGPASSWORD,
    database,
    // Encrypted connection without verifying the server certificate, the same as
    // "SSL Mode=Require;Trust Server Certificate=true" in the course's .NET setup.
    ssl: env.PGSSLMODE === 'require' ? { rejectUnauthorized: false } : false,
  })
}

/** Shared pool for the app's database. */
export const pool = createPool()
