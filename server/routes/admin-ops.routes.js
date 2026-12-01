import { Router } from 'express'
import { z } from 'zod'
import { all, get, run } from '../db.js'
import { query } from '../postgres.js'
import { requireAdmin } from '../auth.js'
import { rentalJson } from '../serialize.js'
import { loadRentalItems } from './rentals.routes.js'

const router = Router()
router.use(requireAdmin)

const todayISO = () => new Date().toISOString().slice(0, 10)

const ALLOWED_TRANSITIONS = {
  'Pending Approval': ['Approved', 'Rejected', 'Cancelled'],
  Approved: ['Ready for Pickup', 'Rejected', 'Cancelled'],
  'Ready for Pickup': ['Rented', 'Cancelled'],
  Rented: ['Return Requested', 'Returned'],
  'Return Requested': ['Returned'],
  Returned: [],
  Rejected: [],
  Cancelled: [],
}

const rentalSelect = `SELECT r.*, u.full_name AS student_name, u.email AS student_email,
        u.mobile AS student_mobile, u.college AS student_college, u.course AS student_course,
        u.student_id AS student_id
   FROM rentals r JOIN users u ON u.id = r.user_id`

router.get('/rentals', (req, res) => {
  const { status, q, overdue } = req.query
  const filters = []
  const params = []
  if (status && status !== 'all') {
    const list = String(status).split(',')
    filters.push(`r.status IN (${list.map(() => '?').join(', ')})`)
    params.push(...list)
  }
  if (q) {
    filters.push('(r.code LIKE ? OR u.full_name LIKE ? OR u.email LIKE ?)')
    params.push(`%${q}%`, `%${q}%`, `%${q}%`)
  }
  if (overdue === 'true') {
    filters.push("r.status IN ('Rented', 'Return Requested') AND r.end_date < ?")
    params.push(todayISO())
  }
  const where = filters.length ? `WHERE ${filters.join(' AND ')}` : ''
  const rows = all(
    `${rentalSelect} ${where} ORDER BY datetime(r.created_at) DESC, r.id DESC`,
    ...params,
  )
  res.json({ rentals: rows.map((row) => rentalJson(row, loadRentalItems(row.id))) })
})

router.get('/rentals/:id', (req, res) => {
  const row = get(`${rentalSelect} WHERE r.id = ?`, req.params.id)
  if (!row) return res.status(404).json({ error: 'Rental not found.' })
  res.json({ rental: rentalJson(row, loadRentalItems(row.id)) })
})

const statusSchema = z.object({
  status: z.string().min(1),
  adminNote: z.string().trim().max(500).optional().or(z.literal('')),
})

router.patch('/rentals/:id/status', (req, res, next) => {
  try {
    const data = statusSchema.parse(req.body)
    const row = get('SELECT * FROM rentals WHERE id = ?', req.params.id)
    if (!row) return res.status(404).json({ error: 'Rental not found.' })
    const allowed = ALLOWED_TRANSITIONS[row.status] ?? []
    if (!allowed.includes(data.status)) {
      return res.status(400).json({
        error: `A ${row.status.toLowerCase()} rental cannot move to ${data.status.toLowerCase()}.`,
      })
    }

    const note = data.adminNote || null
    run(
      "UPDATE rentals SET status = ?, admin_note = ?, updated_at = datetime('now') WHERE id = ?",
      data.status,
      note,
      row.id,
    )

    if (data.status === 'Returned') {
      run(
        "UPDATE payments SET status = 'Paid', paid_at = COALESCE(paid_at, datetime('now')) WHERE rental_id = ? AND status = 'Pending'",
        row.id,
      )
      run("UPDATE rentals SET payment_status = 'Paid' WHERE id = ?", row.id)
    }
    if (data.status === 'Rented') {
      run("UPDATE payments SET status = 'Paid', paid_at = COALESCE(paid_at, datetime('now')) WHERE rental_id = ? AND status = 'Pending'", row.id)
      run("UPDATE rentals SET payment_status = 'Paid' WHERE id = ?", row.id)
    }
    if (data.status === 'Rejected' || data.status === 'Cancelled') {
      run("UPDATE payments SET status = 'Cancelled' WHERE rental_id = ? AND status = 'Pending'", row.id)
      run("UPDATE rentals SET payment_status = 'Cancelled' WHERE id = ?", row.id)
    }

    const updated = get(`${rentalSelect} WHERE r.id = ?`, row.id)
    res.json({
      rental: rentalJson(updated, loadRentalItems(row.id)),
      message: `Rental ${row.code} updated to ${data.status}.`,
    })
  } catch (error) {
    next(error)
  }
})

