import { Op, fn, col } from 'sequelize'
import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { mkdir, writeFile } from 'node:fs/promises'
import path from 'node:path'
import { Category, Product, FoodNeed, Newsletter, Homepage } from '../models/index.js'
import { CartItem } from '../models/Cart.js'
import { protect } from '../middlewares/authMiddleware.js'
import { DEFAULT_HOME } from '../../shared/homeContent.mjs'

const router = Router()
router.use(protect, (req, res, next) => req.user.role === 'admin' ? next() : res.status(403).json({ message: 'Admin access required.' }))

const resources = {
  products: { model: Product, fields: ['name', 'weight', 'price', 'originalPrice', 'discount', 'imageUrl', 'category', 'stock', 'isBestSeller', 'details'] },
  categories: { model: Category, fields: ['name', 'slug', 'imageUrl'] },
  'food-needs': { model: FoodNeed, fields: ['name', 'slug', 'imageUrl'] },
}

const fail = (message, status = 400) => Object.assign(new Error(message), { status })
const wrap = fn => async (req, res, next) => { try { await fn(req, res) } catch (error) { if (error.status) res.status(error.status); next(error) } }

router.get('/dashboard', wrap(async (req, res) => {
  const today = new Date()
  today.setUTCHours(0, 0, 0, 0)
  const day = 86400000
  const start = new Date(today.getTime() - 6 * day)
  const [groups, categories, foodNeeds, subscribers, recent] = await Promise.all([
    Product.findAll({ attributes: ['category', [fn('COUNT', col('id')), 'count']], group: ['category'], raw: true }),
    Category.count(), FoodNeed.count(), Newsletter.count(),
    Newsletter.findAll({ attributes: ['createdAt'], where: { createdAt: { [Op.gte]: start } }, raw: true }),
  ])
  const categoryCounts = groups.map(row => ({ category: row.category, count: Number(row.count) }))
  const products = categoryCounts.reduce((total, group) => total + group.count, 0)
  const signups = Array.from({ length: 7 }, (_, i) => ({
    date: new Date(start.getTime() + i * day).toISOString().slice(0, 10), count: 0,
  }))
  for (const row of recent) {
    const index = Math.floor((new Date(row.createdAt) - start) / day)
    if (signups[index]) signups[index].count++
  }
  res.json({ data: { products, categories, foodNeeds, subscribers, categoryCounts, signups } })
}))

router.get('/subscribers', wrap(async (req, res) => res.json({ data: await Newsletter.findAll({ order: [['createdAt', 'DESC']] }) })))

router.delete('/subscribers/:id', wrap(async (req, res) => {
  const item = await Newsletter.findByPk(req.params.id)
  if (!item) throw fail('Subscriber not found.', 404)
  await item.destroy()
  res.json({ success: true, message: 'Subscriber deleted successfully.' })
}))

router.get('/homepage', wrap(async (req, res) => { const page = await Homepage.findByPk('home'); res.json({ data: page?.content ?? DEFAULT_HOME }) }))

