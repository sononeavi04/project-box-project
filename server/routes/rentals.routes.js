import { Router } from 'express'
import { z } from 'zod'
import { all, db, get, priceForDays, reservedUnits, run } from '../db.js'
import { requireAuth } from '../auth.js'
import { rentalJson, rentalItemJson } from '../serialize.js'

const router = Router()
router.use(requireAuth)

const todayISO = () => new Date().toISOString().slice(0, 10)
const PICKUP_LOCATION = 'ProjectBox Lab Store, Block C, Ground Floor'

const bookingSchema = z.object({
  items: z
    .array(
      z.object({
        productId: z.coerce.number().int().positive(),
        quantity: z.coerce.number().int().min(1).max(10),
      }),
    )
    .min(1, 'Add at least one product to your rental'),
  startDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid start date'),
  endDate: z.string().regex(/^\d{4}-\d{2}-\d{2}$/, 'Choose a valid return date'),
  paymentMethod: z.enum(['Cash on Pickup', 'UPI on Pickup']).default('Cash on Pickup'),
  notes: z.string().trim().max(500).optional().or(z.literal('')),
})

export function loadRentalItems(rentalId) {
  return all(
    `SELECT ri.*, p.name AS product_name, p.slug AS product_slug, p.image AS product_image,
            c.name AS category_name
       FROM rental_items ri
       JOIN products p ON p.id = ri.product_id
       JOIN categories c ON c.id = p.category_id
      WHERE ri.rental_id = ?
      ORDER BY ri.id`,
    rentalId,
  )
}

function nextCode() {
  const year = new Date().getFullYear()
  const row = get('SELECT COUNT(*) AS c FROM rentals')
  let sequence = 1000 + row.c + 1
  let code = `PB-${year}-${sequence}`
  while (get('SELECT id FROM rentals WHERE code = ?', code)) {
    sequence += 1
    code = `PB-${year}-${sequence}`
  }
  return code
}

router.post('/', (req, res, next) => {
  try {
    const data = bookingSchema.parse(req.body)
    const start = new Date(`${data.startDate}T00:00:00Z`)
    const end = new Date(`${data.endDate}T00:00:00Z`)
    if (Number.isNaN(start.getTime()) || Number.isNaN(end.getTime())) {
      return res.status(400).json({ error: 'Choose valid rental dates.' })
    }
    if (data.startDate < todayISO()) {
      return res.status(400).json({ error: 'The pickup date cannot be in the past.' })
    }
    const days = Math.round((end - start) / 86_400_000) + 1
    if (days < 1) return res.status(400).json({ error: 'The return date must be after the pickup date.' })
    if (days > 60) return res.status(400).json({ error: 'Rentals are limited to 60 days per booking.' })

    const merged = new Map()
    for (const item of data.items) {
      merged.set(item.productId, (merged.get(item.productId) ?? 0) + item.quantity)
    }

    const lines = []
    for (const [productId, quantity] of merged) {
      const product = get('SELECT * FROM products WHERE id = ? AND is_active = 1', productId)
      if (!product) {
        return res.status(400).json({ error: 'One of the selected products is no longer available.' })
      }
      const available = product.total_stock - reservedUnits(product.id, data.startDate, data.endDate)
      if (available < quantity) {
        return res.status(409).json({
          error: `Only ${Math.max(0, available)} unit(s) of ${product.name} are free for those dates.`,
        })
      }
      lines.push({
        product,
        quantity,
        lineAmount: priceForDays(days, product.daily_price, product.weekly_price) * quantity,
        depositAmount: product.deposit * quantity,
      })
    }

    const rentalAmount = lines.reduce((sum, line) => sum + line.lineAmount, 0)
    const depositAmount = lines.reduce((sum, line) => sum + line.depositAmount, 0)
    const totalAmount = rentalAmount + depositAmount
    const code = nextCode()
    const now = new Date().toISOString().slice(0, 19).replace('T', ' ')

    db.exec('BEGIN')
    try {
      run(
        `INSERT INTO rentals
          (code, user_id, start_date, end_date, days, rental_amount, deposit_amount, additional_charges,
           total_amount, status, payment_method, payment_status, pickup_location, notes, created_at, updated_at)
         VALUES (?, ?, ?, ?, ?, ?, ?, 0, ?, 'Pending Approval', ?, 'Pending', ?, ?, ?, ?)`,
        code,
        req.user.id,
        data.startDate,
        data.endDate,
        days,
        rentalAmount,
        depositAmount,
        totalAmount,
        data.paymentMethod,
        PICKUP_LOCATION,
        data.notes || null,
        now,
        now,
      )
      const rentalId = get('SELECT id FROM rentals WHERE code = ?', code).id
      for (const line of lines) {
        run(
          `INSERT INTO rental_items (rental_id, product_id, quantity, daily_price, weekly_price, line_amount, deposit_amount)
           VALUES (?, ?, ?, ?, ?, ?, ?)`,
          rentalId,
          line.product.id,
          line.quantity,
          line.product.daily_price,
          line.product.weekly_price,
          line.lineAmount,
          line.depositAmount,
        )
      }
      run(
        `INSERT INTO payments (rental_id, user_id, amount, method, status)
         VALUES (?, ?, ?, ?, 'Pending')`,
        rentalId,
        req.user.id,
        totalAmount,
        data.paymentMethod,
      )
      db.exec('COMMIT')

      const row = get('SELECT * FROM rentals WHERE id = ?', rentalId)
      res.status(201).json({
        rental: rentalJson(row, loadRentalItems(rentalId)),
        message: `Rental ${code} submitted. We will confirm it shortly.`,
      })
    } catch (error) {
      db.exec('ROLLBACK')
      throw error
    }
  } catch (error) {
    next(error)
  }
})

