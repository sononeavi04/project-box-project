import { useState } from 'react'
import { Link } from 'react-router-dom'
import {
  AlertTriangle,
  CalendarDays,
  ChevronDown,
  Clock,
  MapPin,
  RotateCcw,
  XCircle,
} from 'lucide-react'
import StatusBadge from './StatusBadge.jsx'
import { STATUS_HELP, daysUntil, formatDate, inr } from '../lib/format'

export default function RentalCard({ rental, onCancel, onReturn, busy }) {
  const [open, setOpen] = useState(false)
  const remaining = daysUntil(rental.endDate)
  const canCancel = ['Pending Approval', 'Approved'].includes(rental.status)
  const canReturn = rental.status === 'Rented'

  return (
    <article className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
      <div className="flex flex-wrap items-start justify-between gap-3 border-b border-navy-100 p-4">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <p className="font-mono text-[13px] font-bold text-navy-950">{rental.code}</p>
            <StatusBadge status={rental.status} />
            {rental.overdue && (
              <span className="inline-flex items-center gap-1 rounded-full border border-rose-200 bg-rose-50 px-2 py-0.5 text-[10.5px] font-bold text-rose-700">
                <AlertTriangle size={11} /> Overdue
              </span>
            )}
          </div>
          <p className="mt-1.5 flex flex-wrap items-center gap-x-3 gap-y-1 text-[11.5px] text-navy-500">
            <span className="inline-flex items-center gap-1">
              <CalendarDays size={12} /> {formatDate(rental.startDate)} →{' '}
              {formatDate(rental.endDate)}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock size={12} /> {rental.days} day{rental.days === 1 ? '' : 's'}
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin size={12} /> Block C lab store
            </span>
          </p>
        </div>

        <div className="text-right">
          <p className="font-display text-lg font-extrabold text-navy-950">
            {inr(rental.totalAmount)}
          </p>
          <p className="text-[10.5px] font-semibold text-navy-400">
            incl. {inr(rental.depositAmount)} deposit · {rental.paymentStatus}
          </p>
        </div>
      </div>

      <div className="flex flex-wrap items-center gap-3 p-4">
        <div className="flex flex-1 items-center gap-2">
          <div className="flex -space-x-2">
            {rental.items.slice(0, 3).map((item) => (
              <img
                key={item.id}
                src={item.image}
                alt={item.name}
                className="h-11 w-11 rounded-lg border-2 border-white object-cover shadow-sm"
              />
            ))}
          </div>
          <div className="min-w-0">
            <p className="truncate text-[12.5px] font-semibold text-navy-900">
              {rental.items.map((item) => item.name).join(', ')}
            </p>
            <p className="text-[11px] text-navy-500">
              {rental.items.reduce((sum, item) => sum + item.quantity, 0)} unit(s) ·{' '}
              {rental.paymentMethod}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          {canReturn && (
            <button
              type="button"
              onClick={() => onReturn(rental)}
              disabled={busy}
              className="btn-primary btn-sm"
            >
              <RotateCcw size={13} /> Request return
            </button>
          )}
          {canCancel && (
            <button
              type="button"
              onClick={() => onCancel(rental)}
              disabled={busy}
              className="btn-outline btn-sm text-rose-600 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-700"
            >
              <XCircle size={13} /> Cancel
            </button>
          )}
          <button
            type="button"
            onClick={() => setOpen((value) => !value)}
            className="btn-ghost btn-sm"
            aria-expanded={open}
          >
            Details
            <ChevronDown size={14} className={`transition ${open ? 'rotate-180' : ''}`} />
          </button>
        </div>
      </div>

      {open && (
        <div className="animate-fade-in border-t border-navy-100 bg-[#f8fafd] p-4">
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-wide text-navy-400">
                Items
              </p>
              <ul className="mt-2 space-y-2">
                {rental.items.map((item) => (
                  <li key={item.id} className="flex items-center justify-between gap-3">
                    <Link
                      to={`/electronics/${item.slug}`}
                      className="text-[12px] font-semibold text-navy-800 hover:text-brand-700"
                    >
                      {item.quantity} × {item.name}
                    </Link>
                    <span className="text-[11.5px] font-bold text-navy-700">
                      {inr(item.lineAmount)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div>
              <p className="text-[10.5px] font-bold uppercase tracking-wide text-navy-400">
                Payment breakdown
              </p>
              <dl className="mt-2 space-y-1.5 text-[12px]">
                <div className="flex justify-between">
                  <dt className="text-navy-600">Rental amount</dt>
                  <dd className="font-semibold text-navy-900">{inr(rental.rentalAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-navy-600">Refundable deposit</dt>
                  <dd className="font-semibold text-navy-900">{inr(rental.depositAmount)}</dd>
                </div>
                <div className="flex justify-between">
                  <dt className="text-navy-600">Additional charges</dt>
                  <dd className="font-semibold text-navy-900">
                    {inr(rental.additionalCharges)}
                  </dd>
                </div>
                <div className="flex justify-between border-t border-navy-200 pt-1.5">
                  <dt className="font-bold text-navy-900">Total</dt>
                  <dd className="font-bold text-navy-950">{inr(rental.totalAmount)}</dd>
                </div>
              </dl>
            </div>
          </div>

          <div className="mt-3 space-y-1.5">
            <p className="text-[11.5px] text-navy-600">
              <span className="font-bold">Status:</span> {STATUS_HELP[rental.status]}
            </p>
            {rental.status === 'Rented' && remaining >= 0 && (
              <p className="text-[11.5px] text-navy-600">
                <span className="font-bold">Return due in</span> {remaining} day
                {remaining === 1 ? '' : 's'}.
              </p>
            )}
            {rental.notes && (
              <p className="text-[11.5px] text-navy-600">
                <span className="font-bold">Your note:</span> {rental.notes}
              </p>
            )}
            {rental.adminNote && (
              <p className="rounded-lg bg-white p-2 text-[11.5px] text-navy-700">
                <span className="font-bold">ProjectBox team:</span> {rental.adminNote}
              </p>
            )}
          </div>
        </div>
      )}
    </article>
  )
}
