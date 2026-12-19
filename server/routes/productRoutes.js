import { Product, Homepage } from '../models/index.js'
import { Router } from 'express'
import { 
  getCategories, 
  getBestSellingProducts, 
  getFoodNeeds 
} from '../controllers/productController.js'

const router = Router()

router.get('/categories', getCategories)
router.get('/products/best-selling', getBestSellingProducts)
router.get('/products', async (req, res, next) => {
  try { res.json({ success: true, data: await Product.findAll({ order: [['createdAt', 'ASC']] }) }) } catch (error) { next(error) }
})
router.get('/homepage', async (req, res, next) => {
  try { const page = await Homepage.findByPk('home'); res.json({ success: true, data: page?.content ?? null }) } catch (error) { next(error) }
})
router.get('/products/:id', async (req, res, next) => {
  try {
    const product = await Product.findByPk(req.params.id)
    if (!product) return res.status(404).json({ message: 'Product unavailable.' })
    res.json({ data: product })
  } catch (error) { next(error) }
})
router.get('/food-needs', getFoodNeeds)

export default router
