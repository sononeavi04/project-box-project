import { useState } from 'react'
import { Link } from 'react-router-dom'
import { ChevronDown, Search } from 'lucide-react'

const GROUPS = [
  {
    title: 'Rentals & pickup',
    items: [
      {
        q: 'Who can rent from ProjectBox?',
        a: 'Any student enrolled in an engineering, diploma or science course can rent. Create an account with your college details and bring a valid student ID when collecting the kit. Faculty and lab assistants can also rent for departmental projects by contacting us directly.',
      },
      {
        q: 'How quickly is a rental approved?',
        a: 'Most requests are reviewed within two working hours during store hours. You will see the status change to Approved or Ready for Pickup in your dashboard, and the availability of that product is held for your dates as soon as the request is submitted.',
      },
      {
        q: 'Can I rent the same product for a friend?',
        a: 'The rental is tied to the student account that booked it, and the ID at pickup must match. For team projects, one member books and collects on behalf of the group.',
      },
      {
        q: 'What if the dates I need are already booked?',
        a: 'The product page shows how many units are free for your chosen dates. If all units are taken, try shifting your dates by a day or two, or add a similar product from the same category to your cart.',
      },
    ],
  },
  {
    title: 'Pricing & deposits',
    items: [
      {
        q: 'How is the rental amount calculated?',
        a: 'Every full week is billed at the weekly rate and the remaining days at the daily rate. A 10-day rental, for example, is charged as one week plus three days. Your total is shown before you submit the request.',
      },
      {
        q: 'Is the security deposit refundable?',
        a: 'Yes. The deposit is fully refundable once the kit is returned and checked in. It is refunded the same day in most cases, by cash or UPI to the account you used at pickup.',
      },
      {
        q: 'How do I pay?',
        a: 'Payment is collected at pickup — either cash or UPI. ProjectBox does not use an online payment gateway, so nothing is charged when you submit the request. Our staff confirm the payment manually against your rental code.',
      },
      {
        q: 'Are there any hidden charges?',
        a: 'No. The rental amount, refundable deposit and additional charges (which start at ₹0) are listed separately before you confirm. The only charges that can be added later are late-return fees or replacement costs for damaged or missing items, per our policies.',
      },
    ],
  },
  {
    title: 'Returns & extensions',
    items: [
      {
        q: 'How do I return a kit?',
        a: 'Mark the rental as Return Requested from your dashboard, then hand the kit in at the Block C counter during store hours. Staff verify the contents against the packing list and close the rental.',
      },
      {
        q: 'Can I extend my rental?',
        a: 'Yes, if the unit is free for the extra days. Message us on WhatsApp at least 24 hours before the return date with your rental code. Extension charges are at the same daily or weekly rate.',
      },
      {
        q: 'What happens if I return late?',
        a: 'Late returns are charged at one extra day of rent per day beyond the agreed return date, up to a maximum of seven days. After that the deposit may be adjusted against the rental value.',
      },
    ],
  },
  {
    title: 'Account & support',
    items: [
      {
        q: 'I forgot my password. What now?',
        a: 'Sign in with the email you registered and use the change password option in your dashboard profile tab. If you are locked out, email support@projectbox.in with your student ID and we will reset it.',
      },
      {
        q: 'Can I cancel a request after submitting it?',
        a: 'Yes. Pending and approved requests can be cancelled from your dashboard at no cost, because no payment has been collected yet. Once a rental is Rented, cancellation is not possible — return it instead.',
      },
      {
        q: 'Do you take requests for components not in the catalog?',
        a: 'Often, yes. Send us the part number through the contact form. If we do not stock it, we can usually source it for a longer rental, and you will get a quote by email.',
      },
    ],
  },
]

export default function FAQ() {
  const [query, setQuery] = useState('')

  const groups = GROUPS.map((group) => ({
    ...group,
    items: group.items.filter((item) =>
      `${item.q} ${item.a}`.toLowerCase().includes(query.trim().toLowerCase()),
    ),
  })).filter((group) => group.items.length > 0)

  return (
    <div className="container-x py-12">
      <div className="mx-auto max-w-3xl">
        <div className="text-center">
          <span className="section-label">Help centre</span>
          <h1 className="mt-3 text-3xl font-extrabold">Frequently asked questions</h1>
          <p className="mt-2 text-[14px] text-navy-600">
            Everything about rentals, deposits, returns and student accounts. Still stuck?{' '}
            <Link to="/contact" className="font-semibold text-brand-700 hover:text-brand-800">
              Contact the team
            </Link>
            .
          </p>
        </div>

        <div className="relative mt-7">
          <Search
            size={16}
            className="pointer-events-none absolute left-3.5 top-1/2 -translate-y-1/2 text-navy-400"
          />
          <input
            value={query}
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search the help centre"
            className="input py-3 pl-10"
            aria-label="Search frequently asked questions"
          />
        </div>

        <div className="mt-8 space-y-8">
          {groups.length === 0 && (
            <p className="rounded-2xl border border-dashed border-navy-200 bg-white p-8 text-center text-sm text-navy-500">
              No answers match “{query}”. Try a different word, or send us a message.
            </p>
          )}

          {groups.map((group) => (
            <section key={group.title}>
              <h2 className="text-[11px] font-bold uppercase tracking-[0.14em] text-navy-400">
                {group.title}
              </h2>
              <div className="mt-3 divide-y divide-navy-100 overflow-hidden rounded-2xl border border-navy-100 bg-white">
                {group.items.map((item) => (
                  <details key={item.q} className="group px-4 py-3.5">
                    <summary className="flex cursor-pointer list-none items-center justify-between gap-3 text-[13.5px] font-bold text-navy-900">
                      {item.q}
                      <ChevronDown
                        size={16}
                        className="shrink-0 text-navy-400 transition group-open:rotate-180"
                      />
                    </summary>
                    <p className="mt-2 text-[12.5px] leading-relaxed text-navy-600">{item.a}</p>
                  </details>
                ))}
              </div>
            </section>
          ))}
        </div>

        <div className="mt-10 flex flex-wrap items-center justify-between gap-4 rounded-2xl bg-navy-950 p-5">
          <div>
            <p className="text-[14px] font-bold text-white">Still have a question?</p>
            <p className="text-[12px] text-navy-300">
              Our team replies within one working day, usually much sooner.
            </p>
          </div>
          <Link to="/contact" className="btn bg-white text-navy-950 hover:bg-navy-50">
            Contact support
          </Link>
        </div>
      </div>
    </div>
  )
}