router.get('/', (req, res) => {
  const rows = all(
    'SELECT * FROM rentals WHERE user_id = ? ORDER BY datetime(created_at) DESC, id DESC',
    req.user.id,
  )
  res.json({ rentals: rows.map((row) => rentalJson(row, loadRentalItems(row.id))) })
})

router.get('/:id', (req, res) => {
  const row = get('SELECT * FROM rentals WHERE id = ? AND user_id = ?', req.params.id, req.user.id)
  if (!row) return res.status(404).json({ error: 'Rental not found.' })
  res.json({ rental: rentalJson(row, loadRentalItems(row.id)) })
})

router.patch('/:id/cancel', (req, res) => {
  const row = get('SELECT * FROM rentals WHERE id = ? AND user_id = ?', req.params.id, req.user.id)
  if (!row) return res.status(404).json({ error: 'Rental not found.' })
  if (!['Pending Approval', 'Approved'].includes(row.status)) {
    return res.status(400).json({
      error: `A rental that is already ${row.status.toLowerCase()} cannot be cancelled online. Please call the store.`,
    })
  }
  run(
    "UPDATE rentals SET status = 'Cancelled', payment_status = 'Cancelled', updated_at = datetime('now') WHERE id = ?",
    row.id,
  )
  run("UPDATE payments SET status = 'Cancelled' WHERE rental_id = ? AND status = 'Pending'", row.id)
  res.json({
    rental: rentalJson(get('SELECT * FROM rentals WHERE id = ?', row.id), loadRentalItems(row.id)),
    message: 'Rental request cancelled.',
  })
})

router.patch('/:id/return-request', (req, res) => {
  const row = get('SELECT * FROM rentals WHERE id = ? AND user_id = ?', req.params.id, req.user.id)
  if (!row) return res.status(404).json({ error: 'Rental not found.' })
  if (row.status !== 'Rented') {
    return res.status(400).json({ error: 'Only active rentals can be marked for return.' })
  }
  run(
    "UPDATE rentals SET status = 'Return Requested', updated_at = datetime('now') WHERE id = ?",
    row.id,
  )
  res.json({
    rental: rentalJson(get('SELECT * FROM rentals WHERE id = ?', row.id), loadRentalItems(row.id)),
    message: 'Return request sent. Bring the kit to the lab store for verification.',
  })
})

export { router as rentalsRouter, rentalItemJson }
