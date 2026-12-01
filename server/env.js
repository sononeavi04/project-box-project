import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

/**
 * Optional .env loading with no extra dependency.
 * Node 20.12+/22 exposes process.loadEnvFile; on older runtimes we parse the file
 * ourselves. A missing .env is fine — every variable has a working default.
 */
const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const envPath = path.join(rootDir, '.env')

if (fs.existsSync(envPath)) {
  if (typeof process.loadEnvFile === 'function') {
    try {
      process.loadEnvFile(envPath)
    } catch {
      /* ignore malformed .env and fall back to defaults */
    }
  } else {
    for (const line of fs.readFileSync(envPath, 'utf8').split(/\r?\n/)) {
      const trimmed = line.trim()
      if (!trimmed || trimmed.startsWith('#')) continue
      const index = trimmed.indexOf('=')
      if (index < 1) continue
      const key = trimmed.slice(0, index).trim()
      const value = trimmed.slice(index + 1).trim().replace(/^["']|["']$/g, '')
      if (!(key in process.env)) process.env[key] = value
    }
  }
}

export const ROOT_DIR = rootDir
export const NODE_MAJOR = Number(process.versions.node.split('.')[0])
export const MIN_NODE_MAJOR = 22

if (NODE_MAJOR < MIN_NODE_MAJOR) {
  console.error(
    `\nProjectBox needs Node.js ${MIN_NODE_MAJOR} or newer (the built-in SQLite driver is unavailable in Node ${process.versions.node}).\n` +
      'Install the current LTS from https://nodejs.org and run the command again.\n',
  )
  process.exit(1)
}
