import { useState } from 'react'
import { Clock, Mail, MapPin, MessageCircle, Phone, Send } from 'lucide-react'
import { api } from '../lib/api'
import { useToast } from '../context/ToastContext.jsx'

const initial = { name: '', email: '', subject: '', message: '' }

export default function Contact() {
  const toast = useToast()
  const [form, setForm] = useState(initial)
  const [errors, setErrors] = useState({})
  const [status, setStatus] = useState(null)
  const [submitting, setSubmitting] = useState(false)

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value })

  const submit = async (event) => {
    event.preventDefault()
    const nextErrors = {}
    if (form.name.trim().length < 2) nextErrors.name = 'Enter your name'
    if (!/^[^@\s]+@[^@\s]+\.[^@\s]+$/.test(form.email.trim()))
      nextErrors.email = 'Enter a valid email'
    if (form.subject.trim().length < 3) nextErrors.subject = 'Add a subject'
    if (form.message.trim().length < 10) nextErrors.message = 'Tell us a little more (10+ characters)'
    setErrors(nextErrors)
    if (Object.keys(nextErrors).length > 0) return

    setSubmitting(true)
    setStatus(null)
    try {
      const data = await api.post('/contact', form)
      setStatus({ type: 'success', message: data.message })
      setForm(initial)
      toast.success('Message sent to the ProjectBox team.')
    } catch (error) {
      setStatus({ type: 'error', message: error.message })
      if (error.fields) {
        const fieldErrors = {}
        for (const issue of error.fields) fieldErrors[issue.path] = issue.message
        setErrors(fieldErrors)
      }
    } finally {
      setSubmitting(false)
    }
  }

  return (
    <div className="container-x py-12">
      <div className="max-w-2xl">
        <span className="section-label">Contact us</span>
        <h1 className="mt-3 text-3xl font-extrabold">Talk to the ProjectBox team</h1>
        <p className="mt-3 text-[14px] leading-relaxed text-navy-600">
          Questions about stock, deposit refunds, bulk rentals for a class project or a component
          that is not in the catalog? Send us a message — we reply within one working day.
        </p>
      </div>

      <div className="mt-8 grid gap-6 lg:grid-cols-[1.1fr_0.9fr] lg:items-start">
        <form onSubmit={submit} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card sm:p-6" noValidate>
          <h2 className="text-[15px] font-bold">Send a message</h2>
          <div className="mt-4 grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="name" className="label">
                Your name
              </label>
              <input
                id="name"
                value={form.name}
                onChange={update('name')}
                className={`input ${errors.name ? 'border-rose-400' : ''}`}
                placeholder="Full name"
              />
              {errors.name && <p className="mt-1 text-[11.5px] font-semibold text-rose-600">{errors.name}</p>}
            </div>
            <div>
              <label htmlFor="contact-email" className="label">
                Email address
              </label>
              <input
                id="contact-email"
                type="email"
                value={form.email}
                onChange={update('email')}
                className={`input ${errors.email ? 'border-rose-400' : ''}`}
                placeholder="you@college.edu.in"
              />
              {errors.email && (
                <p className="mt-1 text-[11.5px] font-semibold text-rose-600">{errors.email}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="subject" className="label">
                Subject
              </label>
              <input
                id="subject"
                value={form.subject}
                onChange={update('subject')}
                className={`input ${errors.subject ? 'border-rose-400' : ''}`}
                placeholder="Bulk rental for a class of 40 students"
              />
              {errors.subject && (
                <p className="mt-1 text-[11.5px] font-semibold text-rose-600">{errors.subject}</p>
              )}
            </div>
            <div className="sm:col-span-2">
              <label htmlFor="message" className="label">
                Message
              </label>
              <textarea
                id="message"
                rows={5}
                value={form.message}
                onChange={update('message')}
                className={`input resize-none ${errors.message ? 'border-rose-400' : ''}`}
                placeholder="Tell us what you are building and what you need."
              />
              {errors.message && (
                <p className="mt-1 text-[11.5px] font-semibold text-rose-600">{errors.message}</p>
              )}
            </div>
          </div>

          {status && (
            <p
              className={`mt-4 rounded-lg p-2.5 text-[12px] font-semibold ${
                status.type === 'success'
                  ? 'bg-mint-50 text-mint-800'
                  : 'bg-rose-50 text-rose-700'
              }`}
            >
              {status.message}
            </p>
          )}

          <button type="submit" disabled={submitting} className="btn-primary mt-4">
            {submitting ? 'Sending…' : 'Send message'} <Send size={15} />
          </button>
          <p className="mt-2 text-[11px] text-navy-400">
            Your message is stored by our support team. We never share your details.
          </p>
        </form>

        <aside className="space-y-3">
          {[
            {
              icon: MapPin,
              title: 'Visit the lab store',
              lines: [
                'ProjectBox Counter, Block C, Ground Floor',
                'Kothrud, Pune 411038',
              ],
            },
            {
              icon: Phone,
              title: 'Call or WhatsApp',
              lines: ['+91 90000 12345', 'Mon – Sat, 9:30 AM – 7:00 PM'],
            },
            {
              icon: Mail,
              title: 'Email',
              lines: ['support@projectbox.in', 'rentals@projectbox.in'],
            },
            {
              icon: Clock,
              title: 'Pickup hours',
              lines: ['Monday – Saturday: 9:30 AM – 7:00 PM', 'Sunday: closed'],
            },
          ].map((card) => (
            <div key={card.title} className="flex gap-3 rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
              <span className="grid h-10 w-10 shrink-0 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <card.icon size={17} />
              </span>
              <div>
                <p className="text-[13px] font-bold text-navy-950">{card.title}</p>
                {card.lines.map((line) => (
                  <p key={line} className="text-[12px] text-navy-500">
                    {line}
                  </p>
                ))}
              </div>
            </div>
          ))}

          <div className="rounded-2xl border border-mint-200 bg-mint-50 p-4">
            <p className="flex items-center gap-2 text-[12.5px] font-bold text-mint-800">
              <MessageCircle size={14} /> Fastest support
            </p>
            <p className="mt-1 text-[11.5px] leading-relaxed text-mint-900/80">
              For urgent pickup or return issues, message the WhatsApp helpline with your rental
              code (PB-YYYY-XXXX) and we will respond within the hour during store hours.
            </p>
          </div>
        </aside>
      </div>
    </div>
  )
}
