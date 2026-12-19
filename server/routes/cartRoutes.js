import { toPaise, freeDeliveryPaise, deliveryFeePaise } from '../../shared/india.mjs'
import { Router } from 'express'
import { randomUUID } from 'node:crypto'
import { sequelize, Product } from '../models/index.js'
import { Cart, CartItem } from '../models/Cart.js'
import { protect } from '../middlewares/authMiddleware.js'

const router = Router()
const cookie = 'freshmart_guest'
const options = {
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  path: '/api/cart',
}
router.use((req, res, next) =>
  req.headers.authorization ? protect(req, res, next) : next(),
)

function totals(items) {
  let subtotal = 0
  let merchandise = 0
  for (const item of items) {
    subtotal += toPaise(item.originalPrice || item.price) * item.quantity
    merchandise += toPaise(item.price) * item.quantity
  }
  const delivery = merchandise && merchandise < freeDeliveryPaise ? deliveryFeePaise : 0
  return {
    subtotal,
    discount: subtotal - merchandise,
    delivery,
    total: merchandise + delivery,
  }
}

function cartRequest(action) {
  return async (req, res, next) => {
    const guestId = req.headers.cookie?.match(
      /(?:^|;\s*)freshmart_guest=([a-f0-9-]{36})(?:;|$)/,
    )?.[1]
    const owner = req.user
      ? 'user-' + req.user.id
      : 'guest-' + (guestId || randomUUID())
    try {
      const data = await sequelize.transaction(
        { isolationLevel: 'READ COMMITTED' },
        async (transaction) => {
          await Cart.findOrCreate({ where: { owner }, transaction })
          const cart = await Cart.findByPk(owner, { transaction, lock: true })
          async function save(productId, quantity, increment, enforceStock = false) {
            const where = { owner, productId }
            const line = await CartItem.findOne({ where, transaction })
            const amount = quantity + (increment ? line?.quantity || 0 : 0)
            const product = await Product.findByPk(productId, { transaction })
            if (enforceStock && amount > 0 && (!product || amount > product.stock))
              throw Object.assign(new Error('Requested quantity exceeds available stock.'), { status: 400 })
            if (amount > 1000000)
              throw Object.assign(new Error('Quantity is too large.'), {
                status: 400,
              })
            if (!amount) await line?.destroy({ transaction })
            else if (line)
              await line.update({ quantity: amount }, { transaction })
            else
              await CartItem.create(
                { ...where, quantity: amount },
                { transaction },
              )
          }
          if (req.user && guestId) {
            const guest = await Cart.findByPk('guest-' + guestId, {
              transaction,
              lock: true,
            })
            if (guest) {
              const lines = await CartItem.findAll({
                where: { owner: guest.owner },
                transaction,
              })
              for (const line of lines)
                await save(line.productId, line.quantity, true)
              if (guest.imported)
                await cart.update({ imported: true }, { transaction })
              await guest.destroy({ transaction })
            }
          }
          if (action === 'import' && !cart.imported) {
            const entries = req.body.items
            if (!Array.isArray(entries))
              throw Object.assign(new Error('Expected cart items.'), {
                status: 400,
              })
            for (const entry of entries) {
              if (
                typeof entry?.id === 'string' &&
                Number.isSafeInteger(entry.quantity) &&
                entry.quantity > 0 &&
                (await Product.findByPk(entry.id, { transaction }))
              )
                await save(entry.id, entry.quantity, true)
            }
            await cart.update({ imported: true }, { transaction })
          }
          if (action === 'clear')
            await CartItem.destroy({ where: { owner }, transaction })
          if (action === 'add' || action === 'set' || action === 'remove') {
            const productId = req.params.id
            const quantity = action === 'remove' ? 0 : req.body.quantity
            if (
              !Number.isSafeInteger(quantity) ||
              quantity < (action === 'add' ? 1 : 0)
            )
              throw Object.assign(new Error('Invalid quantity.'), {
                status: 400,
              })
            if (!(await Product.findByPk(productId, { transaction })))
              throw Object.assign(new Error('Product unavailable.'), {
                status: 404,
              })
            await save(productId, quantity, action === 'add', true)
          }
          const lines = await CartItem.findAll({
            where: { owner },
            include: Product,
            order: [
              ['createdAt', 'ASC'],
              ['productId', 'ASC'],
            ],
            transaction,
          })
          const items = lines
            .filter((line) => Boolean(line.Product))
            .map((line) => ({
              ...line.Product.toJSON(),
              quantity: line.quantity,
            }))
          return { items, totals: totals(items) }
        },
      )
      if (!req.user)
        res.cookie(cookie, owner.slice(6), {
          ...options,
          maxAge: 180 * 86400000,
        })
      else if (guestId) res.clearCookie(cookie, options)
      res.set('Cache-Control', 'no-store').json(data)
    } catch (error) {
      if (error.status) res.status(error.status)
      next(error)
    }
  }
}
router.get('/', cartRequest('read'))
router.post('/import', cartRequest('import'))
router.post('/items/:id', cartRequest('add'))
router.put('/items/:id', cartRequest('set'))
router.delete('/items/:id', cartRequest('remove'))
router.delete('/', cartRequest('clear'))
export default router
