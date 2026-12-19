import jwt from 'jsonwebtoken'
import { Op } from 'sequelize'
import { User, AuthCode } from '../models/index.js'
import { generateOtp } from '../utils/generateOtp.js'
import { sendOtpEmail } from '../utils/mailer.js'

/**
 * Step 1: Send 6-digit verification code to email
 * Route: POST /api/auth/send-code
 */
export async function sendLoginCode(req, res, next) {
  try {
    const { email } = req.body

    if (!email || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        message: 'Please provide a valid email address.',
      })
    }

    const cleanEmail = email.toLowerCase().trim()

    // 1. Rate-limit check: Prevent spamming within 60 seconds
    const recentCode = await AuthCode.findOne({
      where: {
        email: cleanEmail,
        createdAt: {
          [Op.gt]: new Date(Date.now() - 60 * 1000), // created in last 60s
        },
      },
    })

    if (recentCode) {
      return res.status(429).json({
        success: false,
        message: 'A verification code was recently sent. Please wait 60 seconds before requesting a new one.',
      })
    }

    // 2. Generate 6-digit numeric OTP
    const code = generateOtp()
    const expiresAt = new Date(Date.now() + 10 * 60 * 1000) // 10 minutes expiry

    // 3. Invalidate previous unused codes for this email
    await AuthCode.update(
      { isUsed: true },
      { where: { email: cleanEmail, isUsed: false } }
    )

    // 4. Save new AuthCode to database
    await AuthCode.create({
      email: cleanEmail,
      code,
      expiresAt,
      isUsed: false,
    })

    // 5. Send Email via SMTP Transporter
    const mailResult = await sendOtpEmail(cleanEmail, code)

    return res.status(200).json({
      success: true,
      message: 'Verification code sent to your email successfully.',
      expiresIn: '10 minutes',
      deliveryMode: mailResult.mode,
      ...(process.env.NODE_ENV !== 'production' ? { devCode: code } : {}),
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Step 2: Verify 6-digit code and authenticate user
 * Route: POST /api/auth/verify-code
 */
export async function verifyCode(req, res, next) {
  try {
    const { email, code } = req.body

    if (!email || !code) {
      return res.status(400).json({
        success: false,
        message: 'Both email and 6-digit verification code are required.',
      })
    }

    const cleanEmail = email.toLowerCase().trim()
    const cleanCode = code.toString().trim()

    // 1. Find matching active AuthCode
    const authRecord = await AuthCode.findOne({
      where: {
        email: cleanEmail,
        code: cleanCode,
        isUsed: false,
        expiresAt: {
          [Op.gt]: new Date(), // not expired
        },
      },
      order: [['createdAt', 'DESC']],
    })

    if (!authRecord) {
      return res.status(400).json({
        success: false,
        message: 'Invalid or expired verification code. Please request a new one.',
      })
    }

    // 2. Mark code as used
    await authRecord.update({ isUsed: true })

    // 3. Find or create the user in MySQL
    const isAdminEmail = 
      cleanEmail === 'admin@freshmart.com' || 
      cleanEmail.startsWith('admin@') || 
      (process.env.ADMIN_EMAIL && cleanEmail === process.env.ADMIN_EMAIL.toLowerCase().trim())
    const defaultRole = isAdminEmail ? 'admin' : 'customer'

    const [user, created] = await User.findOrCreate({
      where: { email: cleanEmail },
      defaults: {
        email: cleanEmail,
        role: defaultRole,
        isVerified: true,
      },
    })

    if (!created && isAdminEmail && user.role !== 'admin') {
      await user.update({ role: 'admin' })
    }

    // 4. Generate signed JWT token
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      }
    )

    return res.status(200).json({
      success: true,
      message: created ? 'Account created and verified successfully!' : 'Login successful!',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified,
      },
    })
  } catch (error) {
    next(error)
  }
}

/**
 * Step 3: Get current authenticated user profile
 * Route: GET /api/auth/me
 */
export async function getMe(req, res) {
  return res.status(200).json({
    success: true,
    user: {
      id: req.user.id,
      email: req.user.email,
      name: req.user.name,
      role: req.user.role,
      isVerified: req.user.isVerified,
      createdAt: req.user.createdAt,
    },
  })
}

/**
 * Development-only instant admin login helper
 * Route: POST /api/auth/dev-admin-login
 */
export async function devAdminLogin(req, res, next) {
  try {
    if (process.env.NODE_ENV === 'production') {
      return res.status(403).json({ success: false, message: 'Dev login is disabled in production.' })
    }
    const email = 'admin@freshmart.com'
    const [user] = await User.findOrCreate({
      where: { email },
      defaults: {
        email,
        name: 'FreshMart Admin',
        role: 'admin',
        isVerified: true,
      },
    })
    if (user.role !== 'admin') {
      await user.update({ role: 'admin' })
    }
    const token = jwt.sign(
      {
        id: user.id,
        email: user.email,
        role: user.role,
      },
      process.env.JWT_SECRET,
      {
        expiresIn: process.env.JWT_EXPIRES_IN || '7d',
      }
    )
    return res.status(200).json({
      success: true,
      message: 'Authenticated as Admin (dev)',
      token,
      user: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        isVerified: user.isVerified,
      },
    })
  } catch (error) {
    next(error)
  }
}
