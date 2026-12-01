import { Router } from 'express'
import { z } from 'zod'
import { all, get, HOLDING_STATUSES, reservedUnits, run } from '../db.js'
import { query } from '../postgres.js'
import { categoryJson, productJson } from '../serialize.js'

const router = Router()

const todayISO = () => new Date().toISOString().slice(0, 10)

function withCategory(where = '', params = []) {
  return all(
    `SELECT p.*, c.slug AS category_slug, c.name AS category_name,
            (SELECT COALESCE(SUM(ri.quantity), 0) FROM rental_items ri WHERE ri.product_id = p.id) AS rented_count
       FROM products p
       JOIN categories c ON c.id = p.category_id
      ${where}
      ORDER BY p.id`,
    ...params,
  )
}

function reservedMapToday() {
  const placeholders = HOLDING_STATUSES.map(() => '?').join(', ')
  const date = todayISO()
  const rows = all(
    `SELECT ri.product_id AS product_id, COALESCE(SUM(ri.quantity), 0) AS units
       FROM rental_items ri
       JOIN rentals r ON r.id = ri.rental_id
      WHERE r.status IN (${placeholders}) AND r.start_date <= ? AND r.end_date >= ?
      GROUP BY ri.product_id`,
    ...HOLDING_STATUSES,
    date,
    date,
  )
  return new Map(rows.map((row) => [row.product_id, Number(row.units)]))
}

function decorate(row, reserved) {
  const available = Math.max(0, row.total_stock - (reserved.get(row.id) ?? 0))
  return productJson(row, {
    availableNow: available,
    inStock: available > 0,
  })
}

router.get('/categories', (_req, res) => {
  const rows = all(
    `SELECT c.*, (SELECT COUNT(*) FROM products p WHERE p.category_id = c.id AND p.is_active = 1) AS product_count
       FROM categories c
      ORDER BY c.sort_order, c.name`,
  )
  res.json({ categories: rows.map(categoryJson) })
})

router.get('/products', (req, res) => {
  const { q, category, minPrice, maxPrice, availableOnly, sort, limit, page } = req.query
  const reserved = reservedMapToday()
  let items = withCategory().map((row) => decorate(row, reserved))

  if (q) {
    const needle = String(q).toLowerCase()
    items = items.filter((item) =>
      [item.name, item.tagline, item.description, item.brand, item.category.name]
        .join(' ')
        .toLowerCase()
        .includes(needle),
    )
  }
  if (category) {
    const slugs = String(category).split(',').filter(Boolean)
    items = items.filter((item) => slugs.includes(item.category.slug))
  }
  if (minPrice) items = items.filter((item) => item.dailyPrice >= Number(minPrice))
  if (maxPrice) items = items.filter((item) => item.dailyPrice <= Number(maxPrice))
  if (availableOnly === 'true') items = items.filter((item) => item.availableNow > 0)

  switch (sort) {
    case 'price-asc':
      items.sort((a, b) => a.dailyPrice - b.dailyPrice)
      break
    case 'price-desc':
      items.sort((a, b) => b.dailyPrice - a.dailyPrice)
      break
    case 'name':
      items.sort((a, b) => a.name.localeCompare(b.name))
      break
    case 'popular':
      items.sort((a, b) => b.rentedCount - a.rentedCount)
      break
    default:
      items.sort((a, b) => Number(b.featured) - Number(a.featured) || a.id - b.id)
  }

  const total = items.length
  const perPage = limit === 'all' ? total || 1 : Math.min(48, Number(limit) || 12)
  const currentPage = Math.max(1, Number(page) || 1)
  const start = (currentPage - 1) * perPage
  const paged = items.slice(start, start + perPage)

  res.json({
    items: paged,
    total,
    page: currentPage,
    pages: Math.max(1, Math.ceil(total / perPage)),
    priceBounds: {
      min: Math.min(...items.map((item) => item.dailyPrice), 0),
      max: Math.max(...items.map((item) => item.dailyPrice), 0),
    },
  })
})

router.get('/products/featured', (_req, res) => {
  const reserved = reservedMapToday()
  const rows = withCategory('WHERE p.is_active = 1 AND p.is_featured = 1')
  res.json({ items: rows.map((row) => decorate(row, reserved)).slice(0, 6) })
})

router.get('/products/:slug', (req, res) => {
  const row = get(
    `SELECT p.*, c.slug AS category_slug, c.name AS category_name,
            (SELECT COALESCE(SUM(ri.quantity), 0) FROM rental_items ri WHERE ri.product_id = p.id) AS rented_count
       FROM products p
       JOIN categories c ON c.id = p.category_id
      WHERE p.slug = ?`,
    req.params.slug,
  )
  if (!row) return res.status(404).json({ error: 'Product not found.' })

  const reserved = reservedMapToday()
  const product = decorate(row, reserved)
  const related = withCategory(
    'WHERE p.is_active = 1 AND p.category_id = ? AND p.id != ?',
    [row.category_id, row.id],
  )
    .map((item) => decorate(item, reserved))
    .slice(0, 3)

  res.json({ product, related })
})

router.get('/products/:slug/availability', (req, res) => {
  const { start, end } = req.query
  const product = get('SELECT * FROM products WHERE slug = ?', req.params.slug)
  if (!product) return res.status(404).json({ error: 'Product not found.' })
  if (!start || !end) return res.status(400).json({ error: 'Provide a start and end date.' })

  const reserved = reservedUnits(product.id, String(start), String(end))
  const available = Math.max(0, product.total_stock - reserved)
  res.json({
    slug: product.slug,
    start,
    end,
    totalStock: product.total_stock,
    reserved,
    available,
  })
})

router.get('/overview', (_req, res) => {
  const stats = {
    products: get('SELECT COUNT(*) AS c FROM products WHERE is_active = 1').c,
    categories: get('SELECT COUNT(*) AS c FROM categories').c,
    students: get("SELECT COUNT(*) AS c FROM users WHERE role = 'student'").c,
    rentals: get('SELECT COUNT(*) AS c FROM rentals').c,
    completed: get("SELECT COUNT(*) AS c FROM rentals WHERE status = 'Returned'").c,
  }
  const topCategories = all(
    `SELECT c.name, c.slug, COUNT(p.id) AS count
       FROM categories c LEFT JOIN products p ON p.category_id = c.id AND p.is_active = 1
      GROUP BY c.id ORDER BY count DESC, c.sort_order LIMIT 6`,
  )
  res.json({ stats, topCategories })
})

const contactSchema = z.object({
  name: z.string().trim().min(2, 'Enter your name').max(80),
  email: z.string().trim().email('Enter a valid email address'),
  subject: z.string().trim().min(3, 'Add a subject').max(120),
  message: z.string().trim().min(10, 'Tell us a little more').max(2000),
})

// Contact messages live in Prisma Postgres rather than the local SQLite file.
router.post('/contact', async (req, res, next) => {
  try {
    const data = contactSchema.parse(req.body)
    await query(
      'INSERT INTO contact_messages (name, email, subject, message) VALUES ($1, $2, $3, $4)',
      [data.name, data.email, data.subject, data.message],
    )
    res.status(201).json({
      ok: true,
      message: 'Thanks! Our team will reply to your email within one working day.',
    })
  } catch (error) {
    next(error)
  }
})

export default router
