import { useEffect, useMemo, useState } from 'react'
import { ImagePlus, Pencil, Plus, Search, Trash2, X } from 'lucide-react'
import { api } from '../../lib/api'
import { useToast } from '../../context/ToastContext.jsx'
import { inr } from '../../lib/format'

const IMAGE_OPTIONS = [
  '/images/boards.jpg',
  '/images/sensors.jpg',
  '/images/robotics.jpg',
  '/images/motors.jpg',
  '/images/iot.jpg',
  '/images/comm.jpg',
  '/images/power.jpg',
  '/images/kits.jpg',
  '/images/testing.jpg',
]

const emptyForm = {
  name: '',
  categoryId: '',
  tagline: '',
  description: '',
  brand: '',
  condition: 'Excellent',
  image: IMAGE_OPTIONS[0],
  dailyPrice: '',
  weeklyPrice: '',
  deposit: '',
  totalStock: '',
  featured: false,
  isActive: true,
  specsText: '',
  includedText: '',
  instructions: '',
}

const specsToText = (specs = []) =>
  specs
    .map((spec) => (Array.isArray(spec) ? spec.join(' | ') : `${spec.label} | ${spec.value}`))
    .join('\n')

const textToSpecs = (text) =>
  text
    .split('\n')
    .map((line) => line.trim())
    .filter(Boolean)
    .map((line) => {
      const [label, ...rest] = line.split('|')
      return { label: label.trim(), value: rest.join('|').trim() || '—' }
    })

