import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const dataDir = path.join(rootDir, 'server', 'data')
const uploadsDir = path.join(dataDir, 'uploads')

const targets = [
  'projectbox.db',
  'projectbox.db-wal',
  'projectbox.db-shm',
  'projectbox.db-journal',
]

let removed = 0
for (const file of targets) {
  const full = path.join(dataDir, file)
  if (fs.existsSync(full)) {
    fs.rmSync(full, { force: true })
    removed += 1
  }
}

if (process.argv.includes('--with-uploads') && fs.existsSync(uploadsDir)) {
  fs.rmSync(uploadsDir, { recursive: true, force: true })
  console.log('Removed uploaded product images.')
}

console.log(
  removed
    ? `Database removed (${removed} file(s)). Start the app to recreate and reseed it.`
    : 'No database file found — nothing to remove. Start the app to create a fresh one.',
)
