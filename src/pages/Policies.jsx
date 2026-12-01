import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { FileText, RotateCcw, ShieldAlert } from 'lucide-react'

const POLICIES = {
  terms: {
    title: 'Rental Terms and Conditions',
    icon: FileText,
    intro:
      'These terms apply to every rental booked through ProjectBox. By submitting a rental request you accept them on behalf of yourself as the registered student.',
    sections: [
      {
        title: '1. Eligibility',
        body: [
          'Rentals are available to students currently enrolled in an engineering, diploma or science programme. You must register with accurate name, college, course and student ID details.',
          'A valid college identity card matching the registered name must be shown at pickup. ProjectBox may refuse handover if identity cannot be verified.',
        ],
      },
      {
        title: '2. Rental period',
        body: [
          'The rental period begins on the pickup date and ends on the return date selected in your request. Both dates are inclusive and each counts as a rental day.',
          'Full weeks are billed at the weekly rate and remaining days at the daily rate. The amount payable is displayed before you submit the request and is locked once the rental is approved.',
        ],
      },
      {
        title: '3. Security deposit',
        body: [
          'Every product carries a refundable security deposit, listed on the product page and in your price breakdown. The deposit is collected with the rental amount at pickup.',
          'The deposit is refunded in full after the kit is returned and verified, normally on the same day. Deposits may be partly or fully adjusted only for late returns, damage or missing accessories, as described in the return and damage policies.',
        ],
      },
      {
        title: '4. Availability and approval',
        body: [
          'Stock is reserved against your dates when a request is submitted. Requests remain Pending Approval until our team confirms them. Approved requests can be collected during store hours.',
          'If a product becomes unavailable for reasons outside our control, we will offer an alternative unit, a different date range, or cancel the request at no charge.',
        ],
      },
      {
        title: '5. Use of equipment',
        body: [
          'Equipment must be used for academic projects and in accordance with the usage instructions supplied with each product. Mains-voltage work, soldering on live circuits and modification of boards are not permitted without supervision from your lab staff.',
          'Rented equipment must not be sub-let, resold, taken outside the city or used for commercial work without written permission.',
        ],
      },
      {
        title: '6. Cancellation',
        body: [
          'Pending and approved requests can be cancelled free of charge from your student dashboard. No payment is collected before pickup, so nothing is deducted.',
          'Once a rental has been marked Rented, it cannot be cancelled online. You may return the kit early; rental charges already paid for the agreed period are not refunded.',
        ],
      },
      {
        title: '7. Liability',
        body: [
          'ProjectBox is responsible for supplying tested, working equipment. We are not responsible for project deadlines, grades or losses caused by component failure during use.',
          'The student is responsible for the equipment from handover until it is returned and verified by our staff.',
        ],
      },
    ],
  },
  'return-policy': {
    title: 'Return Policy',
    icon: RotateCcw,
    intro:
      'Returning a kit is quick: mark it in your dashboard, hand it in at the counter, and we verify the contents against the packing list.',
    sections: [
      {
        title: 'How to return',
        body: [
          'Step 1 — Open your dashboard and use "Request return" on the active rental.',
          'Step 2 — Bring the kit, all accessories and the printed or digital packing list to the Block C counter during store hours.',
          'Step 3 — Our team checks every item, powers the unit on where relevant, and closes the rental as Returned. Your deposit is released the same day.',
        ],
      },
      {
        title: 'Return condition',
        body: [
          'Kits should be returned clean, dry and complete. Remove your own code from the board where possible, and disconnect batteries.',
          'Normal wear from correct academic use is expected and never charged. Broken headers, burnt components, missing sensors or water damage are not normal wear and are assessed under the damage and loss policy.',
        ],
      },
      {
        title: 'Late returns',
        body: [
          'Returns after the agreed date are charged one additional day of rent per late day, up to a maximum of seven days.',
          'If the unit is more than seven days late, the deposit is adjusted against the outstanding rental value. Repeated late returns may lead to suspension of rental privileges.',
          'If you know you will be late, message us before the due date — extensions are usually cheaper than late fees.',
        ],
      },
      {
        title: 'Deposit refunds',
        body: [
          'Refunds are issued in the same form as payment: cash refunds at the counter, UPI refunds to the number used at pickup. Refunds are recorded against your rental code.',
          'If you paid by UPI and cannot visit the store, email support@projectbox.in with your rental code and UPI ID; refunds are processed within two working days.',
        ],
      },
      {
        title: 'Early returns',
        body: [
          'You may return a kit before the agreed return date. The rental period is not shortened and charges already collected are not refunded, but the deposit is released immediately.',
        ],
      },
    ],
  },
  'damage-policy': {
    title: 'Damage and Loss Policy',
    icon: ShieldAlert,
    intro:
      'We expect accidents in a lab. This policy explains how damage and loss are assessed, so there are no surprises at return time.',
    sections: [
      {
        title: 'Assessment at return',
        body: [
          'Every return is inspected by our hardware team in front of you where possible. We test power, basic I/O and the accessories listed on the packing slip.',
          'If an issue is found, we note it on the rental record and share a written estimate with you and your department lab in-charge before any deduction is made.',
        ],
      },
      {
        title: 'Minor damage',
        body: [
          'Bent header pins, worn jumper wires, scratched acrylic and depleted batteries are treated as normal wear and are not charged.',
          'Lost accessories such as cables, horns, screws or pouches are charged at replacement cost, typically ₹20 – ₹150 per item.',
        ],
      },
      {
        title: 'Major damage',
        body: [
          'Burnt regulators, damaged MCU pins, cracked displays, water damage or reversed-polarity damage are chargeable repairs. Charges are based on the actual replacement cost of the module, capped at the product deposit.',
          'For higher-value equipment such as the Raspberry Pi, robot arm, oscilloscope or bench supply, a technician inspection report is shared with the student before deductions.',
        ],
      },
      {
        title: 'Loss and theft',
        body: [
          'If a component is lost, the replacement value is recovered from the security deposit. If the replacement cost exceeds the deposit, the balance is payable within 15 days, and the case is recorded with your department.',
          'A police complaint copy is required for theft claims before any waiver is considered.',
        ],
      },
      {
        title: 'Waivers and goodwill',
        body: [
          'If a component fails during correct use — for example a sensor that stops responding or a board that dies without external damage — the rental is replaced free of charge and no deduction is made.',
          'ProjectBox waives damage charges up to ₹300 once per student per academic year, on the understanding that the incident is reported honestly and promptly.',
        ],
      },
    ],
  },
}

