import { Router } from 'express'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'
import { z } from 'zod'
import { all, db, get, HOLDING_STATUSES, run } from '../db.js'
import { requireAdmin } from '../auth.js'
import { categoryJson, productJson } from '../serialize.js'

const router = Router()
router.use(requireAdmin)

const todayISO = () => new Date().toISOString().slice(0, 10)

export const uploadsDir = path.join(
  path.dirname(fileURLToPath(import.meta.url)),
  '..',
  'data',
  'uploads',
)

router.post('/uploads', (req, res) => {
  const { dataUrl } = req.body || {}
  if (typeof dataUrl !== 'string') {
    return res.status(400).json({ error: 'Choose an image file to upload.' })
  }
  const match = /^data:image\/(png|jpe?g|webp);base64,(.+)$/.exec(dataUrl)
  if (!match) {
    return res.status(400).json({ error: 'Only PNG, JPG or WebP images are supported.' })
  }
  const buffer = Buffer.from(match[2], 'base64')
  if (buffer.length > 2 * 1024 * 1024) {
    return res.status(413).json({ error: 'Images must be smaller than 2 MB.' })
  }
  fs.mkdirSync(uploadsDir, { recursive: true })
  const extension = match[1] === 'jpeg' ? 'jpg' : match[1]
  const fileName = `${Date.now()}-${Math.random().toString(36).slice(2, 8)}.${extension}`
  fs.writeFileSync(path.join(uploadsDir, fileName), buffer)
  res.status(201).json({ url: `/uploads/${fileName}` })
})

const productSchema = z.object({
  name: z.string().trim().min(3, 'Product name is required').max(120),
  slug: z
    .string()
    .trim()
    .toLowerCase()
    .regex(/^[a-z0-9-]{2,80}$/, 'Slug can use lowercase letters, numbers and dashes')
    .optional(),
  categoryId: z.coerce.number().int().positive('Choose a category'),
  tagline: z.string().trim().min(8, 'Add a short tagline').max(160),
  description: z.string().trim().min(20, 'Add a longer description').max(2000),
  brand: z.string().trim().max(80).optional().or(z.literal('')),
  condition: z.enum(['New', 'Like New', 'Excellent', 'Good']).default('Excellent'),
  image: z.string().trim().min(1, 'Add an image path or URL').max(400),
  dailyPrice: z.coerce.number().int().min(1, 'Daily price must be at least ₹1').max(100000),
  weeklyPrice: z.coerce.number().int().min(1, 'Weekly price must be at least ₹1').max(500000),
  deposit: z.coerce.number().int().min(0).max(500000),
  totalStock: z.coerce.number().int().min(0).max(999),
  specs: z.array(z.object({ label: z.string(), value: z.string() })).default([]),
  included: z.array(z.string()).default([]),
  instructions: z.string().trim().max(2000).optional().or(z.literal('')),
  featured: z.boolean().default(false),
  isActive: z.boolean().default(true),
})

const slugify = (value) =>
  value
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 80)

