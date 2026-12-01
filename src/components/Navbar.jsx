import { useEffect, useRef, useState } from 'react'
import { Link, NavLink, useLocation, useNavigate } from 'react-router-dom'
import {
  Boxes,
  ChevronDown,
  LayoutDashboard,
  LogOut,
  Menu,
  ShieldCheck,
  ShoppingCart,
  X,
} from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useCart } from '../context/CartContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const links = [
  { to: '/', label: 'Home', end: true },
  { to: '/electronics', label: 'Browse Electronics' },
  { to: '/electronics?category=project-kits', label: 'Project Kits' },
  { to: '/about', label: 'About' },
  { to: '/contact', label: 'Contact' },
]

export default function Navbar() {
  const { user, isAdmin, logout } = useAuth()
  const { count } = useCart()
  const toast = useToast()
  const navigate = useNavigate()
  const location = useLocation()
  const [mobileOpen, setMobileOpen] = useState(false)
  const [menuOpen, setMenuOpen] = useState(false)
  const menuRef = useRef(null)

  useEffect(() => {
    setMobileOpen(false)
    setMenuOpen(false)
  }, [location.pathname, location.search])

  useEffect(() => {
    const onClick = (event) => {
      if (menuRef.current && !menuRef.current.contains(event.target)) setMenuOpen(false)
    }
    document.addEventListener('mousedown', onClick)
    return () => document.removeEventListener('mousedown', onClick)
  }, [])

  const initials = (user?.fullName || '')
    .split(' ')
    .filter(Boolean)
    .slice(0, 2)
    .map((part) => part[0])
    .join('')
    .toUpperCase()

  const handleLogout = async () => {
    await logout()
    toast.info('Signed out. See you soon!')
    navigate('/')
  }

  return (
    <header className="sticky top-0 z-50 border-b border-navy-100/80 bg-white/85 backdrop-blur-lg">
      <div className="container-x flex h-16 items-center justify-between gap-3 lg:h-[72px]">
        <Link to="/" className="group flex items-center gap-2.5">
          <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-navy-800 text-white shadow-sm transition group-hover:shadow-lift">
            <Boxes size={19} />
          </span>
          <span className="leading-none">
            <span className="block font-display text-[17px] font-extrabold tracking-tight text-navy-950">
              Project<span className="text-brand-600">Box</span>
            </span>
            <span className="mt-1 hidden text-[10px] font-semibold uppercase tracking-[0.18em] text-navy-400 sm:block">
              Electronics Rental
            </span>
          </span>
        </Link>

        <nav className="hidden items-center gap-1 lg:flex">
          {links.map((link) => (
            <NavLink
              key={link.label}
              to={link.to}
              end={link.end}
              className={({ isActive }) =>
                [
                  'rounded-lg px-3 py-2 text-[13.5px] font-semibold transition-colors',
                  isActive && !link.to.includes('?')
                    ? 'text-brand-700'
                    : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900',
                ].join(' ')
              }
            >
              {link.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1.5 sm:gap-2">
          <Link
            to="/cart"
            className="relative grid h-10 w-10 place-items-center rounded-xl text-navy-600 transition hover:bg-navy-50 hover:text-navy-900"
            aria-label={`Rental cart, ${count} item${count === 1 ? '' : 's'}`}
          >
            <ShoppingCart size={19} />
            {count > 0 && (
              <span className="absolute -right-0.5 -top-0.5 grid h-5 min-w-5 place-items-center rounded-full bg-mint-500 px-1 text-[10px] font-bold text-white ring-2 ring-white">
                {count}
              </span>
            )}
          </Link>

          {!user && (
            <div className="hidden items-center gap-2 sm:flex">
              <Link to="/login" className="btn-outline btn-sm">
                Sign in
              </Link>
              <Link to="/register" className="btn-primary btn-sm">
                Get started
              </Link>
            </div>
          )}

          {user && (
            <div className="relative" ref={menuRef}>
              <button
                type="button"
                onClick={() => setMenuOpen((open) => !open)}
                className="flex items-center gap-2 rounded-xl border border-navy-200 bg-white py-1.5 pl-1.5 pr-2.5 text-sm font-semibold text-navy-800 transition hover:border-brand-300 hover:bg-brand-50/50"
                aria-expanded={menuOpen}
                aria-haspopup="menu"
              >
                <span className="grid h-7 w-7 place-items-center rounded-lg bg-navy-900 text-[11px] font-bold text-white">
                  {initials || 'PB'}
                </span>
                <span className="hidden max-w-[92px] truncate sm:block">
                  {user.fullName?.split(' ')[0]}
                </span>
                <ChevronDown size={14} className="text-navy-400" />
              </button>

              {menuOpen && (
                <div
                  className="absolute right-0 mt-2 w-60 animate-fade-in overflow-hidden rounded-xl border border-navy-100 bg-white p-1.5 shadow-lift"
                  role="menu"
                >
                  <div className="px-2.5 py-2">
                    <p className="truncate text-[13px] font-bold text-navy-900">{user.fullName}</p>
                    <p className="truncate text-[11px] text-navy-500">{user.email}</p>
                  </div>
                  <div className="my-1 h-px bg-navy-100" />
                  {isAdmin ? (
                    <Link
                      to="/admin"
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-navy-700 transition hover:bg-navy-50"
                      role="menuitem"
                    >
                      <ShieldCheck size={15} className="text-brand-600" /> Admin dashboard
                    </Link>
                  ) : (
                    <Link
                      to="/dashboard"
                      className="flex items-center gap-2 rounded-lg px-2.5 py-2 text-[13px] font-semibold text-navy-700 transition hover:bg-navy-50"
                      role="menuitem"
                    >
                      <LayoutDashboard size={15} className="text-brand-600" /> My dashboard
                    </Link>
                  )}
                  <button
                    type="button"
                    onClick={handleLogout}
                    className="flex w-full items-center gap-2 rounded-lg px-2.5 py-2 text-left text-[13px] font-semibold text-rose-600 transition hover:bg-rose-50"
                    role="menuitem"
                  >
                    <LogOut size={15} /> Sign out
                  </button>
                </div>
              )}
            </div>
          )}

          <button
            type="button"
            onClick={() => setMobileOpen((open) => !open)}
            className="grid h-10 w-10 place-items-center rounded-xl text-navy-700 transition hover:bg-navy-50 lg:hidden"
            aria-label="Toggle navigation menu"
            aria-expanded={mobileOpen}
          >
            {mobileOpen ? <X size={20} /> : <Menu size={20} />}
          </button>
        </div>
      </div>

      {mobileOpen && (
        <div className="animate-fade-in border-t border-navy-100 bg-white lg:hidden">
          <div className="container-x flex flex-col gap-1 py-3">
            {links.map((link) => (
              <NavLink
                key={link.label}
                to={link.to}
                end={link.end}
                className={({ isActive }) =>
                  [
                    'rounded-lg px-3 py-2.5 text-sm font-semibold',
                    isActive && !link.to.includes('?')
                      ? 'bg-brand-50 text-brand-700'
                      : 'text-navy-700 hover:bg-navy-50',
                  ].join(' ')
                }
              >
                {link.label}
              </NavLink>
            ))}
            {!user && (
              <div className="mt-2 grid grid-cols-2 gap-2">
                <Link to="/login" className="btn-outline btn-sm">
                  Sign in
                </Link>
                <Link to="/register" className="btn-primary btn-sm">
                  Register
                </Link>
              </div>
            )}
            {user && (
              <Link to={isAdmin ? '/admin' : '/dashboard'} className="btn-navy btn-sm mt-2">
                {isAdmin ? 'Admin dashboard' : 'My dashboard'}
              </Link>
            )}
          </div>
        </div>
      )}
    </header>
  )
}
