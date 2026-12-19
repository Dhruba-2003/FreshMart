import { Router } from 'express'
import { sendLoginCode, verifyCode, getMe, devAdminLogin } from '../controllers/authController.js'
import { protect } from '../middlewares/authMiddleware.js'

const router = Router()

// Public Auth Endpoints
router.post('/send-code', sendLoginCode)
router.post('/verify-code', verifyCode)
router.post('/dev-admin-login', devAdminLogin)

// Protected User Profile
router.get('/me', protect, getMe)

export default router