router.get('/summary', (_req, res) => {
  const today = todayISO()
  const statusCounts = Object.fromEntries(
    all('SELECT status, COUNT(*) AS count FROM rentals GROUP BY status').map((row) => [
      row.status,
      Number(row.count),
    ]),
  )

  const revenue = get(
    "SELECT COALESCE(SUM(rental_amount), 0) AS total FROM rentals WHERE payment_status = 'Paid' AND status NOT IN ('Cancelled', 'Rejected')",
  ).total
  const depositsHeld = get(
    `SELECT COALESCE(SUM(deposit_amount), 0) AS total FROM rentals
      WHERE status IN ('Rented', 'Return Requested')`,
  ).total
  const unitsOut = get(
    `SELECT COALESCE(SUM(ri.quantity), 0) AS units FROM rental_items ri
       JOIN rentals r ON r.id = ri.rental_id
      WHERE r.status IN ('Rented', 'Return Requested')`,
  ).units
  const totalStock = get('SELECT COALESCE(SUM(total_stock), 0) AS stock FROM products WHERE is_active = 1').stock

  const metrics = {
    revenue: Number(revenue),
    depositsHeld: Number(depositsHeld),
    products: get('SELECT COUNT(*) AS c FROM products WHERE is_active = 1').c,
    students: get("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").c,
    pendingRequests: statusCounts['Pending Approval'] ?? 0,
    activeRentals:
      (statusCounts['Approved'] ?? 0) +
      (statusCounts['Ready for Pickup'] ?? 0) +
      (statusCounts.Rented ?? 0) +
      (statusCounts['Return Requested'] ?? 0),
    overdue: get(
      `SELECT COUNT(*) AS c FROM rentals WHERE status IN ('Rented', 'Return Requested') AND end_date < ?`,
      today,
    ).c,
    unitsOut: Number(unitsOut),
    utilization: totalStock ? Math.round((Number(unitsOut) / Number(totalStock)) * 100) : 0,
  }

  const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({ status, count }))

  const payments = all(
    `SELECT amount, paid_at FROM payments WHERE status = 'Paid' AND paid_at IS NOT NULL`,
  )
  const rentals = all('SELECT created_at, rental_amount FROM rentals')
  const weeks = []
  for (let index = 7; index >= 0; index -= 1) {
    const end = new Date()
    end.setUTCHours(23, 59, 59, 0)
    end.setUTCDate(end.getUTCDate() - index * 7)
    const start = new Date(end)
    start.setUTCDate(start.getUTCDate() - 6)
    const startISO = start.toISOString().slice(0, 10)
    const endISO = end.toISOString().slice(0, 10)
    const label = end.toLocaleDateString('en-IN', { day: 'numeric', month: 'short' })
    weeks.push({
      label,
      start: startISO,
      end: endISO,
      revenue: payments
        .filter((row) => {
          const day = String(row.paid_at).slice(0, 10)
          return day >= startISO && day <= endISO
        })
        .reduce((sum, row) => sum + Number(row.amount), 0),
      bookings: rentals.filter((row) => {
        const day = String(row.created_at).slice(0, 10)
        return day >= startISO && day <= endISO
      }).length,
    })
  }

  const popularProducts = all(
    `SELECT p.id, p.name, p.slug, p.image, COALESCE(SUM(ri.quantity), 0) AS units,
            COALESCE(SUM(ri.line_amount), 0) AS revenue
       FROM products p
       JOIN rental_items ri ON ri.product_id = p.id
       JOIN rentals r ON r.id = ri.rental_id AND r.status NOT IN ('Cancelled', 'Rejected')
      GROUP BY p.id ORDER BY units DESC, revenue DESC LIMIT 6`,
  )

  const recentRentals = all(
    `SELECT r.*, u.full_name AS student_name, u.email AS student_email
       FROM rentals r JOIN users u ON u.id = r.user_id
      ORDER BY datetime(r.created_at) DESC, r.id DESC LIMIT 6`,
  )

  res.json({
    metrics,
    statusBreakdown,
    revenueSeries: weeks,
    popularProducts,
    recentRentals: recentRentals.map((row) => ({
      id: row.id,
      code: row.code,
      status: row.status,
      totalAmount: row.total_amount,
      startDate: row.start_date,
      endDate: row.end_date,
      createdAt: row.created_at,
      student: { name: row.student_name, email: row.student_email },
    })),
    holdingStatuses: HOLDING_STATUSES,
  })
})

router.get('/products', (req, res) => {
  const { q } = req.query
  const rows = all(
    `SELECT p.*, c.slug AS category_slug, c.name AS category_name,
            (SELECT COALESCE(SUM(ri.quantity), 0) FROM rental_items ri WHERE ri.product_id = p.id) AS rented_count
       FROM products p JOIN categories c ON c.id = p.category_id
      ${q ? 'WHERE p.name LIKE ? OR c.name LIKE ?' : ''}
      ORDER BY p.id DESC`,
    ...(q ? [`%${q}%`, `%${q}%`] : []),
  )
  res.json({ items: rows.map((row) => productJson(row, { availableNow: row.total_stock })) })
})

router.post('/products', (req, res, next) => {
  try {
    const data = productSchema.parse(req.body)
    const slug = data.slug || slugify(data.name)
    if (get('SELECT id FROM products WHERE slug = ?', slug)) {
      return res.status(409).json({ error: 'A product with this slug already exists.' })
    }
    run(
      `INSERT INTO products
        (slug, name, category_id, tagline, description, specs, included, instructions, image, brand,
         condition, daily_price, weekly_price, deposit, total_stock, is_featured, is_active)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)`,
      slug,
      data.name,
      data.categoryId,
      data.tagline,
      data.description,
      JSON.stringify(data.specs),
      JSON.stringify(data.included),
      data.instructions || '',
      data.image,
      data.brand || 'ProjectBox Select',
      data.condition,
      data.dailyPrice,
      data.weeklyPrice,
      data.deposit,
      data.totalStock,
      data.featured,
      data.isActive,
    )
    res.status(201).json({ product: productJson(get('SELECT * FROM products WHERE slug = ?', slug)) })
  } catch (error) {
    next(error)
  }
})