router.put('/homepage', wrap(async (req, res) => {
  const content = req.body
  if (!content || typeof content !== 'object' || Array.isArray(content) || !content.hero || typeof content.hero !== 'object' || Array.isArray(content.hero) || !['promos', 'testimonials', 'badges', 'features'].every(k => Array.isArray(content[k]) && content[k].length <= 50)) throw fail('Invalid homepage content.')
  const groups = { hero: [content.hero], promos: content.promos, testimonials: content.testimonials, badges: content.badges, features: content.features }
  const shape = { hero: ['eyebrow', 'title', 'description', 'button', 'link', 'imageUrl'], promos: ['title', 'text', 'button', 'link', 'imageUrl'], testimonials: ['name', 'text', 'imageUrl'], badges: ['title', 'subtitle'], features: ['title'] }
  for (const [group, items] of Object.entries(groups)) for (const item of items) {
    if (!item || typeof item !== 'object' || !shape[group].every(key => typeof item[key] === 'string' && item[key].length <= 2000)) throw fail(`Invalid ${group} content.`)
    if ('link' in item && item.link && !/^(#|\/(?!\/)|https?:\/\/)/i.test(item.link)) throw fail('Links must be a site path, hash, or HTTP URL.')
    if ('imageUrl' in item && item.imageUrl && !/^(\/(?!\/)|https?:\/\/)/i.test(item.imageUrl)) throw fail('Images must use a site path or HTTP URL.')
    if (group === 'testimonials' && (!Number.isInteger(Number(item.rating)) || Number(item.rating) < 0 || Number(item.rating) > 5)) throw fail('Ratings must be between 0 and 5.')
  }
  if (JSON.stringify(content).length > 100000) throw fail('Homepage content is too large.')
  await Homepage.upsert({ id: 'home', content }); res.json({ data: content })
}))

router.post('/upload', wrap(async (req, res) => {
  const match = /^data:image\/(png|jpeg|webp);base64,([A-Za-z0-9+/]+={0,2})$/.exec(req.body.image || '')
  if (!match) throw fail('Choose a PNG, JPEG, or WebP image.')
  const data = Buffer.from(match[2], 'base64')
  const valid = match[1] === 'png' ? data.subarray(0, 8).equals(Buffer.from('89504e470d0a1a0a', 'hex')) : match[1] === 'jpeg' ? data.subarray(0, 3).equals(Buffer.from('ffd8ff', 'hex')) : data.subarray(0, 4).toString() === 'RIFF' && data.subarray(8, 12).toString() === 'WEBP'
  if (!valid || data.length > 5 * 1024 * 1024) throw fail('Invalid image or file exceeds 5 MB.')
  const directory = path.resolve('uploads'); await mkdir(directory, { recursive: true })
  const filename = `${randomUUID()}.${match[1] === 'jpeg' ? 'jpg' : match[1]}`
  await writeFile(path.join(directory, filename), data, { flag: 'wx' })
  res.status(201).json({ data: { url: `/uploads/${filename}` } })
}))

router.param('resource', (req, res, next, name) => resources[name] ? next() : res.status(404).json({ message: 'Unknown resource.' }))

router.get('/:resource', wrap(async (req, res) => res.json({ data: await resources[req.params.resource].model.findAll({ order: [['createdAt', 'ASC']] }) })))

function values(req, isNew) {
  const { fields } = resources[req.params.resource]
  const data = Object.fromEntries(fields.filter(k => req.body[k] !== undefined).map(k => [k, req.body[k]]))
  for (const key of ['name', ...(req.params.resource === 'products' ? ['weight', 'price', 'category'] : ['slug'])]) {
    if (typeof data[key] !== 'string' || !data[key].trim()) throw fail(`${key} is required.`)
  }

  if (req.params.resource === 'products') {
    if (!Number.isInteger(Number(data.stock)) || Number(data.stock) < 0) throw fail('Stock must be a non-negative whole number.')
    if (!/^₹?\s*\d+(?:\.\d{1,2})?$/.test(data.price) || (data.originalPrice && !/^₹?\s*\d+(?:\.\d{1,2})?$/.test(data.originalPrice))) throw fail('Enter a valid price in rupees.')
    data.stock = Number(data.stock)
    
    // Normalize price string
    const trimmedPrice = String(data.price).trim()
    data.price = trimmedPrice.startsWith('₹') ? trimmedPrice : `₹${trimmedPrice}`

    // Normalize originalPrice
    if (data.originalPrice && String(data.originalPrice).trim()) {
      const trimmedOrig = String(data.originalPrice).trim()
      data.originalPrice = trimmedOrig.startsWith('₹') ? trimmedOrig : `₹${trimmedOrig}`
    } else {
      data.originalPrice = null
    }

    // Auto-calculate discount if originalPrice is higher and discount is empty
    if (data.originalPrice && !data.discount) {
      const origNum = Number(data.originalPrice.replace(/[^0-9.]/g, ''))
      const priceNum = Number(data.price.replace(/[^0-9.]/g, ''))
      if (origNum > priceNum && origNum > 0) {
        data.discount = `-${Math.round((1 - priceNum / origNum) * 100)}%`
      } else {
        data.discount = null
      }
    } else if (data.discount && String(data.discount).trim()) {
      data.discount = String(data.discount).trim()
    } else {
      data.discount = null
    }

    // Category validation
    data.category = String(data.category).trim()

    // BestSeller boolean
    data.isBestSeller = Boolean(data.isBestSeller)

    // Details format
    if (data.details && typeof data.details === 'object') {
      data.details = {
        description: typeof data.details.description === 'string' ? data.details.description.trim() : '',
        storage: typeof data.details.storage === 'string' ? data.details.storage.trim() : '',
        benefits: Array.isArray(data.details.benefits) ? data.details.benefits.filter(Boolean) : [],
      }
    }
  }

  if (req.params.resource === 'categories' || req.params.resource === 'food-needs') {
    data.slug = String(data.slug).trim().toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/^-|-$/g, '')
  }

  if (data.imageUrl) {
    const trimmed = String(data.imageUrl).trim()
    if (trimmed) {
      if (!/^(\/(?!\/)|https?:\/\/)/i.test(trimmed)) throw fail('Images must use a site path or HTTP URL.')
      data.imageUrl = trimmed
    } else {
      data.imageUrl = null
    }
  } else {
    data.imageUrl = null
  }

  if (isNew) data.id = req.body.id && typeof req.body.id === 'string' && req.body.id.trim() ? req.body.id.trim() : randomUUID()
  return data
}

router.post('/:resource', wrap(async (req, res) => {
  const data = values(req, true)
  if (req.params.resource === 'products') {
    let categoryRecord = await Category.findByPk(data.category)
    if (!categoryRecord) categoryRecord = await Category.findOne({ where: { slug: data.category } })
    if (!categoryRecord) throw fail('Please select a valid category.')
    data.category = categoryRecord.id
  }
  const created = await resources[req.params.resource].model.create(data)
  res.status(201).json({ success: true, data: created })
}))

router.put('/:resource/:id', wrap(async (req, res) => {
  const item = await resources[req.params.resource].model.findByPk(req.params.id)
  if (!item) throw fail('Item not found.', 404)
  const data = values(req, false)
  if (req.params.resource === 'products') {
    let categoryRecord = await Category.findByPk(data.category)
    if (!categoryRecord) categoryRecord = await Category.findOne({ where: { slug: data.category } })
    if (!categoryRecord) throw fail('Please select a valid category.')
    data.category = categoryRecord.id
  }
  await item.update(data)
  res.json({ success: true, data: item })
}))

router.delete('/:resource/:id', wrap(async (req, res) => {
  const item = await resources[req.params.resource].model.findByPk(req.params.id)
  if (!item) throw fail('Item not found.', 404)
  const force = req.query.force === 'true' || req.headers['x-force-delete'] === 'true'

  if (req.params.resource === 'categories') {
    const productCount = await Product.count({ where: { category: item.id } })
    if (productCount > 0) {
      if (force) {
        await Product.update({ category: null }, { where: { category: item.id } })
      } else {
        throw fail('Move products to another category before deleting this category.', 409)
      }
    }
  }

  if (req.params.resource === 'products') {
    const cartCount = await CartItem.count({ where: { productId: item.id } })
    if (cartCount > 0) {
      if (force) {
        await CartItem.destroy({ where: { productId: item.id } })
      } else {
        throw fail('This product is in a cart and cannot be deleted.', 409)
      }
    }
  }

  await item.destroy()
  res.json({ success: true, message: 'Deleted successfully.' })
}))

export default router
