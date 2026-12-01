import { useEffect, useMemo, useState } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import {
  BadgeIndianRupee,
  CalendarClock,
  ClipboardList,
  CreditCard,
  LayoutDashboard,
  Package,
  User,
} from 'lucide-react'
import { api } from '../lib/api'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'
import { daysUntil, formatDate, formatDateTime, inr } from '../lib/format'
import RentalCard from '../components/RentalCard.jsx'
import StatusBadge from '../components/StatusBadge.jsx'

const TABS = [
  { key: 'overview', label: 'Overview', icon: LayoutDashboard },
  { key: 'rentals', label: 'My rentals', icon: Package },
  { key: 'payments', label: 'Payments', icon: CreditCard },
  { key: 'profile', label: 'Profile', icon: User },
]

const FILTERS = ['All', 'Active', 'Pending Approval', 'Returned', 'Cancelled']

export default function Dashboard() {
  const { user, updateProfile } = useAuth()
  const toast = useToast()
  const [params, setParams] = useSearchParams()
  const tab = TABS.some((item) => item.key === params.get('tab'))
    ? params.get('tab')
    : 'overview'

  const [rentals, setRentals] = useState([])
  const [payments, setPayments] = useState([])
  const [summary, setSummary] = useState({ paid: 0, pending: 0 })
  const [loading, setLoading] = useState(true)
  const [busy, setBusy] = useState(false)
  const [filter, setFilter] = useState('All')

  const [profileForm, setProfileForm] = useState({
    fullName: user?.fullName || '',
    mobile: user?.mobile || '',
    college: user?.college || '',
    course: user?.course || '',
    studentId: user?.studentId || '',
  })
  const [passwordForm, setPasswordForm] = useState({ currentPassword: '', newPassword: '' })
  const [savingProfile, setSavingProfile] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/rentals'), api.get('/payments')])
      .then(([rentalData, paymentData]) => {
        setRentals(rentalData.rentals)
        setPayments(paymentData.payments)
        setSummary(paymentData.summary)
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const stats = useMemo(() => {
    const active = rentals.filter((rental) =>
      ['Approved', 'Ready for Pickup', 'Rented', 'Return Requested'].includes(rental.status),
    )
    const pending = rentals.filter((rental) => rental.status === 'Pending Approval')
    const deposits = rentals
      .filter((rental) => ['Rented', 'Return Requested'].includes(rental.status))
      .reduce((sum, rental) => sum + rental.depositAmount, 0)
    const nextReturn = rentals
      .filter((rental) => rental.status === 'Rented')
      .sort((a, b) => a.endDate.localeCompare(b.endDate))[0]
    return { active, pending, deposits, nextReturn }
  }, [rentals])

  const filteredRentals = rentals.filter((rental) => {
    if (filter === 'All') return true
    if (filter === 'Active')
      return ['Approved', 'Ready for Pickup', 'Rented', 'Return Requested'].includes(rental.status)
    return rental.status === filter
  })

  const cancelRental = async (rental) => {
    if (!window.confirm(`Cancel rental ${rental.code}? The deposit will not be charged.`)) return
    setBusy(true)
    try {
      const data = await api.patch(`/rentals/${rental.id}/cancel`)
      toast.success(data.message)
      load()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  const requestReturn = async (rental) => {
    setBusy(true)
    try {
      const data = await api.patch(`/rentals/${rental.id}/return-request`)
      toast.success(data.message)
      load()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusy(false)
    }
  }

  const saveProfile = async (event) => {
    event.preventDefault()
    setSavingProfile(true)
    try {
      await updateProfile(profileForm)
      toast.success('Profile updated.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSavingProfile(false)
    }
  }

  const changePassword = async (event) => {
    event.preventDefault()
    try {
      await api.patch('/auth/password', passwordForm)
      toast.success('Password changed.')
      setPasswordForm({ currentPassword: '', newPassword: '' })
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">
            Student dashboard
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">
            Hello, {user.fullName.split(' ')[0]}
          </h1>
          <p className="mt-1 text-sm text-navy-500">
            {user.course} · {user.college}
          </p>
        </div>
        <Link to="/electronics" className="btn-primary btn-sm">
          Rent something new
        </Link>
      </div>

      <div className="mt-6 flex gap-1 overflow-x-auto border-b border-navy-100 no-scrollbar">
        {TABS.map((item) => (
          <button
            key={item.key}
            type="button"
            onClick={() => setParams({ tab: item.key })}
            className={`flex shrink-0 items-center gap-1.5 border-b-2 px-3.5 py-2.5 text-[13px] font-bold transition ${
              tab === item.key
                ? 'border-brand-600 text-brand-700'
                : 'border-transparent text-navy-500 hover:text-navy-800'
            }`}
          >
            <item.icon size={15} /> {item.label}
          </button>
        ))}
      </div>

      {tab === 'overview' && (
        <div className="mt-6 space-y-6">
          <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
            {[
              {
                label: 'Active rentals',
                value: stats.active.length,
                hint: 'Approved, ready or with you',
                icon: Package,
                tone: 'text-brand-600 bg-brand-50',
              },
              {
                label: 'Pending approval',
                value: stats.pending.length,
                hint: 'Waiting for our team',
                icon: ClipboardList,
                tone: 'text-amber-600 bg-amber-50',
              },
              {
                label: 'Deposit with us',
                value: inr(stats.deposits),
                hint: 'Refundable on return',
                icon: BadgeIndianRupee,
                tone: 'text-mint-600 bg-mint-50',
              },
              {
                label: 'Lifetime spend',
                value: inr(summary.paid),
                hint: 'Rental + deposit paid',
                icon: CreditCard,
                tone: 'text-navy-700 bg-navy-100',
              },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
                <span className={`grid h-9 w-9 place-items-center rounded-xl ${card.tone}`}>
                  <card.icon size={17} />
                </span>
                <p className="mt-3 font-display text-xl font-extrabold text-navy-950">{card.value}</p>
                <p className="text-[12px] font-semibold text-navy-700">{card.label}</p>
                <p className="mt-0.5 text-[11px] text-navy-400">{card.hint}</p>
              </div>
            ))}
          </div>

          {stats.nextReturn && (
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-brand-200 bg-gradient-to-r from-brand-50 to-white p-5">
              <div className="flex items-center gap-3">
                <span className="grid h-11 w-11 place-items-center rounded-xl bg-white text-brand-700 shadow-sm">
                  <CalendarClock size={20} />
                </span>
                <div>
                  <p className="text-[12.5px] font-bold text-navy-950">
                    Next return: {stats.nextReturn.code}
                  </p>
                  <p className="text-[11.5px] text-navy-600">
                    Due {formatDate(stats.nextReturn.endDate)} ·{' '}
                    {daysUntil(stats.nextReturn.endDate)} day(s) remaining ·{' '}
                    {stats.nextReturn.items.map((item) => item.name).join(', ')}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={() => requestReturn(stats.nextReturn)}
                disabled={busy}
                className="btn-primary btn-sm"
              >
                Request return
              </button>
            </div>
          )}

          <div>
            <div className="flex items-center justify-between">
              <h2 className="text-[15px] font-bold">Recent rentals</h2>
              <button
                type="button"
                onClick={() => setParams({ tab: 'rentals' })}
                className="text-[12px] font-bold text-brand-700 hover:text-brand-800"
              >
                View all
              </button>
            </div>
            <div className="mt-3 space-y-3">
              {loading ? (
                <div className="h-28 animate-pulse rounded-2xl bg-white" />
              ) : rentals.length === 0 ? (
                <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-8 text-center">
                  <p className="text-sm font-semibold text-navy-700">No rentals yet</p>
                  <p className="mt-1 text-[12.5px] text-navy-500">
                    Browse the catalog and add components to your cart to get started.
                  </p>
                  <Link to="/electronics" className="btn-primary btn-sm mt-4">
                    Browse electronics
                  </Link>
                </div>
              ) : (
                rentals
                  .slice(0, 3)
                  .map((rental) => (
                    <RentalCard
                      key={rental.id}
                      rental={rental}
                      onCancel={cancelRental}
                      onReturn={requestReturn}
                      busy={busy}
                    />
                  ))
              )}
            </div>
          </div>
        </div>
      )}

      {tab === 'rentals' && (
        <div className="mt-6">
          <div className="flex flex-wrap items-center gap-1.5">
            {FILTERS.map((item) => (
              <button
                key={item}
                type="button"
                onClick={() => setFilter(item)}
                className={`chip ${filter === item ? 'chip-active' : ''}`}
              >
                {item}
                <span className="opacity-60">
                  {item === 'All'
                    ? rentals.length
                    : item === 'Active'
                      ? stats.active.length
                      : rentals.filter((rental) => rental.status === item).length}
                </span>
              </button>
            ))}
          </div>

          <div className="mt-4 space-y-3">
            {loading ? (
              <div className="h-32 animate-pulse rounded-2xl bg-white" />
            ) : filteredRentals.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center text-sm text-navy-500">
                No rentals in this category yet.
              </div>
            ) : (
              filteredRentals.map((rental) => (
                <RentalCard
                  key={rental.id}
                  rental={rental}
                  onCancel={cancelRental}
                  onReturn={requestReturn}
                  busy={busy}
                />
              ))
            )}
          </div>
        </div>
      )}

      {tab === 'payments' && (
        <div className="mt-6 space-y-5">
          <div className="grid gap-4 sm:grid-cols-3">
            {[
              { label: 'Total paid', value: inr(summary.paid), tone: 'text-mint-700' },
              { label: 'Pending at pickup', value: inr(summary.pending), tone: 'text-amber-700' },
              { label: 'Payment records', value: payments.length, tone: 'text-navy-900' },
            ].map((card) => (
              <div key={card.label} className="rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
                <p className="text-[11px] font-bold uppercase tracking-wide text-navy-400">
                  {card.label}
                </p>
                <p className={`mt-1.5 font-display text-xl font-extrabold ${card.tone}`}>
                  {card.value}
                </p>
              </div>
            ))}
          </div>

          <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
            <div className="overflow-x-auto">
              <table className="w-full min-w-[680px] text-left text-[12.5px]">
                <thead className="bg-navy-50/80 text-[10.5px] uppercase tracking-wide text-navy-500">
                  <tr>
                    <th className="px-4 py-3 font-bold">Rental</th>
                    <th className="px-4 py-3 font-bold">Amount</th>
                    <th className="px-4 py-3 font-bold">Method</th>
                    <th className="px-4 py-3 font-bold">Status</th>
                    <th className="px-4 py-3 font-bold">Reference</th>
                    <th className="px-4 py-3 font-bold">Date</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-navy-100">
                  {payments.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="px-4 py-10 text-center text-navy-500">
                        No payments recorded yet.
                      </td>
                    </tr>
                  ) : (
                    payments.map((payment) => (
                      <tr key={payment.id} className="hover:bg-navy-50/50">
                        <td className="px-4 py-3 font-mono font-semibold text-navy-900">
                          {payment.rentalCode}
                        </td>
                        <td className="px-4 py-3 font-bold text-navy-900">{inr(payment.amount)}</td>
                        <td className="px-4 py-3 text-navy-600">{payment.method}</td>
                        <td className="px-4 py-3">
                          <StatusBadge status={payment.status} />
                        </td>
                        <td className="px-4 py-3 font-mono text-[11.5px] text-navy-500">
                          {payment.reference || '—'}
                        </td>
                        <td className="px-4 py-3 text-navy-600">
                          {formatDateTime(payment.paidAt || payment.createdAt)}
                        </td>
                      </tr>
                    ))
                  )}
                </tbody>
              </table>
            </div>
          </div>
          <p className="text-[11.5px] text-navy-500">
            Payments are collected at pickup by cash or UPI and confirmed manually by our team. No
            online payment gateway is used.
          </p>
        </div>
      )}

      {tab === 'profile' && (
        <div className="mt-6 grid gap-5 lg:grid-cols-[1.2fr_0.8fr]">
          <form onSubmit={saveProfile} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="text-[15px] font-bold">Profile details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {[
                ['fullName', 'Full name'],
                ['mobile', 'Mobile number'],
                ['college', 'College name'],
                ['course', 'Course / branch'],
                ['studentId', 'Student ID'],
              ].map(([name, label]) => (
                <div key={name} className={name === 'college' ? 'sm:col-span-2' : ''}>
                  <label htmlFor={name} className="label">
                    {label}
                  </label>
                  <input
                    id={name}
                    value={profileForm[name]}
                    onChange={(event) =>
                      setProfileForm({ ...profileForm, [name]: event.target.value })
                    }
                    className="input"
                  />
                </div>
              ))}
              <div className="sm:col-span-2">
                <label className="label">Email address</label>
                <input value={user.email} readOnly className="input bg-navy-50 text-navy-500" />
                <p className="mt-1 text-[11px] text-navy-400">
                  Email cannot be changed. Contact support if it is incorrect.
                </p>
              </div>
            </div>
            <button type="submit" disabled={savingProfile} className="btn-primary btn-sm mt-4">
              {savingProfile ? 'Saving…' : 'Save changes'}
            </button>
          </form>

          <form onSubmit={changePassword} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="text-[15px] font-bold">Change password</h2>
            <div className="mt-4 space-y-3">
              <div>
                <label htmlFor="currentPassword" className="label">
                  Current password
                </label>
                <input
                  id="currentPassword"
                  type="password"
                  value={passwordForm.currentPassword}
                  onChange={(event) =>
                    setPasswordForm({ ...passwordForm, currentPassword: event.target.value })
                  }
                  className="input"
                />
              </div>
              <div>
                <label htmlFor="newPassword" className="label">
                  New password
                </label>
                <input
                  id="newPassword"
                  type="password"
                  value={passwordForm.newPassword}
                  onChange={(event) =>
                    setPasswordForm({ ...passwordForm, newPassword: event.target.value })
                  }
                  className="input"
                />
                <p className="mt-1 text-[11px] text-navy-400">
                  Minimum 8 characters with a letter and a number.
                </p>
              </div>
            </div>
            <button type="submit" className="btn-navy btn-sm mt-4">
              Update password
            </button>
          </form>
        </div>
      )}
    </div>
  )
}
