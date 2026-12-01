import { useEffect, useMemo, useState } from 'react'
import { Search, Filter } from 'lucide-react'
import { api } from '../../lib/api'
import { useToast } from '../../context/ToastContext.jsx'
import StatusBadge from '../../components/StatusBadge.jsx'
import { formatDate, inr } from '../../lib/format'

const STATUS_FILTERS = [
  'all',
  'Pending Approval',
  'Approved',
  'Ready for Pickup',
  'Rented',
  'Return Requested',
  'Returned',
  'Rejected',
  'Cancelled',
]

const NEXT_ACTIONS = {
  'Pending Approval': [
    { status: 'Approved', label: 'Approve', tone: 'btn-primary' },
    { status: 'Rejected', label: 'Reject', tone: 'btn-outline text-rose-600' },
  ],
  Approved: [
    { status: 'Ready for Pickup', label: 'Mark ready', tone: 'btn-primary' },
    { status: 'Cancelled', label: 'Cancel', tone: 'btn-outline text-rose-600' },
  ],
  'Ready for Pickup': [{ status: 'Rented', label: 'Handed over', tone: 'btn-primary' }],
  Rented: [{ status: 'Returned', label: 'Mark returned', tone: 'btn-primary' }],
  'Return Requested': [{ status: 'Returned', label: 'Verify return', tone: 'btn-primary' }],
}

