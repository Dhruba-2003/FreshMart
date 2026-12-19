import { Category, Product, FoodNeed } from '../models/index.js'

export async function getCategories(req, res, next) {
  try {
    const categories = await Category.findAll({
      order: [['createdAt', 'ASC']],
    })
    return res.status(200).json({
      success: true,
      count: categories.length,
      data: categories,
    })
  } catch (error) {
    next(error)
  }
}

export async function getBestSellingProducts(req, res, next) {
  try {
    const products = await Product.findAll({
      where: { isBestSeller: true },
      order: [['createdAt', 'ASC']],
    })
    return res.status(200).json({
      success: true,
      count: products.length,
      data: products,
    })
  } catch (error) {
    next(error)
  }
}

export async function getFoodNeeds(req, res, next) {
  try {
    const foodNeeds = await FoodNeed.findAll({
      order: [['createdAt', 'ASC']],
    })
    return res.status(200).json({
      success: true,
      count: foodNeeds.length,
      data: foodNeeds,
    })
  } catch (error) {
    next(error)
  }
}
