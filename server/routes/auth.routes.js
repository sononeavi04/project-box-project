import { Router } from 'express'
import bcrypt from 'bcryptjs'
import { z } from 'zod'
import { get, run } from '../db.js'
import {
  clearAuthCookie,
  publicUser,
  requireAuth,
  setAuthCookie,
  signToken,
} from '../auth.js'

const router = Router()

const registerSchema = z.object({
  fullName: z.string().trim().min(3, 'Enter your full name').max(80),
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  mobile: z
    .string()
    .trim()
    .regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit Indian mobile number'),
  college: z.string().trim().min(3, 'Enter your college name').max(120),
  course: z.string().trim().min(2, 'Enter your course or branch').max(120),
  studentId: z.string().trim().min(2, 'Enter your student ID').max(40),
  password: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72)
    .regex(/[A-Za-z]/, 'Password needs at least one letter')
    .regex(/\d/, 'Password needs at least one number'),
})

const loginSchema = z.object({
  email: z.string().trim().toLowerCase().email('Enter a valid email address'),
  password: z.string().min(1, 'Enter your password'),
})

router.post('/register', (req, res, next) => {
  try {
    const data = registerSchema.parse(req.body)
    if (get('SELECT id FROM users WHERE email = ?', data.email)) {
      return res.status(409).json({ error: 'An account with this email already exists.' })
    }
    const hash = bcrypt.hashSync(data.password, 10)
    run(
      `INSERT INTO users (role, full_name, email, mobile, college, course, student_id, password_hash)
       VALUES ('student', ?, ?, ?, ?, ?, ?, ?)`,
      data.fullName,
      data.email,
      data.mobile,
      data.college,
      data.course,
      data.studentId,
      hash,
    )
    const user = get('SELECT * FROM users WHERE email = ?', data.email)
    const token = signToken(user)
    setAuthCookie(res, token)
    res.status(201).json({ token, user: publicUser(user) })
  } catch (error) {
    next(error)
  }
})

router.post('/login', (req, res, next) => {
  try {
    const data = loginSchema.parse(req.body)
    const user = get('SELECT * FROM users WHERE email = ?', data.email)
    if (!user || !bcrypt.compareSync(data.password, user.password_hash)) {
      return res.status(401).json({ error: 'Incorrect email or password.' })
    }
    if (user.status !== 'active') {
      return res.status(403).json({ error: 'This account has been suspended. Contact support.' })
    }
    const token = signToken(user)
    setAuthCookie(res, token)
    res.json({ token, user: publicUser(user) })
  } catch (error) {
    next(error)
  }
})

router.post('/logout', (req, res) => {
  clearAuthCookie(res)
  res.json({ ok: true })
})

router.get('/me', requireAuth, (req, res) => {
  res.json({ user: publicUser(req.user) })
})

const profileSchema = z.object({
  fullName: z.string().trim().min(3).max(80),
  mobile: z.string().trim().regex(/^[6-9]\d{9}$/, 'Enter a valid 10-digit mobile number'),
  college: z.string().trim().min(3).max(120),
  course: z.string().trim().min(2).max(120),
  studentId: z.string().trim().min(2).max(40),
})

router.patch('/profile', requireAuth, (req, res, next) => {
  try {
    const data = profileSchema.parse(req.body)
    run(
      `UPDATE users SET full_name = ?, mobile = ?, college = ?, course = ?, student_id = ?
       WHERE id = ?`,
      data.fullName,
      data.mobile,
      data.college,
      data.course,
      data.studentId,
      req.user.id,
    )
    res.json({ user: publicUser(get('SELECT * FROM users WHERE id = ?', req.user.id)) })
  } catch (error) {
    next(error)
  }
})

const passwordSchema = z.object({
  currentPassword: z.string().min(1, 'Enter your current password'),
  newPassword: z
    .string()
    .min(8, 'Password must be at least 8 characters')
    .max(72)
    .regex(/[A-Za-z]/, 'Password needs at least one letter')
    .regex(/\d/, 'Password needs at least one number'),
})

router.patch('/password', requireAuth, (req, res, next) => {
  try {
    const data = passwordSchema.parse(req.body)
    if (!bcrypt.compareSync(data.currentPassword, req.user.password_hash)) {
      return res.status(400).json({ error: 'Your current password is incorrect.' })
    }
    run(
      'UPDATE users SET password_hash = ? WHERE id = ?',
      bcrypt.hashSync(data.newPassword, 10),
      req.user.id,
    )
    res.json({ ok: true })
  } catch (error) {
    next(error)
  }
})

export default router
