import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import {
  Banknote,
  CheckCircle2,
  ClipboardList,
  MapPin,
  PackageOpen,
  ShieldCheck,
  Smartphone,
} from 'lucide-react'
import { api } from '../lib/api'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { formatDate, inr, todayISO } from '../lib/format'

const METHODS = [
  {
    value: 'Cash on Pickup',
    icon: Banknote,
    title: 'Cash on Pickup',
    text: 'Pay the total amount at the lab store when you collect the kit.',
  },
  {
    value: 'UPI on Pickup',
    icon: Smartphone,
    title: 'UPI on Pickup',
    text: 'Scan the store QR and pay by UPI. Staff confirm the payment manually.',
  },
]

export default function Checkout() {
  const cart = useCart()
  const { user } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [method, setMethod] = useState('Cash on Pickup')
  const [notes, setNotes] = useState('')
  const [agreed, setAgreed] = useState(false)
  const [submitting, setSubmitting] = useState(false)
  const [error, setError] = useState('')
  const [result, setResult] = useState(null)

  if (cart.items.length === 0 && !result) {
    return (
      <div className="container-x py-20 text-center">
        <h1 className="text-xl font-extrabold">Nothing to check out</h1>
        <p className="mt-2 text-sm text-navy-500">Add products to your rental cart first.</p>
        <Link to="/electronics" className="btn-primary btn-sm mt-5">
          Browse electronics
        </Link>
      </div>
    )
  }

  if (result) {
    return (
      <div className="container-x py-16">
        <div className="mx-auto max-w-xl rounded-2xl border border-mint-200 bg-white p-8 text-center shadow-card">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-mint-50 text-mint-600">
            <CheckCircle2 size={30} />
          </span>
          <h1 className="mt-4 text-2xl font-extrabold">Rental request submitted</h1>
          <p className="mt-2 text-sm text-navy-500">
            Your request <span className="font-bold text-navy-900">{result.code}</span> is now{' '}
            <span className="font-semibold text-amber-700">Pending Approval</span>. Our team verifies
            stock and confirms it, usually within a few working hours.
          </p>

          <div className="mt-5 rounded-xl border border-navy-100 bg-[#f8fafd] p-4 text-left">
            <dl className="space-y-2 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-navy-600">Rental period</dt>
                <dd className="font-semibold text-navy-900">
                  {formatDate(result.startDate)} → {formatDate(result.endDate)}
                </dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-600">Items</dt>
                <dd className="font-semibold text-navy-900">{result.items.length} product(s)</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-600">Payment method</dt>
                <dd className="font-semibold text-navy-900">{result.paymentMethod}</dd>
              </div>
              <div className="flex justify-between border-t border-navy-200 pt-2">
                <dt className="font-bold text-navy-900">Payable at pickup</dt>
                <dd className="font-extrabold text-navy-950">{inr(result.totalAmount)}</dd>
              </div>
            </dl>
          </div>

          <div className="mt-6 flex flex-wrap justify-center gap-2">
            <Link to="/dashboard?tab=rentals" className="btn-primary btn-sm">
              Track this rental
            </Link>
            <Link to="/electronics" className="btn-outline btn-sm">
              Continue browsing
            </Link>
          </div>
        </div>
      </div>
    )
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!agreed) {
      setError('Please accept the rental terms before submitting.')
      return
    }
    if (!cart.datesValid) {
      setError('Choose a valid pickup and return date.')
      return
    }
    setSubmitting(true)
    try {
      const data = await api.post('/rentals', {
        items: cart.items.map((item) => ({
          productId: item.productId,
          quantity: item.quantity,
        })),
        startDate: cart.startDate,
        endDate: cart.endDate,
        paymentMethod: method,
        notes,
      })
      setResult(data.rental)
      cart.clear()
      toast.success(data.message)
    } catch (err) {
      setError(err.message)
      toast.error(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Checkout your rental</h1>
          <p className="mt-1.5 text-sm text-navy-500">
            Review the request and choose how you will pay at pickup. Nothing is charged online.
          </p>
        </div>
        <Link to="/cart" className="btn-outline btn-sm">
          Edit cart
        </Link>
      </div>

      <form onSubmit={submit} className="mt-7 grid gap-6 lg:grid-cols-[1.35fr_0.85fr] lg:items-start">
        <div className="space-y-5">
          <section className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-[15px] font-bold">
              <ClipboardList size={16} className="text-brand-600" /> Student details
            </h2>
            <div className="mt-3 grid gap-3 sm:grid-cols-2">
              {[
                ['Full name', user.fullName],
                ['Student ID', user.studentId],
                ['Email', user.email],
                ['Mobile', user.mobile],
                ['College', user.college],
                ['Course / branch', user.course],
              ].map(([label, value]) => (
                <div key={label} className="rounded-xl bg-navy-50/70 px-3 py-2.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wide text-navy-400">
                    {label}
                  </p>
                  <p className="text-[12.5px] font-semibold text-navy-900">{value || '—'}</p>
                </div>
              ))}
            </div>
            <p className="mt-3 text-[11.5px] text-navy-400">
              Need to change something?{' '}
              <Link to="/dashboard?tab=profile" className="font-semibold text-brand-700">
                Update your profile
              </Link>
              .
            </p>
          </section>

          <section className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-[15px] font-bold">
              <PackageOpen size={16} className="text-brand-600" /> Items in this rental
            </h2>
            <ul className="mt-3 divide-y divide-navy-100">
              {cart.items.map((item) => (
                <li key={item.productId} className="flex items-center gap-3 py-2.5">
                  <img
                    src={item.image}
                    alt={item.name}
                    className="h-12 w-14 rounded-lg object-cover"
                  />
                  <div className="flex-1">
                    <p className="text-[12.5px] font-bold text-navy-900">{item.name}</p>
                    <p className="text-[11px] text-navy-500">
                      Qty {item.quantity} · {inr(item.dailyPrice)}/day · {inr(item.deposit)}{' '}
                      deposit each
                    </p>
                  </div>
                </li>
              ))}
            </ul>
            <div className="mt-3 flex items-center gap-2 rounded-xl bg-navy-50/80 px-3 py-2.5 text-[12px] font-semibold text-navy-700">
              <MapPin size={14} className="text-brand-600" />
              Pickup on {formatDate(cart.startDate)} at Block C lab store · Return by{' '}
              {formatDate(cart.endDate)}
            </div>
          </section>

          <section className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="text-[15px] font-bold">Payment method</h2>
            <p className="mt-1 text-[12px] text-navy-500">
              ProjectBox collects payment manually at pickup. No card details are stored.
            </p>
            <div className="mt-3 grid gap-2.5 sm:grid-cols-2">
              {METHODS.map((option) => {
                const active = method === option.value
                return (
                  <label
                    key={option.value}
                    className={`flex cursor-pointer gap-3 rounded-xl border p-3.5 transition ${
                      active
                        ? 'border-brand-500 bg-brand-50/60 ring-2 ring-brand-500/15'
                        : 'border-navy-200 hover:border-brand-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      value={option.value}
                      checked={active}
                      onChange={() => setMethod(option.value)}
                      className="mt-0.5 h-4 w-4 text-brand-600 focus:ring-brand-500/30"
                    />
                    <span>
                      <span className="flex items-center gap-1.5 text-[13px] font-bold text-navy-900">
                        <option.icon size={14} className="text-brand-600" /> {option.title}
                      </span>
                      <span className="mt-0.5 block text-[11.5px] leading-relaxed text-navy-500">
                        {option.text}
                      </span>
                    </span>
                  </label>
                )
              })}
            </div>

            <div className="mt-4">
              <label htmlFor="notes" className="label">
                Notes for the ProjectBox team (optional)
              </label>
              <textarea
                id="notes"
                rows={3}
                value={notes}
                onChange={(event) => setNotes(event.target.value)}
                placeholder="e.g. Collecting on behalf of a team member, need the kit by 4 PM"
                className="input resize-none"
              />
            </div>

            <label className="mt-4 flex cursor-pointer items-start gap-2.5 rounded-xl bg-[#f8fafd] p-3">
              <input
                type="checkbox"
                checked={agreed}
                onChange={(event) => setAgreed(event.target.checked)}
                className="mt-0.5 h-4 w-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500/30"
              />
              <span className="text-[11.5px] leading-relaxed text-navy-600">
                I agree to the{' '}
                <Link to="/terms" className="font-semibold text-brand-700 underline">
                  rental terms
                </Link>
                ,{' '}
                <Link to="/return-policy" className="font-semibold text-brand-700 underline">
                  return policy
                </Link>{' '}
                and{' '}
                <Link to="/damage-policy" className="font-semibold text-brand-700 underline">
                  damage &amp; loss policy
                </Link>
                , and confirm the details above are correct.
              </span>
            </label>
          </section>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="text-[15px] font-bold">Amount payable at pickup</h2>
            <dl className="mt-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-navy-600">
                  Rental amount ({cart.days} day{cart.days === 1 ? '' : 's'})
                </dt>
                <dd className="font-bold text-navy-900">{inr(cart.rentalAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-600">Refundable security deposit</dt>
                <dd className="font-bold text-navy-900">{inr(cart.depositAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-600">Additional charges</dt>
                <dd className="font-bold text-mint-700">₹0</dd>
              </div>
              <div className="flex justify-between border-t border-navy-200 pt-3">
                <dt className="font-bold text-navy-900">Total payable</dt>
                <dd className="font-display text-lg font-extrabold text-navy-950">
                  {inr(cart.total)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 flex items-start gap-2 rounded-lg bg-mint-50 p-2.5 text-[11.5px] leading-relaxed text-mint-800">
              <ShieldCheck size={13} className="mt-0.5 shrink-0" />
              {inr(cart.depositAmount)} is refundable. It is returned to you after the kit is
              checked in, usually the same day.
            </p>

            {error && (
              <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-[11.5px] font-semibold text-rose-700">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary mt-4 w-full">
              {submitting ? 'Submitting request…' : 'Submit rental request'}
            </button>
            <p className="mt-2 text-center text-[11px] text-navy-400">
              Requests are confirmed by our team before pickup.
            </p>
            {cart.startDate < todayISO() && (
              <p className="mt-2 text-center text-[11px] font-semibold text-rose-600">
                Pickup date cannot be in the past.
              </p>
            )}
          </div>
        </aside>
      </form>
    </div>
  )
}
