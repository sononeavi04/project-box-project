import { useState } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { Boxes, Eye, EyeOff, Lock, Mail } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

export default function Login() {
  const { login } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()
  const [params] = useSearchParams()
  const next = params.get('next')

  const [form, setForm] = useState({ email: '', password: '' })
  const [showPassword, setShowPassword] = useState(false)
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    setSubmitting(true)
    try {
      const user = await login(form.email.trim(), form.password)
      toast.success(`Welcome back, ${user.fullName.split(' ')[0]}!`)
      if (user.role === 'admin') navigate('/admin')
      else navigate(next && next.startsWith('/') ? next : '/dashboard')
    } catch (err) {
      setError(err.message)
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-x py-12 lg:py-16">
      <div className="mx-auto grid max-w-4xl overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-card lg:grid-cols-[1fr_0.9fr]">
        <div className="p-7 sm:p-9">
          <Link to="/" className="inline-flex items-center gap-2">
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-navy-800 text-white">
              <Boxes size={18} />
            </span>
            <span className="font-display text-[16px] font-extrabold text-navy-950">
              Project<span className="text-brand-600">Box</span>
            </span>
          </Link>

          <h1 className="mt-6 text-2xl font-extrabold">Welcome back</h1>
          <p className="mt-1.5 text-sm text-navy-500">
            Sign in to track rentals, rebook components and manage your deposits.
          </p>

          <form onSubmit={submit} className="mt-6 space-y-4" noValidate>
            <div>
              <label htmlFor="email" className="label">
                Email address
              </label>
              <div className="relative">
                <Mail
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400"
                />
                <input
                  id="email"
                  type="email"
                  required
                  autoComplete="email"
                  value={form.email}
                  onChange={update('email')}
                  placeholder="you@college.edu.in"
                  className="input pl-9"
                />
              </div>
            </div>

            <div>
              <label htmlFor="password" className="label">
                Password
              </label>
              <div className="relative">
                <Lock
                  size={15}
                  className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400"
                />
                <input
                  id="password"
                  type={showPassword ? 'text' : 'password'}
                  required
                  autoComplete="current-password"
                  value={form.password}
                  onChange={update('password')}
                  placeholder="Your password"
                  className="input px-9"
                />
                <button
                  type="button"
                  onClick={() => setShowPassword((value) => !value)}
                  className="absolute right-2.5 top-1/2 -translate-y-1/2 rounded-md p-1 text-navy-400 hover:text-navy-700"
                  aria-label={showPassword ? 'Hide password' : 'Show password'}
                >
                  {showPassword ? <EyeOff size={15} /> : <Eye size={15} />}
                </button>
              </div>
            </div>

            {error && (
              <p className="rounded-lg bg-rose-50 p-2.5 text-[12px] font-semibold text-rose-700">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary w-full">
              {submitting ? 'Signing in…' : 'Sign in'}
            </button>
          </form>

          <p className="mt-4 text-center text-[12.5px] text-navy-500">
            New to ProjectBox?{' '}
            <Link to="/register" className="font-bold text-brand-700 hover:text-brand-800">
              Create a student account
            </Link>
          </p>
        </div>

        <div className="relative hidden flex-col justify-between overflow-hidden bg-navy-950 p-8 lg:flex">
          <div
            className="pointer-events-none absolute -right-16 -top-16 h-64 w-64 rounded-full bg-brand-500/25 blur-3xl"
            aria-hidden
          />
          <div className="relative">
            <p className="text-[11px] font-bold uppercase tracking-[0.16em] text-brand-300">
              Demo access
            </p>
            <h2 className="mt-2 text-lg font-extrabold text-white">
              Explore both dashboards instantly
            </h2>
            <p className="mt-2 text-[12px] leading-relaxed text-navy-300">
              Use these seeded accounts to test the student and admin flows.
            </p>

            <div className="mt-5 space-y-2.5">
              <button
                type="button"
                onClick={() => setForm({ email: 'aditi@student.in', password: 'Student@123' })}
                className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-left transition hover:border-brand-400/60 hover:bg-white/10"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-mint-300">
                  Student
                </p>
                <p className="mt-1 font-mono text-[11.5px] text-white">aditi@student.in</p>
                <p className="font-mono text-[11.5px] text-navy-300">Student@123</p>
              </button>
              <button
                type="button"
                onClick={() => setForm({ email: 'admin@projectbox.in', password: 'Admin@123' })}
                className="w-full rounded-xl border border-white/15 bg-white/5 p-3 text-left transition hover:border-brand-400/60 hover:bg-white/10"
              >
                <p className="text-[11px] font-bold uppercase tracking-wide text-brand-300">
                  Admin
                </p>
                <p className="mt-1 font-mono text-[11.5px] text-white">admin@projectbox.in</p>
                <p className="font-mono text-[11.5px] text-navy-300">Admin@123</p>
              </button>
            </div>
          </div>

          <p className="relative text-[11px] leading-relaxed text-navy-400">
            Tap a card to autofill the form. Admin accounts are separate from student accounts and
            cannot be created from the public site.
          </p>
        </div>
      </div>
    </div>
  )
}