const paymentSchema = z.object({
  status: z.enum(['Paid', 'Pending', 'Refunded', 'Cancelled']),
  reference: z.string().trim().max(60).optional().or(z.literal('')),
})

router.patch('/rentals/:id/payment', (req, res, next) => {
  try {
    const data = paymentSchema.parse(req.body)
    const rental = get('SELECT * FROM rentals WHERE id = ?', req.params.id)
    if (!rental) return res.status(404).json({ error: 'Rental not found.' })
    run(
      `UPDATE payments SET status = ?, reference = COALESCE(?, reference),
        paid_at = CASE WHEN ? = 'Paid' THEN COALESCE(paid_at, datetime('now')) ELSE paid_at END
       WHERE rental_id = ?`,
      data.status,
      data.reference || null,
      data.status,
      rental.id,
    )
    run('UPDATE rentals SET payment_status = ? WHERE id = ?', data.status, rental.id)
    const updated = get(`${rentalSelect} WHERE r.id = ?`, rental.id)
    res.json({
      rental: rentalJson(updated, loadRentalItems(rental.id)),
      message: `Payment marked ${data.status.toLowerCase()}.`,
    })
  } catch (error) {
    next(error)
  }
})

router.get('/students', (req, res) => {
  const { q } = req.query
  const rows = all(
    `SELECT u.*,
            (SELECT COUNT(*) FROM rentals r WHERE r.user_id = u.id) AS rental_count,
            (SELECT COUNT(*) FROM rentals r WHERE r.user_id = u.id AND r.status IN ('Rented', 'Return Requested')) AS active_count,
            (SELECT COALESCE(SUM(r.rental_amount), 0) FROM rentals r
              WHERE r.user_id = u.id AND r.payment_status = 'Paid' AND r.status NOT IN ('Cancelled','Rejected')) AS spend
       FROM users u
      WHERE u.role = 'student' ${q ? 'AND (u.full_name LIKE ? OR u.email LIKE ? OR u.college LIKE ?)' : ''}
      ORDER BY datetime(u.created_at) DESC`,
    ...(q ? [`%${q}%`, `%${q}%`, `%${q}%`] : []),
  )
  res.json({
    students: rows.map((row) => ({
      id: row.id,
      fullName: row.full_name,
      email: row.email,
      mobile: row.mobile,
      college: row.college,
      course: row.course,
      studentId: row.student_id,
      status: row.status,
      createdAt: row.created_at,
      rentalCount: Number(row.rental_count),
      activeCount: Number(row.active_count),
      totalSpend: Number(row.spend),
    })),
  })
})

router.patch('/students/:id/status', (req, res, next) => {
  try {
    const data = z.object({ status: z.enum(['active', 'blocked']) }).parse(req.body)
    const student = get("SELECT * FROM users WHERE id = ? AND role = 'student'", req.params.id)
    if (!student) return res.status(404).json({ error: 'Student not found.' })
    run('UPDATE users SET status = ? WHERE id = ?', data.status, student.id)
    res.json({
      ok: true,
      message: `${student.full_name} is now ${data.status}.`,
    })
  } catch (error) {
    next(error)
  }
})

router.get('/payments', (_req, res) => {
  const rows = all(
    `SELECT pay.*, r.code AS rental_code, u.full_name AS student_name, u.email AS student_email
       FROM payments pay
       JOIN rentals r ON r.id = pay.rental_id
       JOIN users u ON u.id = pay.user_id
      ORDER BY datetime(pay.created_at) DESC, pay.id DESC`,
  )
  res.json({
    payments: rows.map((row) => ({
      id: row.id,
      rentalId: row.rental_id,
      rentalCode: row.rental_code,
      student: { name: row.student_name, email: row.student_email },
      amount: row.amount,
      method: row.method,
      status: row.status,
      reference: row.reference,
      paidAt: row.paid_at,
      createdAt: row.created_at,
    })),
  })
})

router.get('/messages', async (_req, res, next) => {
  try {
    const { rows } = await query(
      'SELECT id, name, email, subject, message, created_at FROM contact_messages ORDER BY created_at DESC, id DESC',
    )
    res.json({
      messages: rows.map((row) => ({
        id: row.id,
        name: row.name,
        email: row.email,
        subject: row.subject,
        message: row.message,
        createdAt: row.created_at,
      })),
    })
  } catch (error) {
    next(error)
  }
})

export default router
