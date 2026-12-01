import { Link } from 'react-router-dom'
import { Boxes, Clock, Mail, MapPin, Phone } from 'lucide-react'

const columns = [
  {
    title: 'Explore',
    links: [
      { to: '/electronics', label: 'All electronics' },
      { to: '/electronics?category=development-boards', label: 'Development boards' },
      { to: '/electronics?category=sensors-modules', label: 'Sensors' },
      { to: '/electronics?category=robotics-components', label: 'Robotics' },
      { to: '/electronics?category=project-kits', label: 'Project kits' },
    ],
  },
  {
    title: 'Company',
    links: [
      { to: '/about', label: 'About ProjectBox' },
      { to: '/contact', label: 'Contact us' },
      { to: '/faq', label: 'FAQ' },
      { to: '/register', label: 'Student registration' },
    ],
  },
  {
    title: 'Policies',
    links: [
      { to: '/terms', label: 'Rental terms' },
      { to: '/return-policy', label: 'Return policy' },
      { to: '/damage-policy', label: 'Damage & loss' },
      { to: '/faq', label: 'Pickup & deposits' },
    ],
  },
]

export default function Footer() {
  return (
    <footer className="mt-20 border-t border-navy-100 bg-white">
      <div className="container-x py-14">
        <div className="grid gap-10 lg:grid-cols-[1.4fr_repeat(3,1fr)]">
          <div>
            <Link to="/" className="flex items-center gap-2.5">
              <span className="grid h-9 w-9 place-items-center rounded-xl bg-gradient-to-br from-brand-500 to-navy-800 text-white">
                <Boxes size={19} />
              </span>
              <span className="font-display text-[17px] font-extrabold text-navy-950">
                Project<span className="text-brand-600">Box</span>
              </span>
            </Link>
            <p className="mt-4 max-w-sm text-sm leading-relaxed text-navy-500">
              A student-run electronics rental service for engineering, diploma and science
              projects. Rent tested components, build faster, return when you are done.
            </p>
            <div className="mt-5 space-y-2.5 text-sm text-navy-600">
              <p className="flex items-start gap-2.5">
                <MapPin size={16} className="mt-0.5 shrink-0 text-brand-600" />
                ProjectBox Lab Store, Block C Ground Floor, Kothrud, Pune 411038
              </p>
              <p className="flex items-center gap-2.5">
                <Phone size={16} className="shrink-0 text-brand-600" />
                <a href="tel:+919000012345" className="hover:text-brand-700">
                  +91 90000 12345
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Mail size={16} className="shrink-0 text-brand-600" />
                <a href="mailto:support@projectbox.in" className="hover:text-brand-700">
                  support@projectbox.in
                </a>
              </p>
              <p className="flex items-center gap-2.5">
                <Clock size={16} className="shrink-0 text-brand-600" />
                Mon – Sat, 9:30 AM to 7:00 PM
              </p>
            </div>
          </div>

          {columns.map((column) => (
            <div key={column.title}>
              <h3 className="text-[11px] font-bold uppercase tracking-[0.16em] text-navy-400">
                {column.title}
              </h3>
              <ul className="mt-4 space-y-2.5">
                {column.links.map((link) => (
                  <li key={link.label}>
                    <Link
                      to={link.to}
                      className="text-sm text-navy-600 transition hover:text-brand-700"
                    >
                      {link.label}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        <div className="mt-12 flex flex-col gap-3 border-t border-navy-100 pt-6 text-xs text-navy-500 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} ProjectBox. Built for student innovators.</p>
          <p className="flex flex-wrap items-center gap-x-4 gap-y-1">
            <span>GSTIN 27ABCDE1234F1Z5</span>
            <span className="hidden sm:inline">·</span>
            <span>Cash & UPI accepted at pickup</span>
          </p>
        </div>
      </div>
    </footer>
  )
}
