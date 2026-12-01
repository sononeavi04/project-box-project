// Applies db/migrations/*.sql to the Prisma Postgres database, in file-name order.
// Run with: node --env-file=.env scripts/db-migrate.mjs
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { getPool, closePool } from '../server/postgres.js'

const migrationsDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..', 'db', 'migrations')

async function main() {
  const files = fs
    .readdirSync(migrationsDir)
    .filter((file) => file.endsWith('.sql'))
    .sort()

  if (files.length === 0) {
    throw new Error(`No .sql migrations found in ${migrationsDir}`)
  }

  const client = await getPool().connect()
  try {
    await client.query('begin')
    await client.query(
      `create table if not exists schema_migrations (
         name text primary key,
         applied_at timestamptz not null default now()
       )`,
    )

    for (const file of files) {
      const applied = await client.query('select 1 from schema_migrations where name = $1', [file])
      if (applied.rowCount > 0) {
        console.log(`skip ${file} (already applied)`)
        continue
      }
      await client.query(fs.readFileSync(path.join(migrationsDir, file), 'utf8'))
      await client.query('insert into schema_migrations (name) values ($1)', [file])
      console.log(`applied ${file}`)
    }

    await client.query('commit')
  } catch (error) {
    await client.query('rollback')
    throw error
  } finally {
    client.release()
  }
}

try {
  await main()
} catch (error) {
  console.error(`migration failed: ${error.message}`)
  process.exitCode = 1
} finally {
  await closePool()
}