export default function AdminRentals() {
  const toast = useToast()
  const [rentals, setRentals] = useState([])
  const [loading, setLoading] = useState(true)
  const [status, setStatus] = useState('all')
  const [search, setSearch] = useState('')
  const [overdueOnly, setOverdueOnly] = useState(false)
  const [busyId, setBusyId] = useState(null)
  const [expanded, setExpanded] = useState(null)

  const load = () => {
    setLoading(true)
    api
      .get('/admin/rentals')
      .then((data) => setRentals(data.rentals))
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    return rentals.filter((rental) => {
      if (status !== 'all' && rental.status !== status) return false
      if (overdueOnly && !rental.overdue) return false
      if (!needle) return true
      return (
        rental.code.toLowerCase().includes(needle) ||
        rental.student?.name?.toLowerCase().includes(needle) ||
        rental.student?.email?.toLowerCase().includes(needle)
      )
    })
  }, [rentals, status, search, overdueOnly])

  const updateStatus = async (rental, nextStatus) => {
    const note =
      nextStatus === 'Rejected'
        ? window.prompt('Reason for rejection (shared with the student):', 'Requested item is under maintenance') || ''
        : ''
    setBusyId(rental.id)
    try {
      const data = await api.patch(`/admin/rentals/${rental.id}/status`, {
        status: nextStatus,
        adminNote: note,
      })
      toast.success(data.message)
      load()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusyId(null)
    }
  }

  const markPayment = async (rental) => {
    setBusyId(rental.id)
    try {
      const data = await api.patch(`/admin/rentals/${rental.id}/payment`, {
        status: 'Paid',
        reference: `MAN-${rental.code}`,
      })
      toast.success(data.message)
      load()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setBusyId(null)
    }
  }

  return (
    <div className="space-y-4">
      <div className="rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
        <div className="flex flex-wrap items-center gap-2">
          <div className="relative min-w-[200px] flex-1">
            <Search
              size={15}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400"
            />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              placeholder="Search rental code, student name or email"
              className="input py-2 pl-9 text-[13px]"
            />
          </div>
          <label className="flex items-center gap-1.5 rounded-lg border border-navy-200 px-3 py-2 text-[12px] font-semibold text-navy-700">
            <Filter size={13} className="text-brand-600" />
            <select
              value={status}
              onChange={(event) => setStatus(event.target.value)}
              className="bg-transparent text-[12px] font-semibold focus:outline-none"
            >
              {STATUS_FILTERS.map((item) => (
                <option key={item} value={item}>
                  {item === 'all' ? 'All statuses' : item}
                </option>
              ))}
            </select>
          </label>
          <label className="flex cursor-pointer items-center gap-2 rounded-lg border border-navy-200 px-3 py-2 text-[12px] font-semibold text-navy-700">
            <input
              type="checkbox"
              checked={overdueOnly}
              onChange={(event) => setOverdueOnly(event.target.checked)}
              className="h-3.5 w-3.5 rounded border-navy-300 text-brand-600"
            />
            Overdue only
          </label>
        </div>
        <p className="mt-2 text-[11.5px] text-navy-500">
          {filtered.length} of {rentals.length} requests
        </p>
      </div>

      {loading ? (
        <div className="h-64 animate-pulse rounded-2xl bg-white" />
      ) : filtered.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-navy-200 bg-white p-10 text-center text-sm text-navy-500">
          No rental requests match these filters.
        </div>
      ) : (
        <div className="space-y-3">
          {filtered.map((rental) => {
            const actions = NEXT_ACTIONS[rental.status] || []
            const open = expanded === rental.id
            return (
              <div key={rental.id} className="rounded-2xl border border-navy-100 bg-white shadow-card">
                <div className="flex flex-wrap items-start justify-between gap-3 p-4">
                  <div className="min-w-0">
                    <div className="flex flex-wrap items-center gap-2">
                      <button
                        type="button"
                        onClick={() => setExpanded(open ? null : rental.id)}
                        className="font-mono text-[12.5px] font-bold text-navy-950 hover:text-brand-700"
                      >
                        {rental.code}
                      </button>
                      <StatusBadge status={rental.status} />
                      {rental.overdue && (
                        <span className="rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10px] font-bold uppercase text-rose-700">
                          Overdue
                        </span>
                      )}
                      <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[10px] font-bold text-navy-500">
                        {rental.paymentStatus}
                      </span>
                    </div>
                    <p className="mt-1 text-[12px] font-semibold text-navy-800">
                      {rental.student?.name} · {rental.student?.email}
                    </p>
                    <p className="text-[11px] text-navy-500">
                      {rental.student?.college} · {rental.student?.studentId}
                    </p>
                    <p className="mt-1 text-[11px] text-navy-500">
                      {formatDate(rental.startDate)} → {formatDate(rental.endDate)} · {rental.days}{' '}
                      day(s) · {rental.paymentMethod}
                    </p>
                  </div>

                  <div className="flex flex-col items-end gap-2">
                    <p className="font-display text-lg font-extrabold text-navy-950">
                      {inr(rental.totalAmount)}
                    </p>
                    <div className="flex flex-wrap justify-end gap-1.5">
                      {actions.map((action) => (
                        <button
                          key={action.status}
                          type="button"
                          disabled={busyId === rental.id}
                          onClick={() => updateStatus(rental, action.status)}
                          className={`btn btn-sm ${action.tone}`}
                        >
                          {action.label}
                        </button>
                      ))}
                      {rental.paymentStatus !== 'Paid' && rental.status !== 'Cancelled' && (
                        <button
                          type="button"
                          disabled={busyId === rental.id}
                          onClick={() => markPayment(rental)}
                          className="btn-outline btn-sm"
                        >
                          Record payment
                        </button>
                      )}
                    </div>
                  </div>
                </div>

                {open && (
                  <div className="animate-fade-in border-t border-navy-100 bg-[#f8fafd] p-4">
                    <div className="grid gap-4 sm:grid-cols-2">
                      <div>
                        <p className="text-[10.5px] font-bold uppercase tracking-wide text-navy-400">
                          Items
                        </p>
                        <ul className="mt-2 space-y-1.5">
                          {rental.items.map((item) => (
                            <li key={item.id} className="flex justify-between text-[12px]">
                              <span className="text-navy-700">
                                {item.quantity} × {item.name}
                              </span>
                              <span className="font-semibold text-navy-900">
                                {inr(item.lineAmount)}
                              </span>
                            </li>
                          ))}
                        </ul>
                      </div>
                      <div>
                        <p className="text-[10.5px] font-bold uppercase tracking-wide text-navy-400">
                          Amounts
                        </p>
                        <dl className="mt-2 space-y-1.5 text-[12px]">
                          <div className="flex justify-between">
                            <dt className="text-navy-600">Rental</dt>
                            <dd className="font-semibold">{inr(rental.rentalAmount)}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-navy-600">Deposit</dt>
                            <dd className="font-semibold">{inr(rental.depositAmount)}</dd>
                          </div>
                          <div className="flex justify-between">
                            <dt className="text-navy-600">Additional</dt>
                            <dd className="font-semibold">{inr(rental.additionalCharges)}</dd>
                          </div>
                        </dl>
                      </div>
                    </div>
                    {rental.notes && (
                      <p className="mt-3 rounded-lg bg-white p-2.5 text-[11.5px] text-navy-700">
                        <span className="font-bold">Student note:</span> {rental.notes}
                      </p>
                    )}
                    {rental.adminNote && (
                      <p className="mt-2 rounded-lg bg-white p-2.5 text-[11.5px] text-navy-700">
                        <span className="font-bold">Admin note:</span> {rental.adminNote}
                      </p>
                    )}
                  </div>
                )}
              </div>
            )
          })}
        </div>
      )}
    </div>
  )
}
