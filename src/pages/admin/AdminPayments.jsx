import { useEffect, useMemo, useState } from 'react'
import { api } from '../../lib/api'
import { useToast } from '../../context/ToastContext.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { formatDateTime, inr } from '../../lib/format'

const FILTERS = ['All', 'Paid', 'Pending', 'Cancelled']

export default function AdminPayments() {
  const toast = useToast()
  const [payments, setPayments] = useState([])
  const [loading, setLoading] = useState(true)
  const [filter, setFilter] = useState('All')

  useEffect(() => {
    api
      .get('/admin/payments')
      .then((data) => setPayments(data.payments))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false))
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(
    () => (filter === 'All' ? payments : payments.filter((payment) => payment.status === filter)),
    [payments, filter],
  )

  const totals = useMemo(() => {
    const paid = payments
      .filter((payment) => payment.status === 'Paid')
      .reduce((sum, payment) => sum + payment.amount, 0)
    const pending = payments
      .filter((payment) => payment.status === 'Pending')
      .reduce((sum, payment) => sum + payment.amount, 0)
    return { paid, pending, count: payments.length }
  }, [payments])

  return (
    <div className="space-y-4">
      <div className="grid gap-4 sm:grid-cols-3">
        {[
          { label: 'Collected (all time)', value: inr(totals.paid), tone: 'text-mint-700' },
          { label: 'Pending at pickup', value: inr(totals.pending), tone: 'text-amber-700' },
          { label: 'Payment records', value: totals.count, tone: 'text-navy-900' },
        ].map((card) => (
          <div key={card.label} className="rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
            <p className="text-[11px] font-bold uppercase tracking-wide text-navy-400">
              {card.label}
            </p>
            <p className={`mt-1.5 font-display text-xl font-extrabold ${card.tone}`}>{card.value}</p>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-navy-100 bg-white p-3 shadow-card">
        <div className="flex gap-1.5">
          {FILTERS.map((item) => (
            <button
              key={item}
              type="button"
              onClick={() => setFilter(item)}
              className={`chip ${filter === item ? 'chip-active' : ''}`}
            >
              {item}
            </button>
          ))}
        </div>
        <p className="text-[11.5px] font-semibold text-navy-500">
          Manual payment confirmation only — no online gateway
        </p>
      </div>

      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[780px] text-left text-[12.5px]">
            <thead className="bg-navy-50/80 text-[10.5px] uppercase tracking-wide text-navy-500">
              <tr>
                <th className="px-4 py-3 font-bold">Rental</th>
                <th className="px-4 py-3 font-bold">Student</th>
                <th className="px-4 py-3 font-bold">Amount</th>
                <th className="px-4 py-3 font-bold">Method</th>
                <th className="px-4 py-3 font-bold">Status</th>
                <th className="px-4 py-3 font-bold">Reference</th>
                <th className="px-4 py-3 font-bold">Confirmed</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-navy-500">
                    Loading payments…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-navy-500">
                    No payments in this view.
                  </td>
                </tr>
              ) : (
                filtered.map((payment) => (
                  <tr key={payment.id} className="hover:bg-navy-50/50">
                    <td className="px-4 py-3 font-mono text-[11.5px] font-bold text-navy-900">
                      {payment.rentalCode}
                    </td>
                    <td className="px-4 py-3">
                      <p className="font-semibold text-navy-800">{payment.student.name}</p>
                      <p className="text-[10.5px] text-navy-400">{payment.student.email}</p>
                    </td>
                    <td className="px-4 py-3 font-bold text-navy-900">{inr(payment.amount)}</td>
                    <td className="px-4 py-3 text-navy-600">{payment.method}</td>
                    <td className="px-4 py-3">
                      <StatusBadge status={payment.status} />
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-navy-500">
                      {payment.reference || '—'}
                    </td>
                    <td className="px-4 py-3 text-navy-600">
                      {payment.paidAt ? formatDateTime(payment.paidAt) : '—'}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}
