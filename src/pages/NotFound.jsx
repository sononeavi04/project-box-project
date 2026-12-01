import { Link } from 'react-router-dom'
import { Compass } from 'lucide-react'

export default function NotFound() {
  return (
    <div className="container-x py-24 text-center">
      <span className="mx-auto grid h-16 w-16 place-items-center rounded-2xl bg-brand-50 text-brand-600">
        <Compass size={28} />
      </span>
      <p className="mt-5 font-display text-5xl font-extrabold text-navy-950">404</p>
      <h1 className="mt-2 text-xl font-bold">This page is not on the shelf</h1>
      <p className="mx-auto mt-2 max-w-md text-sm text-navy-500">
        The link may be outdated. Try the electronics catalog, or head back to the homepage.
      </p>
      <div className="mt-6 flex flex-wrap justify-center gap-2">
        <Link to="/" className="btn-primary btn-sm">
          Back to homepage
        </Link>
        <Link to="/electronics" className="btn-outline btn-sm">
          Browse electronics
        </Link>
      </div>
    </div>
  )
}
