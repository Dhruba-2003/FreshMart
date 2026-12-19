import { LayoutDashboard, Package, Layers, Soup, House, Mail, Store, ShoppingBasket, CircleUserRound, ShieldCheck, Upload, Leaf } from 'lucide-react'
import React, { useEffect, useRef, useState } from 'react'
import { apiRequest } from '../api/client'
import { useAuthStore } from '../store'

const sections = {
  products: 'Products',
  categories: 'Categories',
  'food-needs': 'Food Needs',
  homepage: 'Homepage',
  subscribers: 'Subscribers',
}

const sectionIcons = { products: Package, categories: Layers, 'food-needs': Soup, homepage: House, subscribers: Mail }

function SectionIcon({ section }) {
  const Icon = sectionIcons[section]
  return <Icon size={18} aria-hidden="true" />
}

function OverviewCharts({ data, categories }) {
  if (!data.signups || !data.categoryCounts) return null
  const days = data.signups
  const peak = Math.max(1, ...days.map(day => day.count))
  const total = days.reduce((sum, day) => sum + day.count, 0)
  const names = new Map(categories.map(category => [category.id, category.name]))
  const groups = [...data.categoryCounts].sort((a, b) => b.count - a.count)
  const dateLabel = date => new Date(date + 'T00:00:00Z').toLocaleDateString('en-IN', {
    month: 'short', day: 'numeric', timeZone: 'UTC',
  })

  return (
    <div className="overview-charts">
      <section className="overview-figure">
        <header><h2>Newsletter signups</h2><span>Last 7 days (UTC)</span></header>
        <p className="overview-total"><strong>{total}</strong> new {total === 1 ? 'subscriber' : 'subscribers'}</p>
        <div className="overview-bars" aria-label="Daily newsletter signups">
          {days.map(day => (
            <div key={day.date} className="overview-day">
              <div className="overview-column">
                <span>{day.count}</span>
                <i style={{ height: (day.count / peak * 78) + '%' }} />
              </div>
              <small>{dateLabel(day.date)}</small>
            </div>
          ))}
        </div>
      </section>
      <section className="overview-figure">
        <header><h2>Catalog mix</h2><span>Products by category</span></header>
        {groups.length ? <ul className="overview-ranking">
          {groups.map(group => (
            <li key={group.category ?? ''}>
              <div><span>{names.get(group.category) || group.category || 'Uncategorized'}</span><strong>{group.count}</strong></div>
              <meter min="0" max={data.products} value={group.count} aria-label={(names.get(group.category) || 'Category') + ' share of catalog'} />
            </li>
          ))}
        </ul> : <p className="overview-empty">Add your first product to see the catalog breakdown.</p>}
      </section>
    </div>
  )
}

const emptyProduct = {
  name: '',
  weight: '',
  price: '',
  originalPrice: '',
  discount: '',
  imageUrl: '',
  category: '',
  stock: 100,
  isBestSeller: true,
  details: { description: '', storage: '', benefits: [] },
}

const emptyTaxonomy = {
  name: '',
  slug: '',
  imageUrl: '',
}

function slugify(text) {
  return String(text || '')
    .toLowerCase()
    .trim()
    .replace(/[^\w\s-]/g, '')
    .replace(/[\s_-]+/g, '-')
    .replace(/^-+|-+$/g, '')
}

