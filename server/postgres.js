import pg from 'pg'

const { Pool } = pg

// Server-only module: Prisma Postgres is reached from Express route handlers only.
// The connection string is read from the environment, never written in source.
let pool = null

export function getPool() {
  if (!pool) {
    const connectionString = process.env.DATABASE_URL
    if (!connectionString) {
      throw new Error('DATABASE_URL is not set. Add it to the git-ignored .env file.')
    }
    pool = new Pool({ connectionString, max: 5 })
  }
  return pool
}

/** Parameterized query helper — pass values as $1, $2, … never interpolate them. */
export const query = (text, params = []) => getPool().query(text, params)

export async function closePool() {
  if (pool) {
    await pool.end()
    pool = null
  }
}
