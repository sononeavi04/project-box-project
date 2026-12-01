import { DatabaseSync } from 'node:sqlite'
import fs from 'node:fs'
import path from 'node:path'
import { fileURLToPath } from 'node:url'

const __dirname = path.dirname(fileURLToPath(import.meta.url))
const dataDir = path.join(__dirname, 'data')
fs.mkdirSync(dataDir, { recursive: true })

export const dbPath = path.join(dataDir, 'projectbox.db')
export const db = new DatabaseSync(dbPath)

db.exec('PRAGMA journal_mode = WAL')
db.exec('PRAGMA foreign_keys = ON')

// The schema lives in server/schema.sql so it can be reviewed and reused.
db.exec(fs.readFileSync(path.join(__dirname, 'schema.sql'), 'utf8'))

const clean = (params) =>
  params.map((value) => {
    if (value === undefined) return null
    if (typeof value === 'boolean') return value ? 1 : 0
    return value
  })

export const all = (sql, ...params) => db.prepare(sql).all(...clean(params))
export const get = (sql, ...params) => db.prepare(sql).get(...clean(params))
export const run = (sql, ...params) => db.prepare(sql).run(...clean(params))

/** Statuses that hold stock for their date range. */
export const HOLDING_STATUSES = [
  'Pending Approval',
  'Approved',
  'Ready for Pickup',
  'Rented',
  'Return Requested',
]

export const RENTAL_STATUSES = [
  'Pending Approval',
  'Approved',
  'Ready for Pickup',
  'Rented',
  'Return Requested',
  'Returned',
  'Rejected',
  'Cancelled',
]

/** Units of a product already committed between two dates (inclusive). */
export function reservedUnits(productId, startDate, endDate, excludeRentalId = null) {
  const placeholders = HOLDING_STATUSES.map(() => '?').join(', ')
  const row = get(
    `SELECT COALESCE(SUM(ri.quantity), 0) AS units
       FROM rental_items ri
       JOIN rentals r ON r.id = ri.rental_id
      WHERE ri.product_id = ?
        AND r.status IN (${placeholders})
        AND r.start_date <= ?
        AND r.end_date >= ?
        AND (? IS NULL OR r.id != ?)`,
    productId,
    ...HOLDING_STATUSES,
    endDate,
    startDate,
    excludeRentalId,
    excludeRentalId,
  )
  return Number(row?.units || 0)
}

export function availableUnits(product, startDate, endDate, excludeRentalId = null) {
  if (!startDate || !endDate) return product.total_stock
  return Math.max(0, product.total_stock - reservedUnits(product.id, startDate, endDate, excludeRentalId))
}

/** Rental amount for a duration, using the weekly rate where possible. */
export function priceForDays(days, dailyPrice, weeklyPrice) {
  const safeDays = Math.max(1, Math.trunc(days))
  const weeks = Math.floor(safeDays / 7)
  const remainder = safeDays % 7
  return weeks * weeklyPrice + remainder * dailyPrice
}

export function parseJSON(value, fallback) {
  try {
    return JSON.parse(value)
  } catch {
    return fallback
  }
}
