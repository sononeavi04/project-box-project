import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  ArrowUpRight,
  Boxes,
  CalendarClock,
  IndianRupee,
  Mail,
  PackageCheck,
  Users,
} from 'lucide-react'
import { api } from '../../lib/api'
import { BarChart, ProgressRow, Sparkline } from '../../components/Charts.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { formatDate, inr } from '../../lib/format'

export default function AdminOverview() {
  const [data, setData] = useState(null)
  const [messages, setMessages] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([api.get('/admin/summary'), api.get('/admin/messages').catch(() => ({ messages: [] }))])
      .then(([summary, inbox]) => {
        if (!active) return
        setData(summary)
        setMessages(inbox.messages.slice(0, 3))
      })
      .catch(() => {})
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  if (loading || !data) {
    return (
      <div className="space-y-4">
        <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
          {Array.from({ length: 4 }).map((_, index) => (
            <div key={index} className="h-28 animate-pulse rounded-2xl bg-white" />
          ))}
        </div>
        <div className="h-72 animate-pulse rounded-2xl bg-white" />
      </div>
    )
  }

  const { metrics, revenueSeries, statusBreakdown, popularProducts, recentRentals } = data
  const totalStatus = statusBreakdown.reduce((sum, row) => sum + row.count, 0)

  const cards = [
    {
      label: 'Rental revenue',
      value: inr(metrics.revenue),
      hint: `${inr(metrics.depositsHeld)} deposits held`,
      icon: IndianRupee,
      tone: 'bg-mint-50 text-mint-700',
    },
    {
      label: 'Active rentals',
      value: metrics.activeRentals,
      hint: `${metrics.unitsOut} units in students' hands`,
      icon: PackageCheck,
      tone: 'bg-brand-50 text-brand-700',
    },
    {
      label: 'Pending requests',
      value: metrics.pendingRequests,
      hint: 'Need approval today',
      icon: CalendarClock,
      tone: 'bg-amber-50 text-amber-700',
    },
    {
      label: 'Overdue returns',
      value: metrics.overdue,
      hint: 'Follow up with students',
      icon: AlertTriangle,
      tone: 'bg-rose-50 text-rose-700',
    },
  ]

  return (
    <div className="space-y-5">
      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        {cards.map((card) => (
          <div key={card.label} className="rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
            <div className="flex items-start justify-between">
              <span className={`grid h-9 w-9 place-items-center rounded-xl ${card.tone}`}>
                <card.icon size={17} />
              </span>
              <ArrowUpRight size={14} className="text-navy-300" />
            </div>
            <p className="mt-3 font-display text-xl font-extrabold text-navy-950">{card.value}</p>
            <p className="text-[12px] font-semibold text-navy-700">{card.label}</p>
            <p className="mt-0.5 text-[11px] text-navy-400">{card.hint}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-5 xl:grid-cols-[1.55fr_1fr]">
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
          <div className="flex flex-wrap items-start justify-between gap-2">
            <div>
              <h2 className="text-[15px] font-bold">Revenue collected</h2>
              <p className="mt-0.5 text-[11.5px] text-navy-500">
                Manual payments confirmed at pickup · last 8 weeks
              </p>
            </div>
            <span className="rounded-full bg-mint-50 px-2.5 py-1 text-[11px] font-bold text-mint-700">
              {inr(revenueSeries.reduce((sum, row) => sum + row.revenue, 0))} total
            </span>
          </div>
          <div className="mt-4">
            <BarChart data={revenueSeries} />
          </div>
          <div className="mt-4 border-t border-navy-100 pt-3">
            <p className="text-[11px] font-bold uppercase tracking-wide text-navy-400">
              Bookings per week
            </p>
            <Sparkline data={revenueSeries} />
          </div>
        </div>

        <div className="space-y-5">
          <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="text-[15px] font-bold">Stock utilisation</h2>
            <div className="mt-3 flex items-center gap-4">
              <div className="relative grid h-20 w-20 shrink-0 place-items-center">
                <svg viewBox="0 0 36 36" className="h-20 w-20 -rotate-90">
                  <circle cx="18" cy="18" r="15.5" fill="none" stroke="#e6ebf3" strokeWidth="4" />
                  <circle
                    cx="18"
                    cy="18"
                    r="15.5"
                    fill="none"
                    stroke="#2563eb"
                    strokeWidth="4"
                    strokeLinecap="round"
                    strokeDasharray={`${(metrics.utilization / 100) * 97.4} 97.4`}
                  />
                </svg>
                <span className="absolute font-display text-sm font-extrabold text-navy-950">
                  {metrics.utilization}%
                </span>
              </div>
              <div className="text-[12px] text-navy-600">
                <p>
                  <span className="font-bold text-navy-900">{metrics.unitsOut}</span> units out on
                  rental
                </p>
                <p className="mt-0.5">
                  <span className="font-bold text-navy-900">{metrics.products}</span> active products
                  in catalog
                </p>
                <p className="mt-0.5">
                  <span className="font-bold text-navy-900">{metrics.students}</span> registered
                  students
                </p>
              </div>
            </div>
          </div>

          <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="text-[15px] font-bold">Requests by status</h2>
            <div className="mt-3 space-y-3">
              {statusBreakdown.map((row) => (
                <ProgressRow
                  key={row.status}
                  label={row.status}
                  value={row.count}
                  total={totalStatus}
                  tone={
                    row.status === 'Rented'
                      ? 'mint'
                      : row.status === 'Pending Approval'
                        ? 'amber'
                        : row.status === 'Rejected' || row.status === 'Cancelled'
                          ? 'rose'
                          : 'brand'
                  }
                />
              ))}
            </div>
          </div>
        </div>
      </div>

      <div className="grid gap-5 xl:grid-cols-2">
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold">Popular products</h2>
            <Link to="/admin/products" className="text-[11.5px] font-bold text-brand-700">
              Manage
            </Link>
          </div>
          <ul className="mt-3 space-y-3">
            {popularProducts.map((product, index) => (
              <li key={product.id} className="flex items-center gap-3">
                <span className="w-4 text-[11px] font-bold text-navy-300">{index + 1}</span>
                <img
                  src={product.image}
                  alt={product.name}
                  className="h-10 w-12 rounded-lg object-cover"
                />
                <div className="min-w-0 flex-1">
                  <p className="truncate text-[12.5px] font-semibold text-navy-900">{product.name}</p>
                  <p className="text-[11px] text-navy-500">{product.units} unit(s) rented</p>
                </div>
                <span className="text-[12px] font-bold text-navy-900">{inr(product.revenue)}</span>
              </li>
            ))}
          </ul>
        </div>

        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
          <div className="flex items-center justify-between">
            <h2 className="text-[15px] font-bold">Latest requests</h2>
            <Link to="/admin/rentals" className="text-[11.5px] font-bold text-brand-700">
              All rentals
            </Link>
          </div>
          <div className="mt-3 overflow-x-auto">
            <table className="w-full min-w-[420px] text-left text-[12px]">
              <thead className="text-[10px] uppercase tracking-wide text-navy-400">
                <tr>
                  <th className="pb-2 font-bold">Rental</th>
                  <th className="pb-2 font-bold">Student</th>
                  <th className="pb-2 font-bold">Dates</th>
                  <th className="pb-2 text-right font-bold">Amount</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-navy-100">
                {recentRentals.map((rental) => (
                  <tr key={rental.id}>
                    <td className="py-2.5">
                      <p className="font-mono text-[11.5px] font-bold text-navy-900">{rental.code}</p>
                      <StatusBadge status={rental.status} className="mt-1" />
                    </td>
                    <td className="py-2.5">
                      <p className="font-semibold text-navy-800">{rental.student.name}</p>
                      <p className="truncate text-[10.5px] text-navy-400">{rental.student.email}</p>
                    </td>
                    <td className="py-2.5 text-[11px] text-navy-600">
                      {formatDate(rental.startDate)}
                      <br />
                      <span className="text-navy-400">to {formatDate(rental.endDate)}</span>
                    </td>
                    <td className="py-2.5 text-right font-bold text-navy-900">
                      {inr(rental.totalAmount)}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>

      {messages.length > 0 && (
        <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
          <h2 className="flex items-center gap-2 text-[15px] font-bold">
            <Mail size={15} className="text-brand-600" /> Support inbox
          </h2>
          <ul className="mt-3 divide-y divide-navy-100">
            {messages.map((message) => (
              <li key={message.id} className="py-3">
                <div className="flex flex-wrap items-center gap-2">
                  <p className="text-[12.5px] font-bold text-navy-900">{message.subject}</p>
                  <span className="text-[11px] text-navy-400">
                    {message.name} · {message.email}
                  </span>
                </div>
                <p className="mt-1 line-clamp-2 text-[12px] leading-relaxed text-navy-600">
                  {message.message}
                </p>
              </li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Active products', value: metrics.products, icon: Boxes },
          { label: 'Registered students', value: metrics.students, icon: Users },
          { label: 'Units with students', value: metrics.unitsOut, icon: PackageCheck },
        ].map((item) => (
          <div
            key={item.label}
            className="flex items-center gap-3 rounded-2xl border border-navy-100 bg-white p-4 shadow-card"
          >
            <span className="grid h-10 w-10 place-items-center rounded-xl bg-navy-50 text-navy-700">
              <item.icon size={17} />
            </span>
            <div>
              <p className="font-display text-lg font-extrabold text-navy-950">{item.value}</p>
              <p className="text-[11.5px] font-semibold text-navy-500">{item.label}</p>
            </div>
          </div>
        ))}
      </div>
    </div>
  )
}