function ImageInput({ value, onChange }) {
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  async function upload(event) {
    const file = event.target.files[0]
    if (!file) return
    if (file.size > 5 * 1024 * 1024) {
      setError('Image must be at most 5 MB.')
      return
    }
    setBusy(true)
    setError('')
    try {
      const image = await new Promise((resolve, reject) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.onerror = reject
        reader.readAsDataURL(file)
      })
      const res = await apiRequest('/admin/upload', {
        method: 'POST',
        body: JSON.stringify({ image }),
      })
      onChange(res.data.url)
    } catch (e) {
      setError(e.message || 'Upload failed.')
    } finally {
      setBusy(false)
      event.target.value = ''
    }
  }

  return (
    <div className="admin-field-group">
      <label>Item Image</label>
      <div className="admin-image-upload-card">
        {value ? (
          <img src={value} alt="Preview" onError={(e) => { e.currentTarget.style.display = 'none' }} />
        ) : (
          <div style={{ width: 72, height: 72, background: '#e2e8f0', borderRadius: 8, display: 'flex', alignItems: 'center', justifyContent: 'center', color: '#94a3b8', fontSize: 11, fontWeight: 700 }}>
            No Image
          </div>
        )}
        <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: 6 }}>
          <input
            type="text"
            placeholder="/assets/products/... or https://..."
            value={value || ''}
            onChange={(e) => onChange(e.target.value)}
          />
          <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
            <label style={{ cursor: 'pointer', fontSize: 12, color: '#007025', fontWeight: 700 }}>
              <Upload size={15} /> {busy ? 'Uploading...' : 'Upload Image File'}
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp"
                style={{ display: 'none' }}
                onChange={upload}
                disabled={busy}
              />
            </label>
            {value && (
              <button
                type="button"
                onClick={() => onChange('')}
                style={{ background: 'none', border: 0, color: '#dc2626', fontSize: 11, cursor: 'pointer', fontWeight: 700 }}
              >
                Clear
              </button>
            )}
          </div>
          {error && <span style={{ color: '#dc2626', fontSize: 11, fontWeight: 600 }}>{error}</span>}
        </div>
      </div>
    </div>
  )
}

