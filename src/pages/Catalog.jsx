import { useEffect, useMemo, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { Filter, PackageSearch, Search, SlidersHorizontal, X } from 'lucide-react'
import { api } from '../lib/api'
import ProductCard from '../components/ProductCard.jsx'

const SORT_OPTIONS = [
  { value: 'featured', label: 'Featured' },
  { value: 'popular', label: 'Most popular' },
  { value: 'price-asc', label: 'Price: low to high' },
  { value: 'price-desc', label: 'Price: high to low' },
  { value: 'name', label: 'Name A–Z' },
]

const PRICE_BANDS = [
  { label: 'Under ₹25', min: '', max: '24' },
  { label: '₹25 – ₹75', min: '25', max: '75' },
  { label: '₹75 – ₹150', min: '76', max: '150' },
  { label: '₹150+', min: '151', max: '' },
]

export default function Catalog() {
  const [params, setParams] = useSearchParams()
  const [categories, setCategories] = useState([])
  const [data, setData] = useState({ items: [], total: 0, page: 1, pages: 1 })
  const [loading, setLoading] = useState(true)
  const [showFilters, setShowFilters] = useState(false)
  const [searchInput, setSearchInput] = useState(params.get('q') || '')
  const [minInput, setMinInput] = useState(params.get('minPrice') || '')
  const [maxInput, setMaxInput] = useState(params.get('maxPrice') || '')
  const debounceRef = useRef(null)

  const selectedCategories = useMemo(
    () => (params.get('category') || '').split(',').filter(Boolean),
    [params],
  )
  const sort = params.get('sort') || 'featured'
  const availableOnly = params.get('availableOnly') === 'true'
  const page = Number(params.get('page') || 1)
  const query = params.get('q') || ''

  useEffect(() => {
    api
      .get('/categories')
      .then((result) => setCategories(result.categories))
      .catch(() => {})
  }, [])

  useEffect(() => {
    setSearchInput(query)
  }, [query])

  useEffect(() => {
    const controller = { cancelled: false }
    setLoading(true)
    const search = new URLSearchParams()
    if (query) search.set('q', query)
    if (selectedCategories.length) search.set('category', selectedCategories.join(','))
    if (params.get('minPrice')) search.set('minPrice', params.get('minPrice'))
    if (params.get('maxPrice')) search.set('maxPrice', params.get('maxPrice'))
    if (availableOnly) search.set('availableOnly', 'true')
    search.set('sort', sort)
    search.set('page', String(page))
    search.set('limit', '12')

    api
      .get(`/products?${search.toString()}`)
      .then((result) => {
        if (!controller.cancelled) setData(result)
      })
      .catch(() => {
        if (!controller.cancelled) setData({ items: [], total: 0, page: 1, pages: 1 })
      })
      .finally(() => {
        if (!controller.cancelled) setLoading(false)
      })

    return () => {
      controller.cancelled = true
    }
  }, [params, query, sort, page, availableOnly, selectedCategories])

  const update = (changes, resetPage = true) => {
    const next = new URLSearchParams(params)
    for (const [key, value] of Object.entries(changes)) {
      if (value === '' || value === null || value === undefined) next.delete(key)
      else next.set(key, value)
    }
    if (resetPage) next.delete('page')
    setParams(next)
  }

  const handleSearchChange = (value) => {
    setSearchInput(value)
    window.clearTimeout(debounceRef.current)
    debounceRef.current = window.setTimeout(() => update({ q: value }), 350)
  }

  const toggleCategory = (slug) => {
    const next = selectedCategories.includes(slug)
      ? selectedCategories.filter((item) => item !== slug)
      : [...selectedCategories, slug]
    update({ category: next.join(',') })
  }

  const applyPriceBand = (band) => {
    const isActive = (params.get('minPrice') || '') === band.min && (params.get('maxPrice') || '') === band.max
    if (isActive) {
      setMinInput('')
      setMaxInput('')
      update({ minPrice: '', maxPrice: '' })
      return
    }
    setMinInput(band.min)
    setMaxInput(band.max)
    update({ minPrice: band.min, maxPrice: band.max })
  }

  const clearAll = () => {
    setSearchInput('')
    setMinInput('')
    setMaxInput('')
    setParams(new URLSearchParams())
  }

  const activeFilterCount =
    selectedCategories.length +
    (params.get('minPrice') || params.get('maxPrice') ? 1 : 0) +
    (availableOnly ? 1 : 0) +
    (query ? 1 : 0)

  const filterPanel = (
    <div className="space-y-6">
      <div>
        <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-navy-400">
          Category
        </h3>
        <div className="mt-3 space-y-1">
          {categories.map((category) => {
            const active = selectedCategories.includes(category.slug)
            return (
              <label
                key={category.slug}
                className={`flex cursor-pointer items-center gap-2.5 rounded-lg px-2.5 py-2 text-[13px] transition ${
                  active ? 'bg-brand-50 font-bold text-brand-800' : 'text-navy-600 hover:bg-navy-50'
                }`}
              >
                <input
                  type="checkbox"
                  checked={active}
                  onChange={() => toggleCategory(category.slug)}
                  className="h-4 w-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500/30"
                />
                <span className="flex-1">{category.name}</span>
                <span className="text-[11px] font-semibold text-navy-400">
                  {category.productCount}
                </span>
              </label>
            )
          })}
        </div>
      </div>

      <div>
        <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-navy-400">
          Daily rent
        </h3>
        <div className="mt-3 flex flex-wrap gap-1.5">
          {PRICE_BANDS.map((band) => {
            const active =
              (params.get('minPrice') || '') === band.min && (params.get('maxPrice') || '') === band.max
            return (
              <button
                key={band.label}
                type="button"
                onClick={() => applyPriceBand(band)}
                className={`chip ${active ? 'chip-active' : ''}`}
              >
                {band.label}
              </button>
            )
          })}
        </div>
        <div className="mt-3 grid grid-cols-2 gap-2">
          <input
            type="number"
            min="0"
            placeholder="Min ₹"
            value={minInput}
            onChange={(event) => setMinInput(event.target.value)}
            onBlur={() => update({ minPrice: minInput })}
            className="input py-2 text-[13px]"
            aria-label="Minimum daily price"
          />
          <input
            type="number"
            min="0"
            placeholder="Max ₹"
            value={maxInput}
            onChange={(event) => setMaxInput(event.target.value)}
            onBlur={() => update({ maxPrice: maxInput })}
            className="input py-2 text-[13px]"
            aria-label="Maximum daily price"
          />
        </div>
      </div>

      <div>
        <h3 className="text-[12px] font-bold uppercase tracking-[0.12em] text-navy-400">
          Availability
        </h3>
        <label className="mt-3 flex cursor-pointer items-center justify-between rounded-lg border border-navy-100 px-3 py-2.5">
          <span className="text-[13px] font-semibold text-navy-700">In stock today only</span>
          <input
            type="checkbox"
            checked={availableOnly}
            onChange={(event) => update({ availableOnly: event.target.checked ? 'true' : '' })}
            className="h-4 w-4 rounded border-navy-300 text-brand-600 focus:ring-brand-500/30"
          />
        </label>
      </div>

      {activeFilterCount > 0 && (
        <button type="button" onClick={clearAll} className="btn-outline btn-sm w-full">
          <X size={14} /> Clear all filters
        </button>
      )}
    </div>
  )

  return (
    <div className="container-x py-10 lg:py-12">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <nav className="text-[12px] font-semibold text-navy-400">
            Home <span className="mx-1.5">/</span>{' '}
            <span className="text-navy-700">Electronics catalog</span>
          </nav>
          <h1 className="mt-2 text-2xl font-extrabold sm:text-3xl">
            Rent electronics for your project
          </h1>
          <p className="mt-1.5 text-sm text-navy-500">
            {loading ? 'Loading products…' : `${data.total} products available to rent across 9 categories.`}
          </p>
        </div>

        <div className="flex w-full items-center gap-2 sm:w-auto">
          <div className="relative flex-1 sm:w-72">
            <Search
              size={16}
              className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400"
            />
            <input
              type="search"
              value={searchInput}
              onChange={(event) => handleSearchChange(event.target.value)}
              placeholder="Search boards, sensors, kits…"
              className="input pl-9"
              aria-label="Search products"
            />
          </div>
          <button
            type="button"
            onClick={() => setShowFilters((open) => !open)}
            className="btn-outline btn-sm lg:hidden"
          >
            <SlidersHorizontal size={15} /> Filters
          </button>
        </div>
      </div>

      <div className="mt-7 grid gap-7 lg:grid-cols-[248px_1fr]">
        <aside className="hidden lg:block">
          <div className="sticky top-24 rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
            <div className="mb-4 flex items-center justify-between">
              <p className="flex items-center gap-1.5 text-[13px] font-bold text-navy-900">
                <Filter size={14} className="text-brand-600" /> Filters
              </p>
              {activeFilterCount > 0 && (
                <span className="rounded-full bg-brand-50 px-2 py-0.5 text-[10px] font-bold text-brand-700">
                  {activeFilterCount} active
                </span>
              )}
            </div>
            {filterPanel}
          </div>
        </aside>

        {showFilters && (
          <div className="animate-fade-in rounded-2xl border border-navy-100 bg-white p-4 shadow-card lg:hidden">
            {filterPanel}
          </div>
        )}

        <section>
          <div className="mb-4 flex flex-wrap items-center justify-between gap-3 rounded-xl border border-navy-100 bg-white px-3.5 py-2.5">
            <p className="text-[12.5px] font-semibold text-navy-600">
              Showing{' '}
              <span className="font-bold text-navy-900">
                {data.items.length ? (data.page - 1) * 12 + 1 : 0}–
                {(data.page - 1) * 12 + data.items.length}
              </span>{' '}
              of {data.total}
            </p>
            <label className="flex items-center gap-2 text-[12.5px] font-semibold text-navy-500">
              Sort by
              <select
                value={sort}
                onChange={(event) => update({ sort: event.target.value })}
                className="rounded-lg border border-navy-200 bg-white px-2.5 py-1.5 text-[12.5px] font-semibold text-navy-800 focus:border-brand-500 focus:outline-none focus:ring-2 focus:ring-brand-500/20"
              >
                {SORT_OPTIONS.map((option) => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </label>
          </div>

          {loading ? (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, index) => (
                <div key={index} className="card h-[380px] animate-pulse bg-navy-50/60" />
              ))}
            </div>
          ) : data.items.length === 0 ? (
            <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-navy-200 bg-white px-6 py-16 text-center">
              <span className="grid h-14 w-14 place-items-center rounded-2xl bg-navy-50 text-navy-400">
                <PackageSearch size={24} />
              </span>
              <h2 className="mt-4 text-lg font-bold">No products match those filters</h2>
              <p className="mt-1.5 max-w-sm text-sm text-navy-500">
                Try a different search term, widen the price range or clear the filters to see the
                full catalog.
              </p>
              <button type="button" onClick={clearAll} className="btn-primary btn-sm mt-5">
                Clear filters
              </button>
            </div>
          ) : (
            <div className="grid gap-5 sm:grid-cols-2 xl:grid-cols-3">
              {data.items.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </div>
          )}

          {data.pages > 1 && (
            <div className="mt-8 flex items-center justify-center gap-1.5">
              <button
                type="button"
                onClick={() => update({ page: String(page - 1) }, false)}
                disabled={page <= 1}
                className="btn-outline btn-sm"
              >
                Previous
              </button>
              {Array.from({ length: data.pages }).map((_, index) => {
                const number = index + 1
                return (
                  <button
                    key={number}
                    type="button"
                    onClick={() => update({ page: String(number) }, false)}
                    className={`grid h-8 w-8 place-items-center rounded-lg text-[12.5px] font-bold transition ${
                      number === page
                        ? 'bg-brand-600 text-white'
                        : 'border border-navy-200 bg-white text-navy-600 hover:border-brand-300 hover:text-brand-700'
                    }`}
                    aria-current={number === page ? 'page' : undefined}
                  >
                    {number}
                  </button>
                )
              })}
              <button
                type="button"
                onClick={() => update({ page: String(page + 1) }, false)}
                disabled={page >= data.pages}
                className="btn-outline btn-sm"
              >
                Next
              </button>
            </div>
          )}
        </section>
      </div>
    </div>
  )
}
