import { existsSync } from 'node:fs'
import { fileURLToPath } from 'node:url'

// Load server/.env into process.env (built into Node 20.12+, no dotenv needed).
const envPath = fileURLToPath(new URL('../.env', import.meta.url))
if (existsSync(envPath)) {
  process.loadEnvFile(envPath)
}

const required = ['PGHOST', 'PGPORT', 'PGUSER', 'PGPASSWORD', 'PGDATABASE'] as const

const missing = required.filter((name) => !process.env[name])
if (missing.length > 0) {
  console.error(
    `Missing environment variables: ${missing.join(', ')}\n` +
      'Copy server/.env.example to server/.env and fill in your values.',
  )
  process.exit(1)
}

const sslMode = (process.env.PGSSLMODE ?? 'disable').toLowerCase()
if (sslMode !== 'require' && sslMode !== 'disable') {
  console.error(`PGSSLMODE must be "require" or "disable" (got "${process.env.PGSSLMODE}").`)
  process.exit(1)
}

export const env = {
  PGHOST: process.env.PGHOST!,
  PGPORT: Number(process.env.PGPORT),
  PGUSER: process.env.PGUSER!,
  PGPASSWORD: process.env.PGPASSWORD!,
  PGDATABASE: process.env.PGDATABASE!,
  PGSSLMODE: sslMode,
}
