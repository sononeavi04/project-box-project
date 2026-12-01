import { spawn } from 'node:child_process'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const rootDir = path.join(path.dirname(fileURLToPath(import.meta.url)), '..')
const nodeMajor = Number(process.versions.node.split('.')[0])

if (nodeMajor < 22) {
  console.error(
    `\nProjectBox needs Node.js 22 or newer (running ${process.versions.node}).\n` +
      'Install the current LTS from https://nodejs.org and try again.\n',
  )
  process.exit(1)
}

const viteBin = path.join(rootDir, 'node_modules', 'vite', 'bin', 'vite.js')
if (!fs.existsSync(viteBin)) {
  console.error('\nDependencies are missing. Run "npm install" first, then "npm run dev".\n')
  process.exit(1)
}

const apiPort = process.env.API_PORT || '3001'
const webPort = process.env.WEB_PORT || '3000'

// Preview hostnames come from the host environment; never hardcoded, because they change.
const allowedHosts = [
  process.env.__VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS,
  process.env.PREVIEW_HOSTNAME,
  process.env.WEB_ALLOWED_HOSTS,
]
  .filter(Boolean)
  .join(',')

const baseEnv = {
  ...process.env,
  ...(allowedHosts ? { __VITE_ADDITIONAL_SERVER_ALLOWED_HOSTS: allowedHosts } : {}),
}

// The API always listens on API_PORT during development so the Vite proxy target matches.
const apiEnv = { ...baseEnv, PORT: apiPort }

const children = [
  spawn(process.execPath, [path.join(rootDir, 'server', 'index.js')], {
    stdio: 'inherit',
    env: apiEnv,
  }),
  spawn(process.execPath, [viteBin, '--host', '0.0.0.0', '--port', String(webPort)], {
    stdio: 'inherit',
    env: baseEnv,
  }),
]

console.log('\nStarting ProjectBox…')
console.log(`  Web app (open this)  →  http://localhost:${webPort}`)
console.log(`  API                  →  http://localhost:${apiPort}/api`)
console.log('  Press Ctrl+C to stop both servers.\n')

let shuttingDown = false
const shutdown = (code = 0) => {
  if (shuttingDown) return
  shuttingDown = true
  for (const child of children) {
    if (!child.killed) child.kill('SIGTERM')
  }
  process.exit(code)
}

for (const child of children) {
  child.on('exit', (code) => {
    if (!shuttingDown) {
      console.error(`\nA ProjectBox process exited (code ${code}). Stopping the other one.\n`)
      shutdown(code ?? 0)
    }
  })
}

process.on('SIGINT', () => shutdown(0))
process.on('SIGTERM', () => shutdown(0))