function CatalogForm({ section, item, categories, onSave, onCancel }) {
  const [form, setForm] = useState(() => {
    if (section === 'products') {
      const details = item?.details
        ? typeof item.details === 'string'
          ? (() => { try { return JSON.parse(item.details) } catch { return {} } })()
          : item.details
        : {}
      return {
        ...emptyProduct,
        ...item,
        details: {
          description: details.description || '',
          storage: details.storage || '',
          benefits: Array.isArray(details.benefits) ? details.benefits : [],
        },
      }
    }
    return { ...emptyTaxonomy, ...item }
  })

  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)
  const isEditing = Boolean(item?.id)

  const set = (key, value) => setForm((prev) => ({ ...prev, [key]: value }))

  // Auto-fill discount helper if original price entered
  function handlePriceChange(field, val) {
    setForm((prev) => {
      const updated = { ...prev, [field]: val }
      const p = Number(String(updated.price || '').replace(/[^0-9.]/g, ''))
      const orig = Number(String(updated.originalPrice || '').replace(/[^0-9.]/g, ''))
      if (orig > p && p > 0 && !prev.discountManual) {
        updated.discount = `-${Math.round((1 - p / orig) * 100)}%`
      }
      return updated
    })
  }

  async function submit(e) {
    e.preventDefault()
    if (section === 'products' && (!form.category || !form.category.trim())) {
      setError('Category is required. Please select a category for this product.')
      return
    }
    setBusy(true)
    setError('')
    try {
      await onSave(form)
    } catch (err) {
      setError(err.message || 'Failed to save item.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form className="admin-panel admin-form" onSubmit={submit}>
      <h2>{isEditing ? 'Edit' : 'Add New'} {section === 'products' ? 'Product' : section === 'categories' ? 'Category' : 'Food Need'}</h2>

      {error && <div className="admin-error" role="alert"><span>{error}</span></div>}

      <div className="admin-fields-grid">
        <div className="admin-field-group">
          <label>Name *</label>
          <input
            type="text"
            required
            value={form.name || ''}
            onChange={(e) => {
              const name = e.target.value
              set('name', name)
              if (!isEditing && (section === 'categories' || section === 'food-needs')) {
                set('slug', slugify(name))
              }
            }}
            placeholder="e.g. Fresh Bananas"
          />
        </div>

        {section === 'products' ? (
          <>
            <div className="admin-field-group">
              <label>Category * <span style={{ color: '#007025', fontWeight: 600 }}>(Required)</span></label>
              <select
                required
                value={form.category || ''}
                onChange={(e) => set('category', e.target.value)}
              >
                <option value="" disabled>-- Select a Category (Required) --</option>
                {categories.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.name}
                  </option>
                ))}
              </select>
              {!categories.length && (
                <p style={{ color: '#dc2626', fontSize: 11, marginTop: 4 }}>
                  No categories found. Please create a category first.
                </p>
              )}
            </div>

            <div className="admin-field-group">
              <label>Weight / Unit *</label>
              <input
                type="text"
                required
                value={form.weight || ''}
                onChange={(e) => set('weight', e.target.value)}
                placeholder="e.g. 1 kg, 500 g, 12 pcs, 1 L"
              />
            </div>

            <div className="admin-field-group">
              <label>Price *</label>
              <input
                type="text"
                required
                value={form.price || ''}
                onChange={(e) => handlePriceChange('price', e.target.value)}
                placeholder="e.g. ₹48 or 48"
              />
            </div>

            <div className="admin-field-group">
              <label>Original Price (Optional)</label>
              <input
                type="text"
                value={form.originalPrice || ''}
                onChange={(e) => handlePriceChange('originalPrice', e.target.value)}
                placeholder="e.g. ₹60 (shows as strikethrough)"
              />
            </div>

            <div className="admin-field-group">
              <label>Discount Tag (Optional)</label>
              <input
                type="text"
                value={form.discount || ''}
                onChange={(e) => {
                  set('discount', e.target.value)
                  set('discountManual', true)
                }}
                placeholder="e.g. -20%"
              />
            </div>

            <div className="admin-field-group">
              <label>Stock Quantity *</label>
              <input
                type="number"
                min="0"
                required
                value={form.stock ?? 100}
                onChange={(e) => set('stock', Math.max(0, parseInt(e.target.value, 10) || 0))}
              />
            </div>

            <div className="admin-field-group" style={{ gridColumn: '1 / -1' }}>
              <label className="admin-check-label">
                <input
                  type="checkbox"
                  checked={!!form.isBestSeller}
                  onChange={(e) => set('isBestSeller', e.target.checked)}
                />
                <span>Featured in "Best Selling Products" section on Storefront</span>
              </label>
            </div>

            <div className="admin-field-group" style={{ gridColumn: '1 / -1' }}>
              <label>Description (Optional)</label>
              <textarea
                value={form.details?.description || ''}
                onChange={(e) => set('details', { ...form.details, description: e.target.value })}
                placeholder="Describe freshness, origin, taste, or recipe suggestions..."
              />
            </div>

            <div className="admin-field-group">
              <label>Storage Instructions (Optional)</label>
              <input
                type="text"
                value={form.details?.storage || ''}
                onChange={(e) => set('details', { ...form.details, storage: e.target.value })}
                placeholder="e.g. Keep refrigerated, or store at room temperature."
              />
            </div>

            <div className="admin-field-group">
              <label>Key Benefits (One per line)</label>
              <textarea
                value={(form.details?.benefits || []).join('\n')}
                onChange={(e) =>
                  set('details', {
                    ...form.details,
                    benefits: e.target.value.split('\n'),
                  })
                }
                placeholder="Naturally sweet&#10;High in potassium&#10;Farm fresh"
              />
            </div>
          </>
        ) : (
          <div className="admin-field-group">
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <label>Slug (URL identifier) *</label>
              <button
                type="button"
                onClick={() => set('slug', slugify(form.name))}
                style={{ background: 'none', border: 0, color: '#007025', fontSize: 11, cursor: 'pointer', fontWeight: 700 }}
              >
                Auto-generate
              </button>
            </div>
            <input
              type="text"
              required
              value={form.slug || ''}
              onChange={(e) => set('slug', slugify(e.target.value))}
              placeholder="e.g. fresh-fruits"
            />
          </div>
        )}

        <div style={{ gridColumn: '1 / -1' }}>
          <ImageInput value={form.imageUrl} onChange={(url) => set('imageUrl', url)} />
        </div>
      </div>

      <div className="admin-form-actions">
        <button type="submit" className="admin-btn-primary" disabled={busy}>
          {busy ? 'Saving...' : isEditing ? 'Update Item' : 'Create Item'}
        </button>
        <button type="button" className="admin-btn-secondary" onClick={onCancel} disabled={busy}>
          Cancel
        </button>
      </div>
    </form>
  )
}

