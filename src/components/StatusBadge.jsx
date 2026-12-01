import { STATUS_STYLES } from '../lib/format'

export default function StatusBadge({ status, className = '' }) {
  const style = STATUS_STYLES[status] || 'bg-navy-50 text-navy-600 border-navy-200'
  return (
    <span
      className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-1 text-[11px] font-bold uppercase tracking-wide ${style} ${className}`}
    >
      {status}
    </span>
  )
}
