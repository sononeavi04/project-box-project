import { Router } from 'express'
import { all, get } from '../db.js'
import { requireAuth } from '../auth.js'

const router = Router()
router.use(requireAuth)

router.get('/', (req, res) => {
  const rows = all(
    `SELECT pay.*, r.code AS rental_code, r.status AS rental_status, r.start_date, r.end_date
       FROM payments pay
       JOIN rentals r ON r.id = pay.rental_id
      WHERE pay.user_id = ?
      ORDER BY datetime(pay.created_at) DESC, pay.id DESC`,
    req.user.id,
  )
  const summary = get(
    `SELECT
       COALESCE(SUM(CASE WHEN status = 'Paid' THEN amount ELSE 0 END), 0) AS paid,
       COALESCE(SUM(CASE WHEN status = 'Pending' THEN amount ELSE 0 END), 0) AS pending
     FROM payments WHERE user_id = ?`,
    req.user.id,
  )
  res.json({
    payments: rows.map((row) => ({
      id: row.id,
      rentalId: row.rental_id,
      rentalCode: row.rental_code,
      amount: row.amount,
      method: row.method,
      status: row.status,
      reference: row.reference,
      paidAt: row.paid_at,
      createdAt: row.created_at,
      rentalStatus: row.rental_status,
      startDate: row.start_date,
      endDate: row.end_date,
    })),
    summary: { paid: Number(summary.paid), pending: Number(summary.pending) },
  })
})

export default router
