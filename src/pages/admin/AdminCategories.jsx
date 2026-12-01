import { useEffect, useState } from 'react'
import { Pencil, Plus, Trash2 } from 'lucide-react'
import { api } from '../../lib/api'
import { useToast } from '../../context/ToastContext.jsx'

const emptyForm = { name: '', tagline: '', image: '/images/boards.jpg', sortOrder: '10' }

export default function AdminCategories() {
  const toast = useToast()
  const [categories, setCategories] = useState([])
  const [form, setForm] = useState(emptyForm)
  const [editing, setEditing] = useState(null)
  const [saving, setSaving] = useState(false)

  const load = () => {
    api
      .get('/admin/categories')
      .then((data) => setCategories(data.categories))
      .catch((error) => toast.error(error.message))
  }

  useEffect(() => {
    load()
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  const save = async (event) => {
    event.preventDefault()
    setSaving(true)
    const payload = {
      name: form.name,
      tagline: form.tagline,
      image: form.image,
      sortOrder: Number(form.sortOrder),
    }
    try {
      if (editing) {
        await api.patch(`/admin/categories/${editing.id}`, payload)
        toast.success('Category updated.')
      } else {
        await api.post('/admin/categories', payload)
        toast.success('Category created.')
      }
      setForm(emptyForm)
      setEditing(null)
      load()
    } catch (error) {
      toast.error(error.message)
    } finally {
      setSaving(false)
    }
  }

  const remove = async (category) => {
    if (!window.confirm(`Delete the “${category.name}” category?`)) return
    try {
      const data = await api.del(`/admin/categories/${category.id}`)
      toast.success(data.message)
      load()
    } catch (error) {
      toast.error(error.message)
    }
  }

  return (
    <div className="grid gap-5 lg:grid-cols-[1fr_320px] lg:items-start">
      <div className="overflow-hidden rounded-2xl border border-navy-100 bg-white shadow-card">
        <div className="border-b border-navy-100 px-4 py-3">
          <h2 className="text-[14px] font-bold">Catalog categories</h2>
          <p className="text-[11.5px] text-navy-500">
            Categories appear on the homepage and in catalog filters.
          </p>
        </div>
        <ul className="divide-y divide-navy-100">
          {categories.map((category) => (
            <li key={category.id} className="flex items-center gap-3 px-4 py-3">
              <img
                src={category.image}
                alt={category.name}
                className="h-11 w-14 rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-[13px] font-bold text-navy-900">{category.name}</p>
                <p className="line-clamp-1 text-[11px] text-navy-500">{category.tagline}</p>
              </div>
              <span className="rounded-full bg-navy-50 px-2 py-0.5 text-[10.5px] font-bold text-navy-600">
                {category.productCount} products
              </span>
              <div className="flex gap-1.5">
                <button
                  type="button"
                  onClick={() => {
                    setEditing(category)
                    setForm({
                      name: category.name,
                      tagline: category.tagline || '',
                      image: category.image,
                      sortOrder: String(category.order ?? 10),
                    })
                  }}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-navy-200 text-navy-600 hover:border-brand-300 hover:text-brand-700"
                  aria-label={`Edit ${category.name}`}
                >
                  <Pencil size={13} />
                </button>
                <button
                  type="button"
                  onClick={() => remove(category)}
                  className="grid h-8 w-8 place-items-center rounded-lg border border-navy-200 text-navy-500 hover:border-rose-300 hover:bg-rose-50 hover:text-rose-600"
                  aria-label={`Delete ${category.name}`}
                >
                  <Trash2 size={13} />
                </button>
              </div>
            </li>
          ))}
        </ul>
      </div>

      <form
        onSubmit={save}
        className="rounded-2xl border border-navy-100 bg-white p-4 shadow-card lg:sticky lg:top-24"
      >
        <h2 className="flex items-center gap-2 text-[14px] font-bold">
          {editing ? <Pencil size={14} /> : <Plus size={14} />}
          {editing ? 'Edit category' : 'Add category'}
        </h2>
        <div className="mt-3 space-y-3">
          <div>
            <label className="label" htmlFor="c-name">
              Name
            </label>
            <input
              id="c-name"
              required
              value={form.name}
              onChange={(event) => setForm({ ...form, name: event.target.value })}
              className="input"
              placeholder="Display Components"
            />
          </div>
          <div>
            <label className="label" htmlFor="c-tagline">
              Tagline
            </label>
            <textarea
              id="c-tagline"
              rows={2}
              value={form.tagline}
              onChange={(event) => setForm({ ...form, tagline: event.target.value })}
              className="input resize-none"
              placeholder="Seven-segment displays, LCDs and OLED modules."
            />
          </div>
          <div>
            <label className="label" htmlFor="c-image">
              Image path
            </label>
            <select
              id="c-image"
              value={form.image}
              onChange={(event) => setForm({ ...form, image: event.target.value })}
              className="input"
            >
              {[
                '/images/boards.jpg',
                '/images/sensors.jpg',
                '/images/robotics.jpg',
                '/images/motors.jpg',
                '/images/iot.jpg',
                '/images/comm.jpg',
                '/images/power.jpg',
                '/images/kits.jpg',
                '/images/testing.jpg',
              ].map((option) => (
                <option key={option} value={option}>
                  {option.replace('/images/', '').replace('.jpg', '')}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label className="label" htmlFor="c-order">
              Sort order
            </label>
            <input
              id="c-order"
              type="number"
              min="0"
              value={form.sortOrder}
              onChange={(event) => setForm({ ...form, sortOrder: event.target.value })}
              className="input"
            />
          </div>
        </div>
        <div className="mt-4 flex gap-2">
          <button type="submit" disabled={saving} className="btn-primary btn-sm flex-1">
            {saving ? 'Saving…' : editing ? 'Save' : 'Create'}
          </button>
          {editing && (
            <button
              type="button"
              onClick={() => {
                setEditing(null)
                setForm(emptyForm)
              }}
              className="btn-outline btn-sm"
            >
              Cancel
            </button>
          )}
        </div>
      </form>
    </div>
  )
}
