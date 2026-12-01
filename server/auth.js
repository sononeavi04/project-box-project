import jwt from 'jsonwebtoken'
import { JWT_SECRET, TOKEN_COOKIE, TOKEN_TTL_DAYS } from './config.js'
import { get } from './db.js'

export function signToken(user) {
  return jwt.sign({ sub: user.id, role: user.role }, JWT_SECRET, {
    expiresIn: `${TOKEN_TTL_DAYS}d`,
  })
}

export function setAuthCookie(res, token) {
  res.cookie(TOKEN_COOKIE, token, {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
    maxAge: TOKEN_TTL_DAYS * 24 * 60 * 60 * 1000,
    path: '/',
  })
}

export function clearAuthCookie(res) {
  res.clearCookie(TOKEN_COOKIE, { path: '/' })
}

export function readToken(req) {
  const header = req.headers.authorization || ''
  if (header.startsWith('Bearer ')) return header.slice(7).trim()
  if (req.cookies?.[TOKEN_COOKIE]) return req.cookies[TOKEN_COOKIE]
  return null
}

export function publicUser(row) {
  if (!row) return null
  return {
    id: row.id,
    role: row.role,
    fullName: row.full_name,
    email: row.email,
    mobile: row.mobile,
    college: row.college,
    course: row.course,
    studentId: row.student_id,
    status: row.status,
    createdAt: row.created_at,
  }
}

export function attachUser(req, _res, next) {
  req.user = null
  const token = readToken(req)
  if (!token) return next()
  try {
    const payload = jwt.verify(token, JWT_SECRET)
    const row = get('SELECT * FROM users WHERE id = ?', payload.sub)
    if (row && row.status === 'active') req.user = row
  } catch {
    req.user = null
  }
  next()
}

export function requireAuth(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in to continue.' })
  next()
}

export function requireAdmin(req, res, next) {
  if (!req.user) return res.status(401).json({ error: 'Please sign in to continue.' })
  if (req.user.role !== 'admin') {
    return res.status(403).json({ error: 'Admin access only.' })
  }
  next()
}
