import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, 'data')
fs.mkdirSync(dataDir, { recursive: true })

const secretFile = path.join(dataDir, '.jwt-secret')

function loadSecret() {
  if (process.env.JWT_SECRET) return process.env.JWT_SECRET
  if (fs.existsSync(secretFile)) return fs.readFileSync(secretFile, 'utf8').trim()
  const secret = [...crypto.getRandomValues(new Uint8Array(48))]
    .map((byte) => byte.toString(16).padStart(2, '0'))
    .join('')
  fs.writeFileSync(secretFile, secret, { mode: 0o600 })
  return secret
}

export const JWT_SECRET = loadSecret()
export const TOKEN_COOKIE = 'pb_token'
export const TOKEN_TTL_DAYS = 7