const ORDER = ['terms', 'return-policy', 'damage-policy']

export default function Policies({ type }) {
  const policy = POLICIES[type] || POLICIES.terms

  useEffect(() => {
    document.title = `${policy.title} — ProjectBox`
    return () => {
      document.title = 'ProjectBox — Rent Electronics for Your College Projects'
    }
  }, [policy.title])

  const Icon = policy.icon

  return (
    <div className="container-x py-12">
      <div className="grid gap-8 lg:grid-cols-[220px_1fr] lg:items-start">
        <aside className="lg:sticky lg:top-24">
          <p className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-400">Policies</p>
          <nav className="mt-3 space-y-1">
            {ORDER.map((key) => {
              const item = POLICIES[key]
              const active = key === type
              return (
                <Link
                  key={key}
                  to={`/${key}`}
                  className={`flex items-center gap-2 rounded-xl px-3 py-2.5 text-[12.5px] font-semibold transition ${
                    active
                      ? 'bg-brand-50 text-brand-800'
                      : 'text-navy-600 hover:bg-navy-50 hover:text-navy-900'
                  }`}
                >
                  <item.icon size={14} /> {item.title.replace(' Policy', '')}
                </Link>
              )
            })}
          </nav>
          <div className="mt-4 rounded-xl border border-navy-100 bg-white p-3">
            <p className="text-[11.5px] leading-relaxed text-navy-500">
              Questions about a policy? Email{' '}
              <a href="mailto:support@projectbox.in" className="font-semibold text-brand-700">
                support@projectbox.in
              </a>
            </p>
          </div>
        </aside>

        <article className="rounded-2xl border border-navy-100 bg-white p-6 shadow-card sm:p-8">
          <span className="inline-flex items-center gap-2 rounded-full bg-navy-50 px-3 py-1 text-[11px] font-bold uppercase tracking-wide text-navy-600">
            <Icon size={12} /> Effective from 1 January 2026
          </span>
          <h1 className="mt-3 text-2xl font-extrabold sm:text-3xl">{policy.title}</h1>
          <p className="mt-3 text-[13.5px] leading-relaxed text-navy-600">{policy.intro}</p>

          <div className="mt-7 space-y-6">
            {policy.sections.map((section) => (
              <section key={section.title}>
                <h2 className="text-[14.5px] font-bold text-navy-950">{section.title}</h2>
                <div className="mt-2 space-y-2">
                  {section.body.map((paragraph) => (
                    <p key={paragraph} className="text-[13px] leading-relaxed text-navy-600">
                      {paragraph}
                    </p>
                  ))}
                </div>
              </section>
            ))}
          </div>

          <div className="mt-8 rounded-xl bg-[#f8fafd] p-4">
            <p className="text-[12px] leading-relaxed text-navy-600">
              ProjectBox may update these terms as the service grows. The version in force is the one
              published here on the date of your rental request. For any clarification, contact the
              lab store before pickup.
            </p>
          </div>
        </article>
      </div>
    </div>
  )
}
