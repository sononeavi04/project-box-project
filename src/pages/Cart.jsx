import { Link, useNavigate } from 'react-router-dom'
import {
  ArrowRight,
  CalendarDays,
  PackageOpen,
  ShieldCheck,
  ShoppingBag,
  Trash2,
} from 'lucide-react'
import { useCart } from '../context/CartContext.jsx'
import { useAuth } from '../context/AuthContext.jsx'
import { addDaysISO, formatDate, inr, priceForDays, todayISO } from '../lib/format'

export default function Cart() {
  const cart = useCart()
  const { user } = useAuth()
  const navigate = useNavigate()

  if (cart.items.length === 0) {
    return (
      <div className="container-x py-20">
        <div className="mx-auto max-w-md rounded-2xl border border-dashed border-navy-200 bg-white px-6 py-14 text-center">
          <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
            <ShoppingBag size={26} />
          </span>
          <h1 className="mt-4 text-xl font-extrabold">Your rental cart is empty</h1>
          <p className="mt-2 text-sm text-navy-500">
            Add boards, sensors or a complete project kit to see rental charges and deposits here.
          </p>
          <Link to="/electronics" className="btn-primary btn-sm mt-6">
            Browse electronics <ArrowRight size={14} />
          </Link>
        </div>
      </div>
    )
  }

  const handleStartChange = (value) => {
    cart.setDates(value, cart.endDate < value ? addDaysISO(value, 6) : cart.endDate)
  }

  const goToCheckout = () => {
    navigate(user ? '/checkout' : '/login?next=/checkout')
  }

  return (
    <div className="container-x py-10">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold sm:text-3xl">Your rental cart</h1>
          <p className="mt-1.5 text-sm text-navy-500">
            {cart.count} item{cart.count === 1 ? '' : 's'} selected · prices update with your rental
            dates
          </p>
        </div>
        <Link to="/electronics" className="btn-outline btn-sm">
          Add more products
        </Link>
      </div>

      <div className="mt-7 grid gap-6 lg:grid-cols-[1.4fr_0.85fr] lg:items-start">
        <div className="space-y-4">
          <div className="rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
            <div className="flex flex-wrap items-end gap-4">
              <div className="flex items-center gap-2 text-[13px] font-bold text-navy-800">
                <CalendarDays size={16} className="text-brand-600" /> Rental period
              </div>
              <div className="flex flex-1 flex-wrap items-end gap-3">
                <div className="min-w-[140px] flex-1">
                  <label htmlFor="cart-start" className="label">
                    Pickup date
                  </label>
                  <input
                    id="cart-start"
                    type="date"
                    className="input py-2"
                    value={cart.startDate}
                    min={todayISO()}
                    onChange={(event) => handleStartChange(event.target.value)}
                  />
                </div>
                <div className="min-w-[140px] flex-1">
                  <label htmlFor="cart-end" className="label">
                    Return date
                  </label>
                  <input
                    id="cart-end"
                    type="date"
                    className="input py-2"
                    value={cart.endDate}
                    min={cart.startDate || todayISO()}
                    onChange={(event) => cart.setDates(null, event.target.value)}
                  />
                </div>
                <div className="rounded-xl bg-navy-50 px-3.5 py-2.5">
                  <p className="text-[10.5px] font-bold uppercase tracking-wide text-navy-400">
                    Duration
                  </p>
                  <p className="text-[13px] font-bold text-navy-900">
                    {cart.days} day{cart.days === 1 ? '' : 's'}
                  </p>
                </div>
              </div>
            </div>
            {!cart.datesValid && (
              <p className="mt-3 rounded-lg bg-rose-50 p-2.5 text-[11.5px] font-semibold text-rose-700">
                Please choose a pickup date from today onwards and a return date after it.
              </p>
            )}
          </div>

          <div className="divide-y divide-navy-100 overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
            {cart.items.map((item) => {
              const lineRental =
                priceForDays(cart.days, item.dailyPrice, item.weeklyPrice) * item.quantity
              return (
                <div key={item.productId} className="flex flex-col gap-4 p-4 sm:flex-row">
                  <Link
                    to={`/electronics/${item.slug}`}
                    className="h-24 w-full shrink-0 overflow-hidden rounded-xl bg-navy-50 sm:w-28"
                  >
                    <img
                      src={item.image}
                      alt={item.name}
                      className="h-full w-full object-cover transition hover:scale-105"
                    />
                  </Link>

                  <div className="flex-1">
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <Link
                          to={`/electronics/${item.slug}`}
                          className="text-[14px] font-bold text-navy-950 hover:text-brand-700"
                        >
                          {item.name}
                        </Link>
                        <p className="mt-0.5 text-[11.5px] text-navy-500">
                          {inr(item.dailyPrice)}/day · {inr(item.weeklyPrice)}/week ·{' '}
                          {inr(item.deposit)} deposit
                        </p>
                      </div>
                      <button
                        type="button"
                        onClick={() => cart.removeItem(item.productId)}
                        className="rounded-lg p-1.5 text-navy-400 transition hover:bg-rose-50 hover:text-rose-600"
                        aria-label={`Remove ${item.name} from cart`}
                      >
                        <Trash2 size={15} />
                      </button>
                    </div>

                    <div className="mt-3 flex flex-wrap items-center justify-between gap-3">
                      <div className="flex items-center gap-2">
                        <button
                          type="button"
                          onClick={() => cart.setQuantity(item.productId, item.quantity - 1)}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-navy-200 text-navy-700 hover:border-brand-300 hover:text-brand-700"
                          aria-label="Decrease quantity"
                        >
                          −
                        </button>
                        <span className="w-8 text-center text-[13px] font-bold">{item.quantity}</span>
                        <button
                          type="button"
                          onClick={() => cart.setQuantity(item.productId, item.quantity + 1)}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-navy-200 text-navy-700 hover:border-brand-300 hover:text-brand-700"
                          aria-label="Increase quantity"
                        >
                          +
                        </button>
                        <span className="ml-1 text-[11px] text-navy-400">
                          {item.availableNow ?? item.totalStock} available
                        </span>
                      </div>
                      <div className="text-right">
                        <p className="text-[15px] font-extrabold text-navy-950">
                          {inr(lineRental)}
                        </p>
                        <p className="text-[10.5px] text-navy-400">
                          + {inr(item.deposit * item.quantity)} refundable deposit
                        </p>
                      </div>
                    </div>
                  </div>
                </div>
              )
            })}
          </div>

          <button
            type="button"
            onClick={cart.clear}
            className="text-[12px] font-semibold text-navy-400 underline-offset-2 hover:text-rose-600 hover:underline"
          >
            Clear the cart
          </button>
        </div>

        <aside className="lg:sticky lg:top-24">
          <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
            <h2 className="flex items-center gap-2 text-[15px] font-bold">
              <PackageOpen size={16} className="text-brand-600" /> Rental summary
            </h2>
            <dl className="mt-4 space-y-2.5 text-[13px]">
              <div className="flex justify-between">
                <dt className="text-navy-600">
                  Rental charges ({cart.days} day{cart.days === 1 ? '' : 's'})
                </dt>
                <dd className="font-bold text-navy-900">{inr(cart.rentalAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-600">Refundable deposits</dt>
                <dd className="font-bold text-navy-900">{inr(cart.depositAmount)}</dd>
              </div>
              <div className="flex justify-between">
                <dt className="text-navy-600">Additional charges</dt>
                <dd className="font-bold text-mint-700">₹0</dd>
              </div>
              <div className="flex justify-between border-t border-navy-200 pt-3 text-[14px]">
                <dt className="font-bold text-navy-900">Total payable</dt>
                <dd className="font-display text-lg font-extrabold text-navy-950">
                  {inr(cart.total)}
                </dd>
              </div>
            </dl>

            <p className="mt-3 flex items-start gap-2 rounded-lg bg-mint-50 p-2.5 text-[11.5px] leading-relaxed text-mint-800">
              <ShieldCheck size={13} className="mt-0.5 shrink-0" />
              {inr(cart.depositAmount)} of this is a refundable security deposit, returned when the
              kit is handed back in good condition.
            </p>

            <p className="mt-3 text-[11.5px] text-navy-500">
              Pickup: {formatDate(cart.startDate)} · Return: {formatDate(cart.endDate)}
            </p>

            <button
              type="button"
              onClick={goToCheckout}
              disabled={!cart.datesValid}
              className="btn-primary mt-4 w-full"
            >
              Proceed to checkout <ArrowRight size={15} />
            </button>
            <p className="mt-2 text-center text-[11px] text-navy-400">
              Payment by cash or UPI at pickup · no online payment needed
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
