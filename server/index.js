import './env.js'
import express from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { attachUser } from './auth.js'
import { dbPath } from './db.js'
import { seedDatabase } from './seed/index.js'
import authRoutes from './routes/auth.routes.js'
import catalogRoutes from './routes/catalog.routes.js'
import { rentalsRouter } from './routes/rentals.routes.js'
import paymentsRoutes from './routes/payments.routes.js'
import adminRoutes, { uploadsDir } from './routes/admin.routes.js'
import adminOpsRoutes from './routes/admin-ops.routes.js'
import { ROOT_DIR } from './env.js'

const PORT = Number(process.env.PORT || process.env.API_PORT || 3001)

seedDatabase()

const app = express()
app.disable('x-powered-by')
app.use(express.json({ limit: '2mb' }))

// Minimal cookie parsing so auth can also work with the httpOnly cookie fallback.
app.use((req, _res, next) => {
  req.cookies = {}
  const header = req.headers.cookie
  if (header) {
    for (const part of header.split(';')) {
      const index = part.indexOf('=')
      if (index > -1) {
        req.cookies[part.slice(0, index).trim()] = decodeURIComponent(part.slice(index + 1).trim())
      }
    }
  }
  next()
})

app.use(attachUser)

app.use('/uploads', express.static(uploadsDir, { maxAge: '7d' }))
app.get('/api/health', (_req, res) => res.json({ ok: true, uptime: process.uptime() }))

app.use('/api/auth', authRoutes)
app.use('/api', catalogRoutes)
app.use('/api/rentals', rentalsRouter)
app.use('/api/payments', paymentsRoutes)
app.use('/api/admin', adminRoutes)
app.use('/api/admin', adminOpsRoutes)
app.use('/api', (_req, res) => res.status(404).json({ error: 'Endpoint not found.' }))

// Production: serve the built React app from dist so one URL serves UI + API.
const distDir = path.join(ROOT_DIR, 'dist')
if (fs.existsSync(path.join(distDir, 'index.html'))) {
  app.use(express.static(distDir))
  app.get('*', (_req, res) => res.sendFile(path.join(distDir, 'index.html')))
}

app.use((error, _req, res, _next) => {
  if (error?.name === 'ZodError') {
    const issues = error.issues || []
    return res.status(400).json({
      error: issues[0]?.message || 'Please check the details you entered.',
      fields: issues.map((issue) => ({ path: issue.path.join('.'), message: issue.message })),
    })
  }
  if (error?.type === 'entity.parse.failed') {
    return res.status(400).json({ error: 'Invalid request body.' })
  }
  console.error('[api]', error)
  res.status(500).json({ error: 'Something went wrong on our side. Please try again.' })
})

app.listen(PORT, '0.0.0.0', () => {
  console.log(`\n[projectbox] API ready      →  http://localhost:${PORT}/api`)
  console.log(`[projectbox] Database file  →  ${dbPath}`)
  if (fs.existsSync(path.join(distDir, 'index.html'))) {
    console.log(`[projectbox] Built app      →  http://localhost:${PORT}`)
  } else {
    console.log('[projectbox] No dist/ build found. For the full app run "npm run dev",')
    console.log('             or "npm run build" then "npm run server".')
  }
  console.log('')
})