router.patch('/products/:id', (req, res, next) => {
  try {
    const existing = get('SELECT * FROM products WHERE id = ?', req.params.id)
    if (!existing) return res.status(404).json({ error: 'Product not found.' })
    const data = productSchema.partial().parse(req.body)
    const merged = { ...existing, ...data }
    run(
      `UPDATE products SET name = ?, category_id = ?, tagline = ?, description = ?, specs = ?,
        included = ?, instructions = ?, image = ?, brand = ?, condition = ?, daily_price = ?,
        weekly_price = ?, deposit = ?, total_stock = ?, is_featured = ?, is_active = ?
       WHERE id = ?`,
      merged.name,
      merged.categoryId ?? existing.category_id,
      merged.tagline,
      merged.description,
      JSON.stringify(data.specs ?? JSON.parse(existing.specs)),
      JSON.stringify(data.included ?? JSON.parse(existing.included)),
      merged.instructions ?? '',
      merged.image,
      merged.brand,
      merged.condition,
      merged.dailyPrice ?? existing.daily_price,
      merged.weeklyPrice ?? existing.weekly_price,
      merged.deposit ?? existing.deposit,
      merged.totalStock ?? existing.total_stock,
      data.featured ?? Boolean(existing.is_featured),
      data.isActive ?? Boolean(existing.is_active),
      existing.id,
    )
    res.json({ product: productJson(get('SELECT * FROM products WHERE id = ?', existing.id)) })
  } catch (error) {
    next(error)
  }
})

router.delete('/products/:id', (req, res) => {
  const product = get('SELECT * FROM products WHERE id = ?', req.params.id)
  if (!product) return res.status(404).json({ error: 'Product not found.' })
  const used = get('SELECT COUNT(*) AS c FROM rental_items WHERE product_id = ?', product.id).c
  if (used > 0) {
    run('UPDATE products SET is_active = 0 WHERE id = ?', product.id)
    return res.json({
      ok: true,
      archived: true,
      message: `${product.name} has rental history, so it was archived instead of deleted.`,
    })
  }
  run('DELETE FROM products WHERE id = ?', product.id)
  res.json({ ok: true, archived: false, message: `${product.name} deleted.` })
})

const categorySchema = z.object({
  name: z.string().trim().min(3).max(80),
  tagline: z.string().trim().max(200).optional().or(z.literal('')),
  image: z.string().trim().max(400).optional().or(z.literal('')),
  sortOrder: z.coerce.number().int().min(0).max(99).default(10),
})

router.get('/categories', (_req, res) => {
  const rows = all(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id) AS product_count
       FROM categories c ORDER BY c.sort_order, c.name`,
  )
  res.json({ categories: rows.map(categoryJson) })
})

router.post('/categories', (req, res, next) => {
  try {
    const data = categorySchema.parse(req.body)
    const slug = slugify(data.name)
    if (get('SELECT id FROM categories WHERE slug = ?', slug)) {
      return res.status(409).json({ error: 'That category already exists.' })
    }
    run(
      'INSERT INTO categories (slug, name, tagline, image, sort_order) VALUES (?, ?, ?, ?, ?)',
      slug,
      data.name,
      data.tagline || '',
      data.image || '/images/boards.jpg',
      data.sortOrder,
    )
    res.status(201).json({ category: categoryJson(get('SELECT * FROM categories WHERE slug = ?', slug)) })
  } catch (error) {
    next(error)
  }
})

router.patch('/categories/:id', (req, res, next) => {
  try {
    const existing = get('SELECT * FROM categories WHERE id = ?', req.params.id)
    if (!existing) return res.status(404).json({ error: 'Category not found.' })
    const data = categorySchema.partial().parse(req.body)
    run(
      'UPDATE categories SET name = ?, tagline = ?, image = ?, sort_order = ? WHERE id = ?',
      data.name ?? existing.name,
      data.tagline ?? existing.tagline,
      data.image ?? existing.image,
      data.sortOrder ?? existing.sort_order,
      existing.id,
    )
    res.json({ category: categoryJson(get('SELECT * FROM categories WHERE id = ?', existing.id)) })
  } catch (error) {
    next(error)
  }
})

router.delete('/categories/:id', (req, res) => {
  const category = get('SELECT * FROM categories WHERE id = ?', req.params.id)
  if (!category) return res.status(404).json({ error: 'Category not found.' })
  const products = get('SELECT COUNT(*) AS c FROM products WHERE category_id = ?', category.id).c
  if (products > 0) {
    return res.status(409).json({
      error: `Move or delete the ${products} product(s) in this category first.`,
    })
  }
  db.prepare('DELETE FROM categories WHERE id = ?').run(category.id)
  res.json({ ok: true, message: `${category.name} deleted.` })
})

export default router
