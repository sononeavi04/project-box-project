import { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  ArrowRight,
  BadgeIndianRupee,
  CalendarCheck,
  ClipboardList,
  Cpu,
  PackageCheck,
  ShieldCheck,
  Sparkles,
  Star,
  Wrench,
  Zap,
} from 'lucide-react'
import { api } from '../lib/api'
import { inr } from '../lib/format'
import ProductCard from '../components/ProductCard.jsx'

const steps = [
  {
    icon: Cpu,
    title: 'Select your components',
    text: 'Browse 9 categories of tested boards, sensors and kits. Check live availability before you plan your build.',
  },
  {
    icon: CalendarCheck,
    title: 'Choose your duration',
    text: 'Pick a pickup and return date. Daily rates for quick labs, weekly rates when your project needs more time.',
  },
  {
    icon: ClipboardList,
    title: 'Submit your request',
    text: 'Send the rental request from your student dashboard. Our team confirms stock and approves it, usually within a few hours.',
  },
  {
    icon: PackageCheck,
    title: 'Collect and return',
    text: 'Pick up from the lab store, build your project, then return it. Your security deposit comes back after verification.',
  },
]

const benefits = [
  {
    icon: BadgeIndianRupee,
    title: 'Up to 80% cheaper',
    text: 'A ₹2,800 Arduino kit rents for ₹199. Spend on your idea, not on hardware you will use once.',
  },
  {
    icon: ShieldCheck,
    title: 'Tested before every rental',
    text: 'Each board is powered, flashed and inspected between rentals. If it fails in the lab, we replace it.',
  },
  {
    icon: Zap,
    title: 'Same-day pickup',
    text: 'Approved requests are packed and ready at the Block C lab store within two working hours.',
  },
  {
    icon: Wrench,
    title: 'Support while you build',
    text: 'Wiring diagrams, pinout cards and a WhatsApp helpline for students who get stuck mid-project.',
  },
]

const testimonials = [
  {
    name: 'Ananya Deshmukh',
    college: 'Sinhgad College of Engineering, Pune',
    quote:
      'I rented a Raspberry Pi 4 and a camera module for my minor project. Picked it up the same evening for ₹149 a day instead of buying a ₹6,000 setup.',
    course: 'B.E. Computer Engineering · Final year',
  },
  {
    name: 'Md. Faizan',
    college: 'Government Polytechnic, Nagpur',
    quote:
      'The line follower kit came with the chassis, sensors and working code. Our team finished the exhibition demo in two days and returned it after the event.',
    course: 'Diploma in Electronics · 3rd year',
  },
  {
    name: 'Ritika Menon',
    college: 'PSG College of Technology, Coimbatore',
    quote:
      'The deposit was refunded the same day I returned the multimeter. Clear pricing, no surprise charges, and the staff actually know the hardware.',
    course: 'B.Sc. Physics · 2nd year',
  },
]

