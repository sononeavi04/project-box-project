const currency = new Intl.NumberFormat('en-IN', {
  style: 'currency',
  currency: 'INR',
  maximumFractionDigits: 0,
})

export const inr = (value) => currency.format(Number(value) || 0)

export const compactInr = (value) => {
  const amount = Number(value) || 0
  if (amount >= 100000) return `₹${(amount / 100000).toFixed(1)}L`
  if (amount >= 1000) return `₹${(amount / 1000).toFixed(1)}k`
  return `₹${amount}`
}

export function todayISO() {
  return new Date().toISOString().slice(0, 10)
}

export function addDaysISO(iso, days) {
  const date = new Date(`${iso}T00:00:00Z`)
  date.setUTCDate(date.getUTCDate() + days)
  return date.toISOString().slice(0, 10)
}

export function rentalDays(startDate, endDate) {
  if (!startDate || !endDate) return 0
  const start = new Date(`${startDate}T00:00:00Z`)
  const end = new Date(`${endDate}T00:00:00Z`)
  const diff = Math.round((end - start) / 86_400_000) + 1
  return diff > 0 ? diff : 0
}

/** Mirrors the server: full weeks are billed at the weekly rate. */
export function priceForDays(days, dailyPrice, weeklyPrice) {
  const safeDays = Math.max(1, Math.trunc(days))
  const weeks = Math.floor(safeDays / 7)
  return weeks * weeklyPrice + (safeDays % 7) * dailyPrice
}

export function formatDate(iso) {
  if (!iso) return '—'
  const date = new Date(`${String(iso).slice(0, 10)}T00:00:00Z`)
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleDateString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    timeZone: 'UTC',
  })
}

export function formatDateTime(value) {
  if (!value) return '—'
  const date = new Date(String(value).replace(' ', 'T') + 'Z')
  if (Number.isNaN(date.getTime())) return '—'
  return date.toLocaleString('en-IN', {
    day: 'numeric',
    month: 'short',
    year: 'numeric',
    hour: 'numeric',
    minute: '2-digit',
  })
}

export function daysUntil(iso) {
  if (!iso) return null
  const target = new Date(`${iso}T00:00:00Z`)
  const today = new Date(`${todayISO()}T00:00:00Z`)
  return Math.round((target - today) / 86_400_000)
}

export const STATUS_STYLES = {
  'Pending Approval': 'bg-amber-50 text-amber-700 border-amber-200',
  Approved: 'bg-sky-50 text-sky-700 border-sky-200',
  'Ready for Pickup': 'bg-indigo-50 text-indigo-700 border-indigo-200',
  Rented: 'bg-mint-50 text-mint-700 border-mint-200',
  'Return Requested': 'bg-violet-50 text-violet-700 border-violet-200',
  Returned: 'bg-emerald-50 text-emerald-700 border-emerald-200',
  Rejected: 'bg-rose-50 text-rose-700 border-rose-200',
  Cancelled: 'bg-navy-100 text-navy-600 border-navy-200',
  Paid: 'bg-mint-50 text-mint-700 border-mint-200',
  Pending: 'bg-amber-50 text-amber-700 border-amber-200',
  Refunded: 'bg-sky-50 text-sky-700 border-sky-200',
  active: 'bg-mint-50 text-mint-700 border-mint-200',
  blocked: 'bg-rose-50 text-rose-700 border-rose-200',
}

export const STATUS_HELP = {
  'Pending Approval': 'Waiting for the ProjectBox team to confirm stock and dates.',
  Approved: 'Approved — the deposit is collected at pickup.',
  'Ready for Pickup': 'Packed and waiting for you at the lab store.',
  Rented: 'With you now. Return it on or before the return date.',
  'Return Requested': 'Return requested — hand the kit in for verification.',
  Returned: 'Returned and verified. Deposit refunded.',
  Rejected: 'This request could not be approved.',
  Cancelled: 'This request was cancelled.',
}

export function humanStatus(status) {
  return status ?? '—'
}