function HomeEditor({ content, save }) {
  const [draft, setDraft] = useState(content)
  const [error, setError] = useState('')
  const [busy, setBusy] = useState(false)

  function update(group, index, key, value) {
    setDraft((old) =>
      group === 'hero'
        ? { ...old, hero: { ...old.hero, [key]: value } }
        : {
            ...old,
            [group]: old[group].map((item, i) =>
              i === index ? { ...item, [key]: value } : item
            ),
          }
    )
  }

  const fields = {
    hero: ['eyebrow', 'title', 'description', 'button', 'link', 'imageUrl'],
    promos: ['title', 'text', 'button', 'link', 'imageUrl'],
    badges: ['title', 'subtitle'],
    features: ['title'],
    testimonials: ['name', 'text', 'rating', 'imageUrl'],
  }

  async function submit(e) {
    e.preventDefault()
    setBusy(true)
    setError('')
    try {
      await save(draft)
    } catch (err) {
      setError(err.message || 'Failed to save homepage.')
    } finally {
      setBusy(false)
    }
  }

  return (
    <form onSubmit={submit} style={{ display: 'grid', gap: 24 }}>
      <p style={{ fontSize: 13, color: '#64748b' }}>
        Customize headings, banners, promotional links, and customer testimonials displayed on the storefront.
      </p>

      {error && <div className="admin-error" role="alert"><span>{error}</span></div>}

      {Object.entries(fields).map(([group, keys]) => (
        <section key={group} className="admin-panel">
          <h2 style={{ fontSize: 18, fontWeight: 800, textTransform: 'capitalize', marginBottom: 16 }}>
            {group}
          </h2>
          {(group === 'hero' ? [draft.hero] : draft[group] || []).map((item, index) => (
            <div
              key={index}
              style={{
                padding: '16px 0',
                borderTop: index > 0 ? '1px solid #e2e8f0' : 'none',
                display: 'grid',
                gap: 12,
              }}
            >
              <div className="admin-fields-grid">
                {keys.map((key) => (
                  <div key={key} className="admin-field-group">
                    <label style={{ textTransform: 'capitalize' }}>{key}</label>
                    {key === 'description' || key === 'text' ? (
                      <textarea
                        value={item[key] || ''}
                        onChange={(e) => update(group, index, key, e.target.value)}
                      />
                    ) : key === 'rating' ? (
                      <input
                        type="number"
                        min="0"
                        max="5"
                        value={item[key] ?? 5}
                        onChange={(e) => update(group, index, key, Number(e.target.value))}
                      />
                    ) : (
                      <input
                        type="text"
                        value={item[key] || ''}
                        onChange={(e) => update(group, index, key, e.target.value)}
                      />
                    )}
                  </div>
                ))}
              </div>
              {group !== 'hero' && (
                <div style={{ textAlign: 'right' }}>
                  <button
                    type="button"
                    className="admin-action-btn admin-action-delete"
                    onClick={() =>
                      setDraft((old) => ({
                        ...old,
                        [group]: old[group].filter((_, i) => i !== index),
                      }))
                    }
                  >
                    Remove {group.slice(0, -1)}
                  </button>
                </div>
              )}
            </div>
          ))}

          {group !== 'hero' && (
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ marginTop: 12 }}
              onClick={() =>
                setDraft((old) => ({
                  ...old,
                  [group]: [
                    ...(old[group] || []),
                    Object.fromEntries(keys.map((k) => [k, k === 'rating' ? 5 : ''])),
                  ],
                }))
              }
            >
              + Add {group === 'testimonials' ? 'Testimonial' : group.slice(0, -1)}
            </button>
          )}
        </section>
      ))}

      <button type="submit" className="admin-btn-primary" style={{ justifySelf: 'start' }} disabled={busy}>
        {busy ? 'Saving Homepage...' : 'Save Homepage Changes'}
      </button>
    </form>
  )
}

