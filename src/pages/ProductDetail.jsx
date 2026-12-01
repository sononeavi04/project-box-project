import { useEffect, useMemo, useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowRight,
  CalendarDays,
  CheckCircle2,
  ClipboardCheck,
  Info,
  MapPin,
  PackageCheck,
  ShieldCheck,
  ShoppingCart,
  Wrench,
  Zap,
} from 'lucide-react'
import { api } from '../lib/api'
import {
  addDaysISO,
  formatDate,
  inr,
  priceForDays,
  rentalDays,
  todayISO,
} from '../lib/format'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import ProductCard from '../components/ProductCard.jsx'

export default function ProductDetail() {
  const { slug } = useParams()
  const navigate = useNavigate()
  const { addItem, setDates } = useCart()
  const { user } = useAuth()
  const toast = useToast()

  const [product, setProduct] = useState(null)
  const [related, setRelated] = useState([])
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [startDate, setStartDate] = useState(todayISO())
  const [endDate, setEndDate] = useState(addDaysISO(todayISO(), 6))
  const [quantity, setQuantity] = useState(1)
  const [availability, setAvailability] = useState(null)
  const [checking, setChecking] = useState(false)

  useEffect(() => {
    let active = true
    setLoading(true)
    setError('')
    api
      .get(`/products/${slug}`)
      .then((data) => {
        if (!active) return
        setProduct(data.product)
        setRelated(data.related)
      })
      .catch((err) => {
        if (active) setError(err.message)
      })
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [slug])

  useEffect(() => {
    if (!product) return
    let active = true
    setChecking(true)
    const timer = window.setTimeout(() => {
      api
        .get(`/products/${product.slug}/availability?start=${startDate}&end=${endDate}`)
        .then((data) => {
          if (active) setAvailability(data)
        })
        .catch(() => {
          if (active) setAvailability(null)
        })
        .finally(() => active && setChecking(false))
    }, 250)
    return () => {
      active = false
      window.clearTimeout(timer)
    }
  }, [product, startDate, endDate])

  const days = rentalDays(startDate, endDate)
  const datesValid = days > 0 && startDate >= todayISO()

  const pricing = useMemo(() => {
    if (!product) return { rentalAmount: 0, depositAmount: 0, total: 0 }
    const safeDays = Math.max(1, days)
    const rentalAmount = priceForDays(safeDays, product.dailyPrice, product.weeklyPrice) * quantity
    const depositAmount = product.deposit * quantity
    return { rentalAmount, depositAmount, total: rentalAmount + depositAmount }
  }, [product, days, quantity])

  const availableForDates = availability?.available ?? product?.availableNow ?? 0
  const canBook = datesValid && availableForDates >= quantity && quantity > 0

  const handleDateChange = (field, value) => {
    if (field === 'start') {
      setStartDate(value)
      if (value && endDate < value) setEndDate(addDaysISO(value, 6))
    } else {
      setEndDate(value)
    }
  }

  const addToCart = () => {
    if (!canBook) return
    setDates(startDate, endDate)
    addItem({ ...product, availableNow: availableForDates }, quantity)
    toast.success(`${quantity} × ${product.name} added to your rental cart.`)
    navigate('/cart')
  }

  const rentNow = () => {
    if (!canBook) return
    setDates(startDate, endDate)
    addItem({ ...product, availableNow: availableForDates }, quantity)
    navigate(user ? '/checkout' : '/login?next=/checkout')
  }

  if (loading) {
    return (
      <div className="container-x py-12">
        <div className="grid gap-8 lg:grid-cols-[1.1fr_0.9fr]">
          <div className="card aspect-[4/3] animate-pulse bg-navy-50" />
          <div className="space-y-4">
            <div className="h-8 w-3/4 animate-pulse rounded-lg bg-navy-100" />
            <div className="h-24 animate-pulse rounded-xl bg-navy-50" />
            <div className="h-64 animate-pulse rounded-xl bg-navy-50" />
          </div>
        </div>
      </div>
    )
  }

  if (error || !product) {
    return (
      <div className="container-x py-24 text-center">
        <h1 className="text-2xl font-extrabold">Product not found</h1>
        <p className="mx-auto mt-2 max-w-md text-sm text-navy-500">
          {error || 'This product may have been removed from the catalog.'}
        </p>
        <Link to="/electronics" className="btn-primary btn-sm mt-6">
          Back to catalog
        </Link>
      </div>
    )
  }

  return (
    <div className="container-x py-8 lg:py-10">
      <nav className="text-[12px] font-semibold text-navy-400">
        <Link to="/" className="hover:text-brand-700">
          Home
        </Link>
        <span className="mx-1.5">/</span>
        <Link to="/electronics" className="hover:text-brand-700">
          Electronics
        </Link>
        <span className="mx-1.5">/</span>
        <Link
          to={`/electronics?category=${product.category.slug}`}
          className="hover:text-brand-700"
        >
          {product.category.name}
        </Link>
        <span className="mx-1.5">/</span>
        <span className="text-navy-700">{product.name}</span>
      </nav>

      <div className="mt-5 grid gap-8 lg:grid-cols-[1.12fr_0.88fr]">
        <div>
          <div className="relative overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
            <img
              src={product.image}
              alt={product.name}
              className="aspect-[16/11] w-full object-cover"
            />
            <div className="absolute left-4 top-4 flex flex-wrap gap-2">
              <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-navy-700 shadow-sm">
                {product.category.name}
              </span>
              <span className="rounded-full bg-white/95 px-3 py-1 text-[11px] font-bold text-navy-700 shadow-sm">
                Condition: {product.condition}
              </span>
            </div>
            <span
              className={`absolute right-4 top-4 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[11px] font-bold text-white shadow-sm ${
                product.availableNow > 0 ? 'bg-mint-600' : 'bg-navy-900'
              }`}
            >
              {product.availableNow > 0 ? <CheckCircle2 size={12} /> : <AlertTriangle size={12} />}
              {product.availableNow > 0
                ? `${product.availableNow} of ${product.totalStock} available today`
                : 'Fully booked today'}
            </span>
          </div>

          <div className="mt-4 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              { icon: ShieldCheck, label: 'Refundable deposit', value: inr(product.deposit) },
              { icon: PackageCheck, label: 'Total units', value: `${product.totalStock} in stock` },
              { icon: Zap, label: 'Weekly rate', value: `${inr(product.weeklyPrice)}/week` },
              { icon: MapPin, label: 'Pickup', value: 'Block C lab store' },
            ].map((item) => (
              <div key={item.label} className="rounded-xl border border-navy-100 bg-white p-3">
                <item.icon size={15} className="text-brand-600" />
                <p className="mt-2 text-[10.5px] font-semibold uppercase tracking-wide text-navy-400">
                  {item.label}
                </p>
                <p className="text-[12.5px] font-bold text-navy-900">{item.value}</p>
              </div>
            ))}
          </div>

          <section className="mt-8">
            <h2 className="text-lg font-extrabold">About this product</h2>
            <p className="mt-2 text-[13.5px] leading-relaxed text-navy-600">
              {product.description}
            </p>
          </section>

          <section className="mt-8 grid gap-6 sm:grid-cols-2">
            <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
              <h2 className="flex items-center gap-2 text-[15px] font-bold">
                <ClipboardCheck size={16} className="text-brand-600" /> Technical specifications
              </h2>
              <dl className="mt-3 divide-y divide-navy-100">
                {product.specs.map(([label, value]) => (
                  <div key={label} className="flex items-start justify-between gap-4 py-2">
                    <dt className="text-[12.5px] font-semibold text-navy-500">{label}</dt>
                    <dd className="text-right text-[12.5px] font-bold text-navy-900">{value}</dd>
                  </div>
                ))}
              </dl>
            </div>

            <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
              <h2 className="flex items-center gap-2 text-[15px] font-bold">
                <PackageCheck size={16} className="text-mint-600" /> What&apos;s in the box
              </h2>
              <ul className="mt-3 space-y-2">
                {product.included.map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[12.5px] text-navy-600">
                    <CheckCircle2 size={14} className="mt-0.5 shrink-0 text-mint-600" />
                    {item}
                  </li>
                ))}
              </ul>
              <p className="mt-4 flex items-start gap-2 rounded-lg bg-amber-50 p-2.5 text-[11.5px] leading-relaxed text-amber-800">
                <Info size={13} className="mt-0.5 shrink-0" />
                Return every item listed above. Missing accessories are charged at replacement cost.
              </p>
            </div>
          </section>

          <section className="mt-6 rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-[15px] font-bold">
              <Wrench size={16} className="text-navy-500" /> Usage instructions
            </h2>
            <p className="mt-2 text-[13px] leading-relaxed text-navy-600">{product.instructions}</p>
            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="rounded-xl bg-navy-50/70 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-navy-400">
                  Pickup window
                </p>
                <p className="mt-1 text-[12.5px] font-semibold text-navy-800">
                  Mon – Sat, 9:30 AM – 7:00 PM
                </p>
              </div>
              <div className="rounded-xl bg-navy-50/70 p-3">
                <p className="text-[11px] font-bold uppercase tracking-wide text-navy-400">
                  Late return
                </p>
                <p className="mt-1 text-[12.5px] font-semibold text-navy-800">
                  1× daily rent per extra day
                </p>
              </div>
            </div>
          </section>
        </div>

        {/* Booking panel */}
        <aside className="lg:sticky lg:top-24 lg:self-start">
          <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <p className="text-[11px] font-bold uppercase tracking-[0.12em] text-brand-700">
              {product.brand}
            </p>
            <h1 className="mt-1.5 text-xl font-extrabold leading-snug">{product.name}</h1>
            <p className="mt-1.5 text-[13px] leading-relaxed text-navy-500">{product.tagline}</p>

            <div className="mt-4 flex items-end gap-2 border-b border-navy-100 pb-4">
              <span className="font-display text-3xl font-extrabold text-navy-950">
                {inr(product.dailyPrice)}
              </span>
              <span className="pb-1 text-[13px] font-semibold text-navy-400">per day</span>
              <span className="ml-auto rounded-lg bg-mint-50 px-2.5 py-1.5 text-[11.5px] font-bold text-mint-700">
                {inr(product.weeklyPrice)} / week
              </span>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="startDate" className="label">
                  Pickup date
                </label>
                <input
                  id="startDate"
                  type="date"
                  value={startDate}
                  min={todayISO()}
                  onChange={(event) => handleDateChange('start', event.target.value)}
                  className="input py-2"
                />
              </div>
              <div>
                <label htmlFor="endDate" className="label">
                  Return date
                </label>
                <input
                  id="endDate"
                  type="date"
                  value={endDate}
                  min={startDate || todayISO()}
                  onChange={(event) => handleDateChange('end', event.target.value)}
                  className="input py-2"
                />
              </div>
            </div>

            <div className="mt-3 flex items-center justify-between rounded-xl bg-navy-50/80 px-3.5 py-2.5">
              <span className="flex items-center gap-1.5 text-[12px] font-semibold text-navy-600">
                <CalendarDays size={14} className="text-brand-600" />
                {datesValid ? `${days} rental day${days === 1 ? '' : 's'}` : 'Choose valid dates'}
              </span>
              <span
                className={`text-[11.5px] font-bold ${
                  availability && availability.available >= quantity ? 'text-mint-700' : 'text-rose-600'
                }`}
              >
                {checking
                  ? 'Checking stock…'
                  : availability
                    ? `${availability.available} free for these dates`
                    : '—'}
              </span>
            </div>

            <div className="mt-3">
              <label htmlFor="quantity" className="label">
                Quantity
              </label>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => setQuantity((value) => Math.max(1, value - 1))}
                  className="grid h-10 w-10 place-items-center rounded-lg border border-navy-200 text-navy-700 transition hover:border-brand-300 hover:text-brand-700"
                  aria-label="Decrease quantity"
                >
                  −
                </button>
                <input
                  id="quantity"
                  type="number"
                  min="1"
                  max={Math.max(1, availableForDates)}
                  value={quantity}
                  onChange={(event) =>
                    setQuantity(
                      Math.max(1, Math.min(Number(event.target.value) || 1, Math.max(1, availableForDates))),
                    )
                  }
                  className="input w-16 py-2 text-center"
                />
                <button
                  type="button"
                  onClick={() =>
                    setQuantity((value) => Math.min(Math.max(1, availableForDates), value + 1))
                  }
                  className="grid h-10 w-10 place-items-center rounded-lg border border-navy-200 text-navy-700 transition hover:border-brand-300 hover:text-brand-700"
                  aria-label="Increase quantity"
                >
                  +
                </button>
                <span className="text-[11.5px] font-medium text-navy-400">
                  Max {Math.max(1, availableForDates)} for these dates
                </span>
              </div>
            </div>

            <div className="mt-4 rounded-xl border border-navy-100 bg-[#f8fafd] p-3.5">
              <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-navy-400">
                Price breakdown
              </p>
              <dl className="mt-2.5 space-y-2 text-[12.5px]">
                <div className="flex justify-between">
                  <dt className="text-navy-600">
                    Rental amount ({Math.max(1, days)} day{Math.max(1, days) === 1 ? '' : 's'} ×{' '}
                    {quantity})
                  </dt>
                  <dd className="font-bold text-navy-900">{inr(pricing.rentalAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-navy-600">Refundable security deposit</dt>
                  <dd className="font-bold text-navy-900">{inr(pricing.depositAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-navy-600">Additional charges</dt>
                  <dd className="font-bold text-mint-700">₹0</dd>
                </div>
                <div className="flex justify-between border-t border-navy-200 pt-2 text-[13.5px]">
                  <dt className="font-bold text-navy-900">Total payable</dt>
                  <dd className="font-display text-base font-extrabold text-navy-950">
                    {inr(pricing.total)}
                  </dd>
                </div>
              </dl>
              <p className="mt-2 text-[10.5px] leading-relaxed text-navy-400">
                Deposit of {inr(pricing.depositAmount)} is refunded after the kit is returned and
                verified. Pay by cash or UPI at pickup.
              </p>
            </div>

            {!canBook && (
              <p className="mt-3 flex items-start gap-2 rounded-lg bg-rose-50 p-2.5 text-[11.5px] font-medium leading-relaxed text-rose-700">
                <AlertTriangle size={13} className="mt-0.5 shrink-0" />
                {!datesValid
                  ? 'Choose a valid pickup and return date to continue.'
                  : `Only ${availableForDates} unit(s) are free for these dates. Reduce the quantity or pick different dates.`}
              </p>
            )}

            <div className="mt-4 space-y-2">
              <button type="button" onClick={rentNow} disabled={!canBook} className="btn-primary w-full">
                <Zap size={15} /> Rent now
              </button>
              <button type="button" onClick={addToCart} disabled={!canBook} className="btn-outline w-full">
                <ShoppingCart size={15} /> Add to rental cart
              </button>
            </div>

            <ul className="mt-4 space-y-1.5 border-t border-navy-100 pt-3.5">
              {['Tested before every rental', 'Free replacement if it fails', 'Deposit refunded on return'].map(
                (item) => (
                  <li key={item} className="flex items-center gap-1.5 text-[11.5px] text-navy-500">
                    <CheckCircle2 size={12} className="text-mint-600" /> {item}
                  </li>
                ),
              )}
            </ul>
          </div>

          <div className="mt-3 rounded-2xl border border-navy-100 bg-white p-4">
            <p className="text-[11px] font-bold uppercase tracking-[0.1em] text-navy-400">
              Rental summary
            </p>
            <p className="mt-2 text-[12.5px] leading-relaxed text-navy-600">
              {formatDate(startDate)} → {formatDate(endDate)}
              <span className="mx-1.5 text-navy-300">·</span>
              {days > 0 ? `${days} day${days === 1 ? '' : 's'}` : 'Invalid range'}
            </p>
          </div>
        </aside>
      </div>

      {related.length > 0 && (
        <section className="mt-14">
          <div className="flex items-end justify-between">
            <h2 className="text-xl font-extrabold">Students also rent</h2>
            <Link
              to={`/electronics?category=${product.category.slug}`}
              className="inline-flex items-center gap-1 text-[13px] font-bold text-brand-700 hover:text-brand-800"
            >
              More in {product.category.name} <ArrowRight size={14} />
            </Link>
          </div>
          <div className="mt-5 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {related.map((item) => (
              <ProductCard key={item.id} product={item} compact />
            ))}
          </div>
        </section>
      )}
    </div>
  )
}
