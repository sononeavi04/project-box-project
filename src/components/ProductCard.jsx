import { Link, useNavigate } from 'react-router-dom'
import { ArrowRight, CheckCircle2, PackageX, ShieldCheck, Zap } from 'lucide-react'
import { inr } from '../lib/format'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function ProductCard({ product, compact = false }) {
  const { addItem } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const available = product.availableNow ?? product.totalStock
  const inStock = available > 0

  const rentNow = () => {
    if (!inStock) {
      toast.error('This product is fully booked right now. Try different dates.')
      return
    }
    addItem(product, 1)
    toast.success(`${product.name} added to your rental cart.`)
    navigate('/cart')
  }

  return (
    <article className="group relative flex flex-col overflow-hidden rounded-2xl border border-navy-100/80 bg-white shadow-card transition-all duration-300 hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift">
      <Link
        to={`/electronics/${product.slug}`}
        className="relative block overflow-hidden bg-navy-50"
      >
        <img
          src={product.image}
          alt={product.name}
          loading="lazy"
          className={`w-full object-cover transition duration-500 group-hover:scale-[1.06] ${
            compact ? 'aspect-[4/3]' : 'aspect-[4/3]'
          }`}
        />
        <div className="absolute left-3 top-3 flex flex-col gap-1.5">
          <span className="rounded-full bg-white/95 px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide text-navy-700 shadow-sm backdrop-blur">
            {product.category?.name?.split(' ')[0] ?? 'Electronics'}
          </span>
        </div>
        <span
          className={`absolute right-3 top-3 inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-[10px] font-bold uppercase tracking-wide shadow-sm ${
            inStock ? 'bg-mint-500 text-white' : 'bg-navy-900 text-white'
          }`}
        >
          {inStock ? <CheckCircle2 size={11} /> : <PackageX size={11} />}
          {inStock ? `${available} available` : 'Fully booked'}
        </span>
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <div className="flex items-start justify-between gap-2">
          <h3 className="text-[15px] font-bold leading-snug text-navy-950">
            <Link to={`/electronics/${product.slug}`} className="hover:text-brand-700">
              {product.name}
            </Link>
          </h3>
          {product.condition && (
            <span className="mt-0.5 shrink-0 rounded-md bg-navy-50 px-1.5 py-0.5 text-[10px] font-semibold text-navy-500">
              {product.condition}
            </span>
          )}
        </div>

        <p className="mt-1.5 line-clamp-2 text-[12.5px] leading-relaxed text-navy-500">
          {product.tagline}
        </p>

        <div className="mt-3 flex items-end gap-1.5">
          <span className="font-display text-xl font-extrabold text-navy-950">
            {inr(product.dailyPrice)}
          </span>
          <span className="pb-0.5 text-[12px] font-semibold text-navy-400">/ day</span>
          <span className="ml-auto rounded-md bg-mint-50 px-2 py-1 text-[11px] font-bold text-mint-700">
            {inr(product.weeklyPrice)}/week
          </span>
        </div>

        <p className="mt-1.5 flex items-center gap-1 text-[11px] font-medium text-navy-400">
          <ShieldCheck size={12} className="text-brand-500" />
          {inr(product.deposit)} refundable deposit
        </p>

        <div className="mt-3.5 flex items-center gap-2 border-t border-navy-100 pt-3.5">
          <button
            type="button"
            onClick={rentNow}
            disabled={!inStock}
            className="btn-primary btn-sm flex-1"
          >
            <Zap size={14} /> Rent now
          </button>
          <Link
            to={`/electronics/${product.slug}`}
            className="btn-outline btn-sm px-3"
            aria-label={`View details for ${product.name}`}
          >
            <ArrowRight size={15} />
          </Link>
        </div>
      </div>
    </article>
  )
}