export default function Admin() {
  const { user, isLoading, logout, devAdminLogin } = useAuthStore()
  const [section, setSection] = useState('dashboard')
  const [data, setData] = useState(null)
  const [categories, setCategories] = useState([])
  const [editing, setEditing] = useState(null)
  const [notice, setNotice] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(true)

  // Search & filter states
  const [searchTerm, setSearchTerm] = useState('')
  const [categoryFilter, setCategoryFilter] = useState('')

  const requestId = useRef(0)
  const activeSection = useRef(section)

  async function load(which = section) {
    if (which !== activeSection.current) return
    const id = ++requestId.current
    setLoading(true)
    setError('')
    try {
      const [res, cats] = await Promise.all([
        apiRequest('/admin/' + which),
        apiRequest('/admin/categories'),
      ])
      if (id !== requestId.current || which !== activeSection.current) return

      const listSection = ['products', 'categories', 'food-needs', 'subscribers'].includes(which)
      const valid = listSection
        ? Array.isArray(res.data)
        : res.data && typeof res.data === 'object' && !Array.isArray(res.data)

      if (!valid || !Array.isArray(cats.data)) {
        throw new Error('Unexpected server response format.')
      }

      setData(res.data)
      setCategories(cats.data)
    } catch (err) {
      if (id !== requestId.current || which !== activeSection.current) return
      setData(null)
      setError(err.message || 'Failed to load data.')
    } finally {
      if (id === requestId.current && which === activeSection.current) {
        setLoading(false)
      }
    }
  }

  useEffect(() => {
    if (user?.role === 'admin') {
      setEditing(null)
      setSearchTerm('')
      setCategoryFilter('')
      load(section)
    }
    return () => {
      requestId.current += 1
    }
  }, [section, user?.role])

  if (isLoading) {
    return <main className="admin-access"><div className="admin-access-card"><p>Verifying admin session...</p></div></main>
  }

  if (user?.role !== 'admin') {
    return (
      <main className="admin-access">
        <div className="admin-access-card">
          <ShieldCheck size={36} className="admin-access-icon" />
          <h1>FreshMart Admin Portal</h1>
          <p>
            You must be signed in with an administrator account to view and manage inventory, categories, and storefront content.
          </p>
          <div style={{ display: 'flex', flexDirection: 'column', gap: 10 }}>
            <button
              type="button"
              className="admin-btn-primary"
              style={{ justifyContent: 'center' }}
              onClick={async () => {
                try {
                  await devAdminLogin()
                  load('dashboard')
                } catch {
                  window.location.hash = 'login'
                }
              }}
            >
              Sign In as Admin (admin@freshmart.com)
            </button>
            <a
              href="#login"
              style={{ fontSize: 13, color: '#007025', fontWeight: 700, textDecoration: 'none', padding: '6px' }}
            >
              Sign In with Another Email
            </a>
            <a
              href="#"
              style={{ fontSize: 12, color: '#64748b', textDecoration: 'none' }}
            >
              ← Back to Storefront
            </a>
          </div>
        </div>
      </main>
    )
  }

  async function handleSave(form) {
    const isEditing = Boolean(editing?.id)
    const url = '/admin/' + section + (isEditing ? '/' + encodeURIComponent(editing.id) : '')
    await apiRequest(url, {
      method: isEditing ? 'PUT' : 'POST',
      body: JSON.stringify(form),
    })
    setEditing(null)
    setNotice(`${form.name || 'Item'} saved successfully!`)
    await load()
  }

  async function handleRemove(item) {
    const confirmText = `Are you sure you want to delete "${item.name || item.email || 'this item'}"?`
    if (!window.confirm(confirmText)) return

    try {
      await apiRequest('/admin/' + section + '/' + encodeURIComponent(item.id), {
        method: 'DELETE',
      })
      setNotice(`"${item.name || item.email || 'Item'}" deleted successfully!`)
      await load()
    } catch (err) {
      // If 409 conflict occurs (e.g. product is in cart, or category has products)
      if (err.status === 409) {
        const forceDeleteConfirm = window.confirm(
          `${err.message}\n\nDo you want to FORCE delete this item anyway? (It will be removed from carts or unassigned from products automatically).`
        )
        if (forceDeleteConfirm) {
          try {
            await apiRequest(
              '/admin/' + section + '/' + encodeURIComponent(item.id) + '?force=true',
              { method: 'DELETE' }
            )
            setNotice(`"${item.name || 'Item'}" force-deleted successfully!`)
            await load()
          } catch (forceErr) {
            setError(forceErr.message || 'Force delete failed.')
          }
          return
        }
      }
      setError(err.message || 'Failed to delete item.')
    }
  }

  // Filter items in list
  const filteredData = Array.isArray(data)
    ? data.filter((item) => {
        const matchesSearch =
          !searchTerm ||
          (item.name && item.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.slug && item.slug.toLowerCase().includes(searchTerm.toLowerCase())) ||
          (item.email && item.email.toLowerCase().includes(searchTerm.toLowerCase()))
        const matchesCategory =
          !categoryFilter || item.category === categoryFilter
        return matchesSearch && matchesCategory
      })
    : []

  return (
    <div className="admin-shell">
      {/* Sidebar Navigation */}
      <aside className="admin-sidebar">
        <div>
          <a href="#" className="admin-brand">
            <Leaf size={25} aria-hidden="true" /> FreshMart <span>Admin</span>
          </a>
          <nav aria-label="Admin Navigation">
            <button
              type="button"
              className={section === 'dashboard' ? 'active' : ''}
              onClick={() => {
                activeSection.current = 'dashboard'
                setSection('dashboard')
                setNotice('')
              }}
            >
              <LayoutDashboard size={18} aria-hidden="true" /> Dashboard
            </button>
            {Object.entries(sections).map(([key, label]) => (
              <button
                type="button"
                key={key}
                className={section === key ? 'active' : ''}
                onClick={() => {
                  activeSection.current = key
                  setSection(key)
                  setNotice('')
                  setEditing(null)
                }}
              >
                <SectionIcon section={key} /> {label}
              </button>
            ))}
          </nav>
        </div>

        <div className="admin-sidebar-footer">
          <a href="#"><Store size={16} /> View storefront</a>
          <a href="#shop"><ShoppingBasket size={16} /> Browse catalog</a>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="admin-main">
        <header className={section === 'dashboard' ? 'admin-overview-header' : undefined}>
          <div>
            
            <h1>{section === 'dashboard' ? 'Store overview' : sections[section]}</h1>
          </div>
          <div className="admin-user-pill">
            <CircleUserRound size={17} /><span>{user.email}</span>
            <button type="button" onClick={() => logout()} title="Sign out">
              Log out
            </button>
          </div>
        </header>

        {notice && (
          <div role="status" className="admin-notice">
            <span>✅ {notice}</span>
            <button
              type="button"
              onClick={() => setNotice('')}
              style={{ background: 'none', border: 0, cursor: 'pointer', fontWeight: 800, color: '#0d632b' }}
            >
              ✕
            </button>
          </div>
        )}

        {error && (
          <div role="alert" className="admin-error">
            <span>⚠️ {error}</span>
            <button
              type="button"
              className="admin-btn-secondary"
              style={{ padding: '4px 10px', fontSize: 12 }}
              onClick={() => load()}
            >
              Retry
            </button>
          </div>
        )}

        {loading ? (
          <p style={{ color: '#64748b', fontSize: 14 }}>Loading {section} data...</p>
        ) : (
          data && (
            <>
              {/* SECTION: DASHBOARD */}
              {section === 'dashboard' && (
                <div>
                  <div className="admin-stats">
                    <div className="admin-stat-card">
                      <div className="admin-stat-header">
                        <span>Total Products</span>
                        <SectionIcon section="products" />
                      </div>
                      <strong>{data.products}</strong>
                      <button
                        type="button"
                        className="admin-stat-action"
                        onClick={() => {
                          activeSection.current = 'products'
                          setSection('products')
                          setEditing({})
                        }}
                      >
                        + Add Product
                      </button>
                    </div>

                    <div className="admin-stat-card">
                      <div className="admin-stat-header">
                        <span>Categories</span>
                        <SectionIcon section="categories" />
                      </div>
                      <strong>{data.categories}</strong>
                      <button
                        type="button"
                        className="admin-stat-action"
                        onClick={() => {
                          activeSection.current = 'categories'
                          setSection('categories')
                          setEditing({})
                        }}
                      >
                        + Add Category
                      </button>
                    </div>

                    <div className="admin-stat-card">
                      <div className="admin-stat-header">
                        <span>Food Needs</span>
                        <SectionIcon section="food-needs" />
                      </div>
                      <strong>{data.foodNeeds}</strong>
                      <button
                        type="button"
                        className="admin-stat-action"
                        onClick={() => {
                          activeSection.current = 'food-needs'
                          setSection('food-needs')
                          setEditing({})
                        }}
                      >
                        + Add Food Need
                      </button>
                    </div>

                    <div className="admin-stat-card">
                      <div className="admin-stat-header">
                        <span>Subscribers</span>
                        <SectionIcon section="subscribers" />
                      </div>
                      <strong>{data.subscribers}</strong>
                      <button
                        type="button"
                        className="admin-stat-action"
                        onClick={() => {
                          activeSection.current = 'subscribers'
                          setSection('subscribers')
                        }}
                      >
                        View List
                      </button>
                    </div>
                  </div>

                  <OverviewCharts data={data} categories={categories} />
                  <div className="admin-panel admin-guide">
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 16 }}>
                      <h2 style={{ fontSize: 16, fontWeight: 800, margin: 0 }}>Store guide</h2>
                    </div>
                    <div style={{ fontSize: 13, color: '#475569', lineHeight: 1.6, display: 'grid', gap: 10 }}>
                      <p>
                        <strong>Products:</strong> Manage inventory, adjust prices, assign categories, and toggle Best Seller status on the storefront.
                      </p>
                      <p>
                        <strong>Deleting Items:</strong> If a product is in a customer's cart or a category contains products, you'll be asked to confirm before deleting it.
                      </p>
                      <p>
                        <strong>Homepage Content:</strong> Update promotional banners, hero callouts, and customer reviews instantly.
                      </p>
                    </div>
                  </div>
                </div>
              )}

              {/* SECTION: HOMEPAGE */}
              {section === 'homepage' && (
                <HomeEditor
                  key="homepage"
                  content={data}
                  save={async (value) => {
                    await apiRequest('/admin/homepage', {
                      method: 'PUT',
                      body: JSON.stringify(value),
                    })
                    setNotice('Homepage updated and published successfully!')
                  }}
                />
              )}

              {/* SECTION: SUBSCRIBERS */}
              {section === 'subscribers' && (
                <div className="admin-panel">
                  <div className="admin-toolbar">
                    <p style={{ margin: 0, fontWeight: 700, fontSize: 14 }}>
                      {data.length} Newsletter Subscribers
                    </p>
                  </div>
                  <div className="admin-table">
                    <table>
                      <thead>
                        <tr>
                          <th>Email Address</th>
                          <th>Subscribed Date</th>
                          <th>Actions</th>
                        </tr>
                      </thead>
                      <tbody>
                        {data.map((row) => (
                          <tr key={row.id}>
                            <td style={{ fontWeight: 600 }}>{row.email}</td>
                            <td>{new Date(row.createdAt).toLocaleDateString()}</td>
                            <td>
                              <button
                                type="button"
                                className="admin-action-btn admin-action-delete"
                                onClick={() => handleRemove(row)}
                              >
                                Delete
                              </button>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                    {!data.length && <p style={{ padding: 20, textAlign: 'center', color: '#94a3b8' }}>No subscribers yet.</p>}
                  </div>
                </div>
              )}

              {/* SECTIONS: PRODUCTS, CATEGORIES, FOOD NEEDS */}
              {['products', 'categories', 'food-needs'].includes(section) && (
                <>
                  {editing !== null ? (
                    <CatalogForm
                      key={editing.id || 'new'}
                      section={section}
                      item={editing}
                      categories={categories}
                      onSave={handleSave}
                      onCancel={() => setEditing(null)}
                    />
                  ) : (
                    <>
                      {/* Search & Actions Toolbar */}
                      <div className="admin-toolbar">
                        <div className="admin-search-box">
                          <input
                            type="text"
                            placeholder={`Search ${sections[section].toLowerCase()}...`}
                            value={searchTerm}
                            onChange={(e) => setSearchTerm(e.target.value)}
                          />
                          {section === 'products' && (
                            <select
                              className="admin-filter-select"
                              value={categoryFilter}
                              onChange={(e) => setCategoryFilter(e.target.value)}
                            >
                              <option value="">All Categories</option>
                              {categories.map((c) => (
                                <option key={c.id} value={c.id}>
                                  {c.name}
                                </option>
                              ))}
                            </select>
                          )}
                        </div>

                        <button
                          type="button"
                          className="admin-btn-primary"
                          onClick={() => setEditing({})}
                        >
                          + Add {section === 'products' ? 'Product' : section === 'categories' ? 'Category' : 'Food Need'}
                        </button>
                      </div>

                      {/* Items Table */}
                      <div className="admin-panel admin-table">
                        <table>
                          <thead>
                            <tr>
                              <th>Preview</th>
                              <th>Name</th>
                              {section === 'products' ? (
                                <>
                                  <th>Category</th>
                                  <th>Price</th>
                                  <th>Stock</th>
                                  <th>Status</th>
                                </>
                              ) : (
                                <th>Slug Identifier</th>
                              )}
                              <th>Actions</th>
                            </tr>
                          </thead>
                          <tbody>
                            {filteredData.map((item) => {
                              const cat = categories.find((c) => c.id === item.category)
                              return (
                                <tr key={item.id}>
                                  <td style={{ width: 60 }}>
                                    <img
                                      src={item.imageUrl || '/assets/products/fresh-bananas@2x.png'}
                                      alt={item.name}
                                      className="admin-item-thumb"
                                      onError={(e) => {
                                        e.currentTarget.src = '/assets/products/fresh-bananas@2x.png'
                                      }}
                                    />
                                  </td>
                                  <td>
                                    <strong style={{ display: 'block', color: '#0f172a' }}>{item.name}</strong>
                                    {item.weight && (
                                      <small style={{ color: '#64748b' }}>{item.weight}</small>
                                    )}
                                  </td>

                                  {section === 'products' ? (
                                    <>
                                      <td>
                                        <span className="admin-badge admin-badge-cat">
                                          {cat ? cat.name : item.category || 'None'}
                                        </span>
                                      </td>
                                      <td>
                                        <b style={{ color: '#0f172a' }}>{item.price}</b>
                                        {item.originalPrice && (
                                          <del style={{ color: '#94a3b8', fontSize: 11, marginLeft: 6 }}>
                                            {item.originalPrice}
                                          </del>
                                        )}
                                        {item.discount && (
                                          <span style={{ fontSize: 10, color: '#007025', fontWeight: 800, marginLeft: 4 }}>
                                            {item.discount}
                                          </span>
                                        )}
                                      </td>
                                      <td>
                                        <span
                                          className={`admin-badge ${
                                            item.stock <= 0
                                              ? 'admin-badge-outstock'
                                              : item.stock < 15
                                              ? 'admin-badge-lowstock'
                                              : 'admin-badge-instock'
                                          }`}
                                        >
                                          {item.stock <= 0 ? 'Out of stock' : `${item.stock} in stock`}
                                        </span>
                                      </td>
                                      <td>
                                        {item.isBestSeller ? (
                                          <span className="admin-badge admin-badge-best">⭐ Best Seller</span>
                                        ) : (
                                          <span style={{ color: '#94a3b8', fontSize: 12 }}>Standard</span>
                                        )}
                                      </td>
                                    </>
                                  ) : (
                                    <td>
                                      <code style={{ background: '#f1f5f9', padding: '2px 6px', borderRadius: 4, fontSize: 12 }}>
                                        {item.slug}
                                      </code>
                                    </td>
                                  )}

                                  <td>
                                    <button
                                      type="button"
                                      className="admin-action-btn admin-action-edit"
                                      onClick={() => setEditing(item)}
                                    >
                                      Edit
                                    </button>
                                    <button
                                      type="button"
                                      className="admin-action-btn admin-action-delete"
                                      onClick={() => handleRemove(item)}
                                    >
                                      Delete
                                    </button>
                                  </td>
                                </tr>
                              )
                            })}
                          </tbody>
                        </table>
                        {!filteredData.length && (
                          <p style={{ padding: 32, textAlign: 'center', color: '#94a3b8' }}>
                            {searchTerm || categoryFilter ? 'No items match your filter.' : 'No items yet. Click "+ Add" above to create one.'}
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </>
              )}
            </>
          )
        )}
      </main>
    </div>
  )
}
