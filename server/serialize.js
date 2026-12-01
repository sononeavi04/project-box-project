import { parseJSON } from './db.js'

export function categoryJson(row) {
  if (!row) return null
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    image: row.image,
    order: row.sort_order,
    productCount: row.product_count ?? undefined,
  }
}

export function productJson(row, extra = {}) {
  if (!row) return null
  return {
    id: row.id,
    slug: row.slug,
    name: row.name,
    tagline: row.tagline,
    description: row.description,
    brand: row.brand,
    condition: row.condition,
    image: row.image,
    specs: parseJSON(row.specs, []),
    included: parseJSON(row.included, []),
    instructions: row.instructions,
    dailyPrice: row.daily_price,
    weeklyPrice: row.weekly_price,
    deposit: row.deposit,
    totalStock: row.total_stock,
    isActive: Boolean(row.is_active),
    featured: Boolean(row.is_featured),
    category: row.category_slug
      ? { id: row.category_id, slug: row.category_slug, name: row.category_name }
      : { id: row.category_id },
    rentedCount: row.rented_count ?? undefined,
    ...extra,
  }
}

export function rentalItemJson(row) {
  return {
    id: row.id,
    productId: row.product_id,
    name: row.product_name,
    slug: row.product_slug,
    image: row.product_image,
    category: row.category_name,
    quantity: row.quantity,
    dailyPrice: row.daily_price,
    weeklyPrice: row.weekly_price,
    lineAmount: row.line_amount,
    depositAmount: row.deposit_amount,
  }
}

export function rentalJson(row, items = []) {
  if (!row) return null
  return {
    id: row.id,
    code: row.code,
    userId: row.user_id,
    status: row.status,
    startDate: row.start_date,
    endDate: row.end_date,
    days: row.days,
    rentalAmount: row.rental_amount,
    depositAmount: row.deposit_amount,
    additionalCharges: row.additional_charges,
    totalAmount: row.total_amount,
    paymentMethod: row.payment_method,
    paymentStatus: row.payment_status,
    pickupLocation: row.pickup_location,
    notes: row.notes,
    adminNote: row.admin_note,
    createdAt: row.created_at,
    updatedAt: row.updated_at,
    items: items.map(rentalItemJson),
    student: row.student_name
      ? {
          id: row.user_id,
          name: row.student_name,
          email: row.student_email,
          mobile: row.student_mobile,
          college: row.student_college,
          course: row.student_course,
          studentId: row.student_id,
        }
      : undefined,
    overdue:
      row.status === 'Rented' || row.status === 'Return Requested'
        ? row.end_date < new Date().toISOString().slice(0, 10)
        : false,
  }
}
