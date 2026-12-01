import { NavLink, Outlet, Link } from 'react-router-dom'
import {
  ArrowLeft,
  BarChart3,
  Boxes,
  CreditCard,
  FolderTree,
  PackageSearch,
  Users,
} from 'lucide-react'
import { useAuth } from '../../context/AuthContext.jsx'

const NAV = [
  { to: '/admin', label: 'Overview', icon: BarChart3, end: true },
  { to: '/admin/rentals', label: 'Rental requests', icon: PackageSearch },
  { to: '/admin/products', label: 'Products & stock', icon: Boxes },
  { to: '/admin/categories', label: 'Categories', icon: FolderTree },
  { to: '/admin/students', label: 'Students', icon: Users },
  { to: '/admin/payments', label: 'Payments', icon: CreditCard },
]

export default function AdminLayout() {
  const { user } = useAuth()

  return (
    <div className="container-x py-8">
      <div className="flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-brand-700">
            ProjectBox operations
          </p>
          <h1 className="mt-1.5 text-2xl font-extrabold sm:text-3xl">Admin dashboard</h1>
          <p className="mt-1 text-sm text-navy-500">
            Signed in as {user?.fullName} · platform administrator
          </p>
        </div>
        <Link to="/" className="btn-outline btn-sm">
          <ArrowLeft size={14} /> Back to website
        </Link>
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[224px_1fr] lg:items-start">
        <nav className="flex gap-1 overflow-x-auto rounded-2xl border border-navy-100 bg-white p-1.5 shadow-card no-scrollbar lg:sticky lg:top-24 lg:flex-col lg:overflow-visible">
          {NAV.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.end}
              className={({ isActive }) =>
                [
                  'flex shrink-0 items-center gap-2 rounded-xl px-3 py-2.5 text-[12.5px] font-bold transition',
                  isActive
                    ? 'bg-navy-950 text-white shadow-sm'
                    : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900',
                ].join(' ')
              }
            >
              <item.icon size={15} /> {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="min-w-0">
          <Outlet />
        </div>
      </div>
    </div>
  )
}