export default function AdminProducts() {
  const toast = useToast()
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [loading, setLoading] = useState(true)
  const [search, setSearch] = useState('')
  const [modalOpen, setModalOpen] = useState(false)
  const [editing, setEditing] = useState(null)
  const [form, setForm] = useState(emptyForm)
  const [saving, setSaving] = useState(false)
  const [uploading, setUploading] = useState(false)

  const load = () => {
    setLoading(true)
    Promise.all([api.get('/admin/products'), api.get('/admin/categories')])
      .then(([productData, categoryData]) => {
        setProducts(productData.items)
        setCategories(categoryData.categories)
      })
      .catch((error) => toast.error(error.message))
      .finally(() => setLoading(false))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const filtered = useMemo(() => {
    const needle = search.trim().toLowerCase()
    if (!needle) return products
    return products.filter(
      (product) =>
        product.name.toLowerCase().includes(needle) ||
        product.category.name?.toLowerCase().includes(needle),
    )
  }, [products, search])

  const openCreate = () => {
    setEditing(null)
    setForm({ ...emptyForm, categoryId: String(categories[0]?.id ?? '') })
    setModalOpen(true)
  }

  const openEdit = (product) => {
    setEditing(product)
    setForm({
      name: product.name,
      categoryId: String(product.category.id),
      tagline: product.tagline,
      description: product.description,
      brand: product.brand || '',
      condition: product.condition,
      image: product.image,
      dailyPrice: String(product.dailyPrice),
      weeklyPrice: String(product.weeklyPrice),
      deposit: String(product.deposit),
      totalStock: String(product.totalStock),
      featured: product.featured,
      isActive: product.isActive,
      specsText: specsToText(product.specs),
      includedText: (product.included || []).join('\n'),
      instructions: product.instructions || '',
    })
    setModalOpen(true)
  }

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name,
      categoryId: Number(form.categoryId),
      tagline: form.tagline,
      description: form.description,
      brand: form.brand,
      condition: form.condition,
      image: form.image,
      dailyPrice: Number(form.dailyPrice),
      weeklyPrice: Number(form.weeklyPrice),
      deposit: Number(form.deposit),
      totalStock: Number(form.totalStock),
      featured: form.featured,
      isActive: form.isActive,
      specs: textToSpecs(form.specsText),
      included: form.includedText.split('\n').map((line) => line.trim()).filter(Boolean),
      instructions: form.instructions,
    }
    try {
      if (editing) {
        await api.patch(`/admin/products/${editing.id}`, payload)
        toast.success(`${form.name} updated.`)
      } else {
        await api.post('/admin/products', payload)
        toast.success(`${form.name} added to the catalog.`)
      }
      setModalOpen(false)
      load()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const uploadImage = async (event) => {
    const file = event.target.files?.[0]
    if (!file) return
    if (!/^image\/(png|jpe?g|webp)$/.test(file.type)) {
      toast.error('Upload a PNG, JPG or WebP image.')
      return
    }
    setUploading(true)
    try {
      const dataUrl = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = () => reject(new Error('Could not read that file.'))
        reader.readAsDataURL(file)
      })
      const data = await api.post('/admin/uploads', { dataUrl })
      setForm((current) => ({ ...current, image: data.url }))
      toast.success('Image uploaded.')
    } catch (error) {
      toast.error(error.message)
    } finally {
      setUploading(false)
      event.target.value = ''
    }
  }

  const remove = async (product) => {
    if (!window.confirm(`Delete ${product.name}? Products with rental history are archived instead.`))
      return
    try {
      const data = await api.del(`/admin/products/${product.id}`)
      toast.success(data.message)
      load()
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-center gap-2 rounded-2xl border border-navy-100 bg-white p-4 shadow-card">
        <div className="relative min-w-[200px] flex-1">
          <Search
            size={15}
            className="pointer-events-none absolute left-3 top-1/2 -translate-y-1/2 text-navy-400"
          />
          <input
            value={search}
            onChange={(event) => setSearch(event.target.value)}
            placeholder="Search products by name or category"
            className="input py-2 pl-9 text-[13px]"
          />
        </div>
        <button type="button" onClick={openCreate} className="btn-primary btn-sm">
          <Plus size={14} /> Add product
        </button>
      </div>

      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
        <div className="overflow-x-auto">
          <table className="w-full min-w-[860px] text-left text-[12.5px]">
            <thead className="bg-navy-50/80 text-[10.5px] uppercase tracking-wide text-navy-500">
              <tr>
                <th className="px-4 py-3 font-bold">Product</th>
                <th className="px-4 py-3 font-bold">Category</th>
                <th className="px-4 py-3 font-bold">Daily / Weekly</th>
                <th className="px-4 py-3 font-bold">Deposit</th>
                <th className="px-4 py-3 font-bold">Stock</th>
                <th className="px-4 py-3 font-bold">State</th>
                <th className="px-4 py-3 text-right font-bold">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-navy-100">
              {loading ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-navy-500">
                    Loading products…
                  </td>
                </tr>
              ) : filtered.length === 0 ? (
                <tr>
                  <td colSpan={7} className="px-4 py-10 text-center text-navy-500">
                    No products found.
                  </td>
                </tr>
              ) : (
                filtered.map((product) => (
                  <tr key={product.id} className="hover:bg-navy-50/50">
                    <td className="px-4 py-3">
                      <div className="flex items-center gap-2.5">
                        <img
                          src={product.image}
                          alt={product.name}
                          loading="lazy"
                          className="h-10 w-12 rounded-lg object-cover"
                        />
                        <div className="min-w-0">
                          <p className="truncate font-semibold text-navy-900">{product.name}</p>
                          <p className="text-[10.5px] text-navy-400">{product.brand}</p>
                        </div>
                      </div>
                    </td>
                    <td className="px-4 py-3 text-navy-600">{product.category.name}</td>
                    <td className="px-4 py-3 font-semibold text-navy-900">
                      {inr(product.dailyPrice)}
                      <span className="text-navy-400"> / </span>
                      {inr(product.weeklyPrice)}
                    </td>
                    <td className="px-4 py-3 text-navy-600">{inr(product.deposit)}</td>
                    <td className="px-4 py-3 font-semibold text-navy-900">{product.totalStock}</td>
                    <td className="px-4 py-3">
                      <div className="flex flex-col gap-1">
                        <span
                          className={`w-fit rounded-full px-2 py-0.5 text-[10px] font-bold ${
                            product.isActive
                              ? 'bg-mint-50 text-mint-700'
                              : 'bg-navy-100 text-navy-500'
                          }`}
                        >
                          {product.isActive ? 'Active' : 'Archived'}
                        </span>
                        {product.featured && (
                          <span className="w-fit rounded-full bg-amber-50 px-2 py-0.5 text-[10px] font-bold text-amber-700">
                            Featured
                          </span>
                        )}
                      </div>
                    </td>
                    <td className="px-4 py-3">
                      <div className="flex justify-end gap-1.5">
                        <button
                          type="button"
                          onClick={() => openEdit(product)}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-navy-200 text-navy-600 transition hover:border-brand-300 hover:text-brand-700"
                          aria-label={`Edit ${product.name}`}
                        >
                          <Pencil size={13} />
                        </button>
                        <button
                          type="button"
                          onClick={() => remove(product)}
                          className="grid h-8 w-8 place-items-center rounded-lg border border-navy-200 text-navy-500 transition hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                          aria-label={`Delete ${product.name}`}
                        >
                          <Trash2 size={13} />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {modalOpen && (
        <div className="fixed inset-0 z-[90] flex items-start justify-center overflow-y-auto bg-navy-950/45 p-4 backdrop-blur-sm">
          <form
            onSubmit={save}
            className="my-8 w-full max-w-3xl animate-fade-up rounded-2xl border border-navy-100 bg-white p-5 shadow-lift"
          >
            <div className="flex items-start justify-between">
              <div>
                <h2 className="text-lg font-extrabold">
                  {editing ? `Edit ${editing.name}` : 'Add a new product'}
                </h2>
                <p className="mt-0.5 text-[12px] text-navy-500">
                  Prices are in Indian Rupees. Deposit is refundable to the student.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                className="rounded-lg p-1.5 text-navy-400 hover:bg-navy-50 hover:text-navy-700"
                aria-label="Close dialog"
              >
                <X size={18} />
              </button>
            </div>

            <div className="mt-4 grid gap-3 sm:grid-cols-2">
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-name">
                  Product name
                </label>
                <input
                  id="p-name"
                  required
                  value={form.name}
                  onChange={(event) => setForm({ ...form, name: event.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="p-category">
                  Category
                </label>
                <select
                  id="p-category"
                  required
                  value={form.categoryId}
                  onChange={(event) => setForm({ ...form, categoryId: event.target.value })}
                  className="input"
                >
                  <option value="">Select a category</option>
                  {categories.map((category) => (
                    <option key={category.id} value={category.id}>
                      {category.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="p-brand">
                  Brand
                </label>
                <input
                  id="p-brand"
                  value={form.brand}
                  onChange={(event) => setForm({ ...form, brand: event.target.value })}
                  className="input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-tagline">
                  Short tagline
                </label>
                <input
                  id="p-tagline"
                  required
                  value={form.tagline}
                  onChange={(event) => setForm({ ...form, tagline: event.target.value })}
                  className="input"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-description">
                  Description
                </label>
                <textarea
                  id="p-description"
                  required
                  rows={3}
                  value={form.description}
                  onChange={(event) => setForm({ ...form, description: event.target.value })}
                  className="input resize-none"
                />
              </div>
              <div>
                <label className="label" htmlFor="p-daily">
                  Daily rent (₹)
                </label>
                <input
                  id="p-daily"
                  type="number"
                  min="1"
                  required
                  value={form.dailyPrice}
                  onChange={(event) => setForm({ ...form, dailyPrice: event.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="p-weekly">
                  Weekly rent (₹)
                </label>
                <input
                  id="p-weekly"
                  type="number"
                  min="1"
                  required
                  value={form.weeklyPrice}
                  onChange={(event) => setForm({ ...form, weeklyPrice: event.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="p-deposit">
                  Security deposit (₹)
                </label>
                <input
                  id="p-deposit"
                  type="number"
                  min="0"
                  required
                  value={form.deposit}
                  onChange={(event) => setForm({ ...form, deposit: event.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="p-stock">
                  Total stock
                </label>
                <input
                  id="p-stock"
                  type="number"
                  min="0"
                  required
                  value={form.totalStock}
                  onChange={(event) => setForm({ ...form, totalStock: event.target.value })}
                  className="input"
                />
              </div>
              <div>
                <label className="label" htmlFor="p-condition">
                  Condition
                </label>
                <select
                  id="p-condition"
                  value={form.condition}
                  onChange={(event) => setForm({ ...form, condition: event.target.value })}
                  className="input"
                >
                  {['New', 'Like New', 'Excellent', 'Good'].map((option) => (
                    <option key={option} value={option}>
                      {option}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label className="label" htmlFor="p-image">
                  Image path
                </label>
                <input
                  id="p-image"
                  list="image-options"
                  required
                  value={form.image}
                  onChange={(event) => setForm({ ...form, image: event.target.value })}
                  className="input"
                />
                <datalist id="image-options">
                  {IMAGE_OPTIONS.map((option) => (
                    <option key={option} value={option} />
                  ))}
                </datalist>
                <label className="mt-2 flex cursor-pointer items-center justify-center gap-1.5 rounded-lg border border-dashed border-navy-300 px-3 py-2 text-[11.5px] font-semibold text-navy-600 transition hover:border-brand-400 hover:text-brand-700">
                  <ImagePlus size={13} />
                  {uploading ? 'Uploading…' : 'Upload an image (PNG/JPG, max 2 MB)'}
                  <input
                    type="file"
                    accept="image/png,image/jpeg,image/webp"
                    onChange={uploadImage}
                    className="hidden"
                    disabled={uploading}
                  />
                </label>
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-specs">
                  Specifications — one per line as &quot;Label | Value&quot;
                </label>
                <textarea
                  id="p-specs"
                  rows={3}
                  value={form.specsText}
                  onChange={(event) => setForm({ ...form, specsText: event.target.value })}
                  className="input resize-none font-mono text-[12px]"
                  placeholder="Microcontroller | ATmega328P"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-included">
                  What&apos;s in the box — one item per line
                </label>
                <textarea
                  id="p-included"
                  rows={3}
                  value={form.includedText}
                  onChange={(event) => setForm({ ...form, includedText: event.target.value })}
                  className="input resize-none font-mono text-[12px]"
                />
              </div>
              <div className="sm:col-span-2">
                <label className="label" htmlFor="p-instructions">
                  Usage instructions
                </label>
                <textarea
                  id="p-instructions"
                  rows={2}
                  value={form.instructions}
                  onChange={(event) => setForm({ ...form, instructions: event.target.value })}
                  className="input resize-none"
                />
              </div>
              <label className="flex items-center gap-2 rounded-lg bg-navy-50 px-3 py-2 text-[12px] font-semibold text-navy-700">
                <input
                  type="checkbox"
                  checked={form.featured}
                  onChange={(event) => setForm({ ...form, featured: event.target.checked })}
                  className="h-4 w-4 rounded border-navy-300 text-brand-600"
                />
                Show on homepage
              </label>
              <label className="flex items-center gap-2 rounded-lg bg-navy-50 px-3 py-2 text-[12px] font-semibold text-navy-700">
                <input
                  type="checkbox"
                  checked={form.isActive}
                  onChange={(event) => setForm({ ...form, isActive: event.target.checked })}
                  className="h-4 w-4 rounded border-navy-300 text-brand-600"
                />
                Active in catalog
              </label>
            </div>

            <div className="mt-5 flex justify-end gap-2">
              <button type="button" onClick={() => setModalOpen(false)} className="btn-outline btn-sm">
                Cancel
              </button>
              <button type="submit" disabled={saving} className="btn-primary btn-sm">
                {saving ? 'Saving…' : editing ? 'Save changes' : 'Create product'}
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  )
}
