import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { CheckCircle2, GraduationCap, ShieldCheck } from 'lucide-react'
import { useAuth } from '../context/AuthContext.jsx'
import { useToast } from '../context/ToastContext.jsx'

const initialForm = {
  fullName: '',
  email: '',
  mobile: '',
  college: '',
  course: '',
  studentId: '',
  password: '',
  confirmPassword: '',
}

export default function Register() {
  const { register } = useAuth()
  const toast = useToast()
  const navigate = useNavigate()

  const [form, setForm] = useState(initialForm)
  const [errors, setErrors] = useState({})
  const [error, setError] = useState('')
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  const validate = () => {
    const next = {}
    if (form.fullName.trim().length < 3) next.fullName = 'Enter your full name'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim())) next.email = 'Enter a valid email'
    if (!/^[6-9]\d{9}$/.test(form.mobile.trim())) next.mobile = 'Enter a 10-digit mobile number'
    if (form.college.trim().length < 3) next.college = 'Enter your college name'
    if (form.course.trim().length < 2) next.course = 'Enter your course or branch'
    if (form.studentId.trim().length < 2) next.studentId = 'Enter your student ID'
    if (form.password.length < 8) next.password = 'Use at least 8 characters'
    else if (!/[A-Za-z]/.test(form.password) || !/\d/.test(form.password))
      next.password = 'Include at least one letter and one number'
    if (form.password !== form.confirmPassword) next.confirmPassword = 'Passwords do not match'
    setErrors(next)
    return Object.keys(next).length === 0
  }

  const submit = async (event) => {
    event.preventDefault()
    setError('')
    if (!validate()) return
    setSubmitting(true)
    try {
      const { confirmPassword, ...payload } = form
      const user = await register(payload)
      toast.success(`Account created. Welcome to ProjectBox, ${user.fullName.split(' ')[0]}!`)
      navigate('/dashboard')
    } catch (err) {
      setError(err.message)
      if (err.fields) {
        const fieldErrors = {}
        for (const issue of err.fields) fieldErrors[issue.path] = issue.message
        setErrors((current) => ({ ...current, ...fieldErrors }))
      }
    } finally {
      setSubmitting(false)
    }
  }

  const field = (name, label, options = {}) => (
    <div className={options.full ? 'sm:col-span-2' : ''}>
      <label htmlFor={name} className="label">
        {label}
      </label>
      <input
        id={name}
        type={options.type || 'text'}
        value={form[name]}
        onChange={update(name)}
        placeholder={options.placeholder}
        autoComplete={options.autoComplete}
        className={`input ${errors[name] ? 'border-rose-400 focus:border-rose-500 focus:ring-rose-500/10' : ''}`}
      />
      {errors[name] && <p className="mt-1 text-[11.5px] font-semibold text-rose-600">{errors[name]}</p>}
    </div>
  )

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-4xl">
        <div className="text-center">
          <span className="section-label">
            <GraduationCap size={12} /> Student registration
          </span>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">Create your ProjectBox account</h1>
          <p className="mx-auto mt-2 max-w-xl text-sm text-navy-500">
            Free to create. Your college details help us verify student eligibility and keep
            deposits student-friendly.
          </p>
        </div>

        <form onSubmit={submit} className="mt-8 grid gap-6 lg:grid-cols-[1.25fr_0.75fr]" noValidate>
          <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card sm:p-6">
            <h2 className="text-[15px] font-bold">Your details</h2>
            <div className="mt-4 grid gap-4 sm:grid-cols-2">
              {field('fullName', 'Full name', { placeholder: 'Aditi Sharma', autoComplete: 'name', full: true })}
              {field('email', 'Email address', { type: 'email', placeholder: 'you@college.edu.in', autoComplete: 'email' })}
              {field('mobile', 'Mobile number', { placeholder: '9876543210', autoComplete: 'tel' })}
              {field('college', 'College name', { placeholder: 'Vishwakarma Institute of Technology', full: true })}
              {field('course', 'Course / branch', { placeholder: 'B.Tech Electronics & Telecommunication' })}
              {field('studentId', 'Student ID', { placeholder: 'VIT-2022-0417' })}
              {field('password', 'Password', { type: 'password', placeholder: 'At least 8 characters', autoComplete: 'new-password' })}
              {field('confirmPassword', 'Confirm password', { type: 'password', placeholder: 'Repeat your password', autoComplete: 'new-password' })}
            </div>

            {error && (
              <p className="mt-4 rounded-lg bg-rose-50 p-2.5 text-[12px] font-semibold text-rose-700">
                {error}
              </p>
            )}

            <button type="submit" disabled={submitting} className="btn-primary mt-5 w-full">
              {submitting ? 'Creating your account…' : 'Create student account'}
            </button>
            <p className="mt-3 text-center text-[12px] text-navy-500">
              Already registered?{' '}
              <Link to="/login" className="font-bold text-brand-700 hover:text-brand-800">
                Sign in
              </Link>
            </p>
          </div>

          <aside className="space-y-3">
            <div className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
              <h2 className="flex items-center gap-2 text-[13.5px] font-bold">
                <ShieldCheck size={15} className="text-mint-600" /> Why we ask for college details
              </h2>
              <ul className="mt-3 space-y-2">
                {[
                  'Verifies you are a current engineering, diploma or science student',
                  'Keeps security deposits lower for verified students',
                  'Links your rentals to the right department for pickup',
                  'Never shared with third parties',
                ].map((item) => (
                  <li key={item} className="flex items-start gap-2 text-[12px] leading-relaxed text-navy-600">
                    <CheckCircle2 size={13} className="mt-0.5 shrink-0 text-mint-600" /> {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="rounded-2xl border border-amber-200 bg-amber-50 p-4">
              <p className="text-[12px] font-bold text-amber-900">Bring your ID card at pickup</p>
              <p className="mt-1 text-[11.5px] leading-relaxed text-amber-800">
                Rental kits are handed over only against a valid college ID matching the registered
                student name.
              </p>
            </div>
          </aside>
        </form>
      </div>
    </div>
  )
}