export default function Home() {
  const [featured, setFeatured] = useState([])
  const [categories, setCategories] = useState([])
  const [overview, setOverview] = useState(null)
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    let active = true
    Promise.all([
      api.get('/products/featured'),
      api.get('/categories'),
      api.get('/overview'),
    ])
      .then(([featuredData, categoryData, overviewData]) => {
        if (!active) return
        setFeatured(featuredData.items.slice(0, 3))
        setCategories(categoryData.categories)
        setOverview(overviewData)
      })
      .catch(() => {})
      .finally(() => active && setLoading(false))
    return () => {
      active = false
    }
  }, [])

  const stats = [
    { value: `${overview?.stats.products ?? 48}+`, label: 'Rentable products' },
    { value: `${overview?.stats.categories ?? 9}`, label: 'Electronics categories' },
    { value: `${overview?.stats.students ?? 4}`, label: 'Registered students' },
    { value: '₹10', label: 'Rentals starting per day' },
  ]

  return (
    <>
      {/* Hero */}
      <section className="relative overflow-hidden border-b border-navy-100 bg-white">
        <div
          className="pointer-events-none absolute -right-32 -top-40 h-[520px] w-[520px] rounded-full bg-brand-100/60 blur-3xl"
          aria-hidden
        />
        <div
          className="pointer-events-none absolute -bottom-40 left-1/4 h-[420px] w-[420px] rounded-full bg-mint-100/70 blur-3xl"
          aria-hidden
        />
        <div className="container-x relative grid items-center gap-12 py-14 lg:grid-cols-[1.05fr_1fr] lg:py-20">
          <div className="animate-fade-up">
            <span className="section-label">
              <Sparkles size={12} /> Built for student projects
            </span>
            <h1 className="mt-5 text-[34px] font-extrabold leading-[1.08] text-navy-950 sm:text-5xl lg:text-[52px]">
              Build Your College Project Without Buying{' '}
              <span className="relative whitespace-nowrap text-brand-600">
                Expensive Electronics
                <svg
                  className="absolute -bottom-2 left-0 h-2.5 w-full text-mint-400"
                  viewBox="0 0 240 10"
                  preserveAspectRatio="none"
                  aria-hidden
                >
                  <path
                    d="M2 7c48-5 96-6 144-4s64 4 92 1"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="3"
                    strokeLinecap="round"
                  />
                </svg>
              </span>
            </h1>
            <p className="mt-6 max-w-xl text-[15px] leading-relaxed text-navy-600 sm:text-base">
              Rent electronic components, sensors, development boards, and project kits at
              affordable student-friendly prices. Pick up from campus, return when your project is
              done.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/electronics" className="btn-primary">
                Explore Electronics <ArrowRight size={16} />
              </Link>
              <Link to="/electronics?category=project-kits" className="btn-outline">
                <PackageCheck size={16} /> Rent a Project Kit
              </Link>
            </div>

            <dl className="mt-10 grid max-w-lg grid-cols-2 gap-x-6 gap-y-4 border-t border-navy-100 pt-6 sm:grid-cols-4">
              {stats.map((stat) => (
                <div key={stat.label}>
                  <dt className="font-display text-2xl font-extrabold text-navy-950">
                    {stat.value}
                  </dt>
                  <dd className="mt-0.5 text-[11px] font-semibold uppercase tracking-wide text-navy-400">
                    {stat.label}
                  </dd>
                </div>
              ))}
            </dl>
          </div>

          <div className="relative animate-fade-in">
            <div className="relative overflow-hidden rounded-3xl border border-navy-100 bg-navy-50 shadow-lift">
              <img
                src="/images/hero.jpg"
                alt="Arduino boards, sensors, jumper wires and robotics components laid out on a workbench"
                className="aspect-[4/3] w-full object-cover"
              />
              <div className="absolute inset-x-0 bottom-0 h-28 bg-gradient-to-t from-navy-950/55 to-transparent" />
              <div className="absolute inset-x-4 bottom-4 flex items-center justify-between rounded-xl bg-white/95 px-4 py-3 backdrop-blur">
                <div>
                  <p className="text-[11px] font-bold uppercase tracking-wide text-navy-400">
                    This week&apos;s favourite
                  </p>
                  <p className="text-sm font-bold text-navy-950">IoT Home Automation Kit</p>
                </div>
                <div className="text-right">
                  <p className="font-display text-lg font-extrabold text-navy-950">₹299</p>
                  <p className="text-[10px] font-semibold text-navy-400">per day</p>
                </div>
              </div>
            </div>

            <div className="absolute -left-3 top-6 hidden animate-float rounded-xl border border-navy-100 bg-white px-3.5 py-2.5 shadow-lift sm:block">
              <p className="flex items-center gap-1.5 text-[11px] font-bold text-mint-700">
                <span className="h-1.5 w-1.5 rounded-full bg-mint-500" /> Available now
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-navy-500">48 products in stock</p>
            </div>

            <div className="absolute -right-2 bottom-24 hidden rounded-xl border border-navy-100 bg-white px-3.5 py-2.5 shadow-lift sm:block">
              <p className="flex items-center gap-1 text-[11px] font-bold text-navy-800">
                <ShieldCheck size={12} className="text-brand-600" /> Deposit refunded
              </p>
              <p className="mt-0.5 text-[11px] font-medium text-navy-500">Same day on return</p>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="container-x py-16">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <div>
            <span className="section-label">Product categories</span>
            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Everything your project needs
            </h2>
            <p className="mt-2 max-w-xl text-sm text-navy-500">
              Nine curated categories, from a single sensor to a complete exhibition-ready kit.
            </p>
          </div>
          <Link
            to="/electronics"
            className="group inline-flex items-center gap-1.5 text-sm font-bold text-brand-700 hover:text-brand-800"
          >
            View all products
            <ArrowRight size={15} className="transition group-hover:translate-x-0.5" />
          </Link>
        </div>

        <div className="mt-8 grid grid-cols-2 gap-3.5 sm:grid-cols-3 lg:grid-cols-4">
          {categories.map((category) => (
            <Link
              key={category.slug}
              to={`/electronics?category=${category.slug}`}
              className="group relative overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card transition hover:-translate-y-1 hover:border-brand-200 hover:shadow-lift"
            >
              <div className="relative aspect-[16/10] overflow-hidden bg-navy-50">
                <img
                  src={category.image}
                  alt={category.name}
                  loading="lazy"
                  className="h-full w-full object-cover transition duration-500 group-hover:scale-105"
                />
                <span className="absolute right-2 top-2 rounded-full bg-white/95 px-2 py-0.5 text-[10px] font-bold text-navy-600">
                  {category.productCount} items
                </span>
              </div>
              <div className="p-3.5">
                <p className="text-[13px] font-bold leading-snug text-navy-900 group-hover:text-brand-700">
                  {category.name}
                </p>
                <p className="mt-1 line-clamp-2 text-[11.5px] leading-relaxed text-navy-500">
                  {category.tagline}
                </p>
              </div>
            </Link>
          ))}

          <Link
            to="/electronics"
            className="flex flex-col items-start justify-between rounded-2xl border border-dashed border-brand-300 bg-brand-50/60 p-5 transition hover:border-brand-500 hover:bg-brand-50"
          >
            <span className="grid h-9 w-9 place-items-center rounded-xl bg-white text-brand-600 shadow-sm">
              <ArrowRight size={17} />
            </span>
            <div className="mt-6">
              <p className="text-[13px] font-bold text-navy-900">See the full catalog</p>
              <p className="mt-1 text-[11.5px] text-navy-500">
                Compare prices, stock and pickup dates in one place.
              </p>
            </div>
          </Link>
        </div>
      </section>

      {/* Featured products */}
      <section className="border-y border-navy-100 bg-white py-16">
        <div className="container-x">
          <div className="flex flex-wrap items-end justify-between gap-4">
            <div>
              <span className="section-label">Featured this month</span>
              <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
                Most rented by students
              </h2>
              <p className="mt-2 max-w-xl text-sm text-navy-500">
                Live prices in Indian Rupees. Security deposit is fully refundable on return.
              </p>
            </div>
            <Link to="/electronics?sort=popular" className="btn-outline btn-sm">
              Browse popular <ArrowRight size={14} />
            </Link>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
            {loading
              ? Array.from({ length: 3 }).map((_, index) => (
                  <div key={index} className="card h-[380px] animate-pulse bg-navy-50/60" />
                ))
              : featured.map((product) => (
                  <ProductCard key={product.id} product={product} />
                ))}
          </div>
        </div>
      </section>

      {/* How it works */}
      <section id="how-it-works" className="container-x scroll-mt-24 py-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="section-label">How it works</span>
          <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            Four steps from idea to working prototype
          </h2>
          <p className="mt-2 text-sm text-navy-500">
            No shopping, no resale, no wasted money on parts you will never use again.
          </p>
        </div>

        <div className="relative mt-12 grid gap-6 md:grid-cols-2 lg:grid-cols-4">
          <div
            className="absolute left-0 right-0 top-7 hidden border-t-2 border-dashed border-navy-200 lg:block"
            aria-hidden
          />
          {steps.map((step, index) => (
            <div key={step.title} className="relative">
              <div className="relative z-10 grid h-14 w-14 place-items-center rounded-2xl border border-brand-100 bg-white text-brand-700 shadow-card">
                <step.icon size={22} />
                <span className="absolute -right-2 -top-2 grid h-6 w-6 place-items-center rounded-full bg-navy-950 text-[11px] font-bold text-white">
                  {index + 1}
                </span>
              </div>
              <h3 className="mt-4 text-[15px] font-bold text-navy-950">{step.title}</h3>
              <p className="mt-1.5 text-[13px] leading-relaxed text-navy-500">{step.text}</p>
            </div>
          ))}
        </div>
      </section>

      {/* Benefits */}
      <section className="border-y border-navy-100 bg-white py-16">
        <div className="container-x grid gap-10 lg:grid-cols-[0.85fr_1.15fr] lg:items-center">
          <div>
            <span className="section-label">Why rent with ProjectBox</span>
            <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
              Renting is how smart student teams build
            </h2>
            <p className="mt-3 text-sm leading-relaxed text-navy-500">
              A single final-year project can need a controller, sensors, drivers and test gear.
              Buying all of it costs thousands and leaves you with parts you use once. ProjectBox
              gives you the same hardware for a fraction of the cost, checked and ready to build.
            </p>
            <div className="mt-6 rounded-2xl border border-mint-200 bg-mint-50/70 p-4">
              <p className="text-[13px] font-bold text-mint-800">
                Monthly savings for a typical robotics project
              </p>
              <div className="mt-3 grid grid-cols-2 gap-3">
                <div className="rounded-xl bg-white/80 p-3">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-navy-400">
                    Buying
                  </p>
                  <p className="font-display text-xl font-extrabold text-navy-900">₹6,450</p>
                </div>
                <div className="rounded-xl bg-white p-3 ring-1 ring-mint-200">
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-mint-700">
                    Renting 14 days
                  </p>
                  <p className="font-display text-xl font-extrabold text-mint-700">₹1,349</p>
                </div>
              </div>
            </div>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            {benefits.map((benefit) => (
              <div
                key={benefit.title}
                className="rounded-2xl border border-navy-100 bg-[#f8fafd] p-5 transition hover:-translate-y-0.5 hover:border-brand-200 hover:bg-white hover:shadow-card"
              >
                <span className="grid h-10 w-10 place-items-center rounded-xl bg-brand-600/10 text-brand-700">
                  <benefit.icon size={19} />
                </span>
                <h3 className="mt-3.5 text-sm font-bold text-navy-950">{benefit.title}</h3>
                <p className="mt-1.5 text-[12.5px] leading-relaxed text-navy-500">
                  {benefit.text}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Testimonials */}
      <section className="container-x py-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="section-label">Student stories</span>
          <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">
            Trusted on campus, project after project
          </h2>
        </div>
        <div className="mt-10 grid gap-5 md:grid-cols-3">
          {testimonials.map((item) => (
            <figure
              key={item.name}
              className="flex flex-col rounded-2xl border border-navy-100 bg-white p-5 shadow-card"
            >
              <div className="flex gap-0.5 text-amber-400">
                {Array.from({ length: 5 }).map((_, index) => (
                  <Star key={index} size={14} fill="currentColor" strokeWidth={0} />
                ))}
              </div>
              <blockquote className="mt-3 flex-1 text-[13px] leading-relaxed text-navy-600">
                “{item.quote}”
              </blockquote>
              <figcaption className="mt-4 border-t border-navy-100 pt-3.5">
                <p className="text-[13px] font-bold text-navy-950">{item.name}</p>
                <p className="text-[11.5px] text-navy-500">{item.college}</p>
                <p className="mt-0.5 text-[11px] font-semibold text-brand-700">{item.course}</p>
              </figcaption>
            </figure>
          ))}
        </div>
      </section>

      {/* CTA */}
      <section className="container-x pb-4">
        <div className="relative overflow-hidden rounded-3xl bg-navy-950 px-6 py-12 sm:px-12">
          <div
            className="pointer-events-none absolute -right-20 -top-24 h-72 w-72 rounded-full bg-brand-500/30 blur-3xl"
            aria-hidden
          />
          <div
            className="pointer-events-none absolute -bottom-24 left-10 h-64 w-64 rounded-full bg-mint-500/20 blur-3xl"
            aria-hidden
          />
          <div className="relative flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-center">
            <div className="max-w-xl">
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">
                Your next project starts at {inr(10)} per day
              </h2>
              <p className="mt-3 text-sm leading-relaxed text-navy-200">
                Create a free student account, add components to your rental cart and pick them up
                from the campus lab store. Deposits are refunded when you return the kit.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to="/register" className="btn bg-white text-navy-950 hover:bg-navy-50">
                Create student account
              </Link>
              <Link
                to="/electronics"
                className="btn border border-white/25 text-white hover:bg-white/10"
              >
                Browse catalog <ArrowRight size={15} />
              </Link>
            </div>
          </div>
        </div>
      </section>
    </>
  )
}
