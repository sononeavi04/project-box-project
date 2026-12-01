import { Link } from 'react-router-dom'
import { ArrowRight, HeartHandshake, MapPin, Recycle, Target, Users } from 'lucide-react'

const values = [
  {
    icon: Target,
    title: 'Built around the syllabus',
    text: 'Our catalog is chosen from the components students actually need — Arduino labs, IoT submissions, robotics competitions and exhibition demos.',
  },
  {
    icon: HeartHandshake,
    title: 'Student-friendly terms',
    text: 'Deposits are sized for student budgets, refunds are processed on the same day, and late fees are capped at one day of rent.',
  },
  {
    icon: Recycle,
    title: 'Less waste, more builds',
    text: 'Every component we rent out replaces a purchase that would otherwise sit in a drawer after the viva. Renting keeps hardware in circulation.',
  },
]

const team = [
  {
    name: 'Nikhil Rao',
    role: 'Founder & Operations',
    bio: 'Electronics engineer, ex-lab assistant, keeps the shelves stocked and the deposit ledger honest.',
  },
  {
    name: 'Meera Kulkarni',
    role: 'Hardware & Quality',
    bio: 'Tests every returning board, flashes firmware and retires anything that cannot be trusted in a lab.',
  },
  {
    name: 'Arjun Sethi',
    role: 'Student Support',
    bio: 'Runs the WhatsApp helpline and writes the wiring guides that ship with most kits.',
  },
]

export default function About() {
  return (
    <div className="container-x py-12">
      <div className="grid items-center gap-10 lg:grid-cols-[1.1fr_0.9fr]">
        <div>
          <span className="section-label">About ProjectBox</span>
          <h1 className="mt-3 text-3xl font-extrabold sm:text-4xl">
            A campus hardware library for student builders
          </h1>
          <p className="mt-4 text-[14.5px] leading-relaxed text-navy-600">
            ProjectBox started in 2023 when four final-year students realised they had spent
            ₹18,000 on components for a single semester — and then never used most of them again.
            We pooled our own boards into a cupboard in the electronics lab and started lending them
            to juniors for a few rupees a day.
          </p>
          <p className="mt-3 text-[14.5px] leading-relaxed text-navy-600">
            Today ProjectBox runs a stocked counter in Block C, serving engineering, diploma and
            science students across the city. Same idea, better shelf: rent tested hardware, build
            your project, return it, and let the next student use it.
          </p>
          <div className="mt-6 flex flex-wrap gap-3">
            <Link to="/electronics" className="btn-primary">
              Browse the catalog <ArrowRight size={16} />
            </Link>
            <Link to="/contact" className="btn-outline">
              Visit the lab store
            </Link>
          </div>
        </div>

        <div className="overflow-hidden rounded-3xl border border-navy-100 bg-white shadow-card">
          <img
            src="/images/kits.jpg"
            alt="A student project kit with components organised in a carry case"
            className="aspect-[4/3] w-full object-cover"
          />
          <div className="grid grid-cols-3 divide-x divide-navy-100">
            {[
              ['2023', 'Started'],
              ['60+', 'Colleges'],
              ['4,800+', 'Rentals'],
            ].map(([value, label]) => (
              <div key={label} className="p-4 text-center">
                <p className="font-display text-lg font-extrabold text-navy-950">{value}</p>
                <p className="text-[11px] font-semibold uppercase tracking-wide text-navy-400">
                  {label}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      <section className="mt-16">
        <div className="mx-auto max-w-2xl text-center">
          <span className="section-label">What we stand for</span>
          <h2 className="mt-3 text-2xl font-extrabold sm:text-3xl">Three rules we do not bend</h2>
        </div>
        <div className="mt-8 grid gap-5 md:grid-cols-3">
          {values.map((value) => (
            <div key={value.title} className="rounded-2xl border border-navy-100 bg-white p-5 shadow-card">
              <span className="grid h-11 w-11 place-items-center rounded-xl bg-brand-50 text-brand-700">
                <value.icon size={20} />
              </span>
              <h3 className="mt-3.5 text-[15px] font-bold">{value.title}</h3>
              <p className="mt-1.5 text-[12.5px] leading-relaxed text-navy-500">{value.text}</p>
            </div>
          ))}
        </div>
      </section>

      <section className="mt-14 grid gap-6 rounded-3xl border border-navy-100 bg-white p-6 shadow-card lg:grid-cols-[0.9fr_1.1fr] lg:p-8">
        <div>
          <span className="section-label">
            <MapPin size={12} /> Where to find us
          </span>
          <h2 className="mt-3 text-xl font-extrabold">The lab store</h2>
          <p className="mt-2 text-[13px] leading-relaxed text-navy-600">
            ProjectBox counter, Block C, Ground Floor, Kothrud campus. Walk past the electronics
            lab, second door on the right. Bring your college ID — kits are handed over only against
            a valid student ID.
          </p>
          <dl className="mt-4 space-y-2 text-[12.5px]">
            {[
              ['Monday – Saturday', '9:30 AM – 7:00 PM'],
              ['Sunday', 'Closed (pickup by prior arrangement)'],
              ['Phone / WhatsApp', '+91 90000 12345'],
              ['Email', 'support@projectbox.in'],
            ].map(([label, value]) => (
              <div key={label} className="flex justify-between gap-4 border-b border-navy-100 pb-2">
                <dt className="font-semibold text-navy-500">{label}</dt>
                <dd className="text-right font-bold text-navy-900">{value}</dd>
              </div>
            ))}
          </dl>
        </div>

        <div>
          <span className="section-label">
            <Users size={12} /> The team
          </span>
          <h2 className="mt-3 text-xl font-extrabold">Who you will meet at the counter</h2>
          <ul className="mt-3 space-y-3">
            {team.map((person) => (
              <li key={person.name} className="flex gap-3 rounded-xl bg-[#f8fafd] p-3">
                <span className="grid h-10 w-10 shrink-0 place-items-center rounded-full bg-navy-900 text-[12px] font-bold text-white">
                  {person.name
                    .split(' ')
                    .map((part) => part[0])
                    .join('')}
                </span>
                <div>
                  <p className="text-[13px] font-bold text-navy-950">{person.name}</p>
                  <p className="text-[11px] font-semibold uppercase tracking-wide text-brand-700">
                    {person.role}
                  </p>
                  <p className="mt-0.5 text-[12px] leading-relaxed text-navy-500">{person.bio}</p>
                </div>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </div>
  )
}
