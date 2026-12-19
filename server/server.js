import express from 'express'
import cors from 'cors'
import dotenv from 'dotenv'

import { sequelize } from './models/index.js'
import { ensureDatabaseExists } from './config/database.js'
import authRoutes from './routes/authRoutes.js'
import cartRoutes from './routes/cartRoutes.js'
import productRoutes from './routes/productRoutes.js'
import newsletterRoutes from './routes/newsletterRoutes.js'
import adminRoutes from './routes/adminRoutes.js'
import path from 'node:path'
import { errorHandler } from './middlewares/errorHandler.js'

dotenv.config()

const app = express()
const PORT = process.env.PORT || 5001

// Middlewares
app.use(cors({
  origin: process.env.CLIENT_URL || 'http://localhost:5173',
  credentials: true,
}))
app.use(express.json({ limit: '7mb' }))
app.use(express.urlencoded({ extended: true }))

// Health Check
app.get('/api/health', (req, res) => {
  res.status(200).json({
    status: 'ok',
    platform: 'FreshMart API',
    environment: process.env.NODE_ENV || 'development',
    timestamp: new Date().toISOString(),
  })
})

// Mount API Routes
app.use('/api/auth', authRoutes)
app.use('/api/cart', cartRoutes)
app.use('/api', productRoutes)
app.use('/api/newsletter', newsletterRoutes)
app.use('/api/admin', adminRoutes)
app.use('/uploads', express.static(path.resolve('uploads'), { fallthrough: false, index: false }))

// 404 Route Handler
app.use((req, res) => {
  res.status(404).json({
    success: false,
    message: `API Route not found: ${req.method} ${req.originalUrl}`,
  })
})

// Central Error Handler
app.use(errorHandler)

// Initialize Database & Start Server
async function startServer() {
  try {
    console.log('🔄 Checking MySQL database connection...')
    await ensureDatabaseExists()
    await sequelize.authenticate()
    console.log('✅ MySQL connected successfully via Sequelize ORM!')

    // Synchronize models with MySQL schema
    await sequelize.sync({ alter: true })
    console.log('📦 Database models synchronized successfully.')
  } catch (error) {
    console.warn('\n⚠️  [MySQL Notice]: Unable to connect to MySQL.')
    console.warn(`   Detail: ${error.message}`)
    console.warn('   Ensure MySQL is running and your credentials in server/.env are correct.\n')
  }

  app.listen(PORT, () => {
    console.log(`\n🚀 FreshMart Server is running on: http://localhost:${PORT}`)
    console.log(`📡 Health Check: http://localhost:${PORT}/api/health`)
    console.log(`🔑 Auth Endpoints:`)
    console.log(`   - POST http://localhost:${PORT}/api/auth/send-code`)
    console.log(`   - POST http://localhost:${PORT}/api/auth/verify-code`)
    console.log(`   - GET  http://localhost:${PORT}/api/auth/me`)
    console.log(`🛍️  Catalog Endpoints:`)
    console.log(`   - GET  http://localhost:${PORT}/api/categories`)
    console.log(`   - GET  http://localhost:${PORT}/api/products/best-selling`)
    console.log(`   - GET  http://localhost:${PORT}/api/food-needs\n`)
  })
}

startServer()
