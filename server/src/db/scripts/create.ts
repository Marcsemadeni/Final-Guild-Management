import { env } from '../../env.js'
import { createPool } from '../pool.js'

// Connect to the built-in "postgres" maintenance database to create ours.
const admin = createPool('postgres')

try {
  const { rowCount } = await admin.query('SELECT 1 FROM pg_database WHERE datname = $1', [env.PGDATABASE])

  if (rowCount) {
    console.log(`Database "${env.PGDATABASE}" already exists.`)
  } else {
    // Identifiers can't be parameterized; only allow safe names.
    if (!/^[a-z_][a-z0-9_]*$/.test(env.PGDATABASE)) {
      throw new Error(`PGDATABASE must be lowercase letters, digits, or underscores: "${env.PGDATABASE}"`)
    }
    await admin.query(`CREATE DATABASE ${env.PGDATABASE}`)
    console.log(`Created database "${env.PGDATABASE}".`)
  }
} catch (error) {
  console.error('Could not create database:', (error as Error).message)
  process.exitCode = 1
} finally {
  await admin.end()
}
