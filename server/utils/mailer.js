import nodemailer from 'nodemailer'
import dotenv from 'dotenv'

dotenv.config()

const hasSmtpConfig = Boolean(
  process.env.SMTP_HOST && 
  process.env.SMTP_USER && 
  process.env.SMTP_PASS
)

let transporter = null

if (hasSmtpConfig) {
  transporter = nodemailer.createTransport({
    host: process.env.SMTP_HOST,
    port: parseInt(process.env.SMTP_PORT || '587', 10),
    secure: process.env.SMTP_SECURE === 'true',
    auth: {
      user: process.env.SMTP_USER,
      pass: process.env.SMTP_PASS,
    },
  })
}

/**
 * Sends a 6-digit verification code email to the recipient
 * @param {string} to - Recipient email
 * @param {string} code - 6-digit OTP code
 */
export async function sendOtpEmail(to, code) {
  // Always log to server console for seamless local development
  console.log(`\n==================================================`)
  console.log(`🔐 [FRESHMART AUTH CODE]`)
  console.log(`📧 Recipient: ${to}`)
  console.log(`🔑 Verification Code: ${code}`)
  console.log(`⏱️  Valid for: 10 minutes`)
  console.log(`==================================================\n`)

  if (!transporter) {
    console.log(`ℹ️ [Mailer] No active SMTP configuration in .env. Code logged to terminal above.`)
    return { success: true, mode: 'console' }
  }

  const htmlContent = `
    <!DOCTYPE html>
    <html>
      <head>
        <meta charset="utf-8">
        <style>
          body { font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, Helvetica, Arial, sans-serif; background-color: #f8fafc; margin: 0; padding: 24px; }
          .card { max-width: 500px; margin: 0 auto; background: #ffffff; border-radius: 16px; border: 1px solid #e2e8f0; padding: 32px; box-shadow: 0 4px 6px -1px rgba(0,0,0,0.05); }
          .logo { font-size: 24px; font-weight: 800; color: #0f172a; margin-bottom: 24px; }
          .logo span { color: #007025; }
          .heading { font-size: 20px; font-weight: 700; color: #0f172a; margin-bottom: 12px; }
          .text { font-size: 14px; color: #475569; line-height: 1.6; margin-bottom: 24px; }
          .otp-box { background: #f0fdf4; border: 2px dashed #86efac; border-radius: 12px; text-align: center; padding: 20px; margin: 24px 0; }
          .otp-code { font-family: 'Courier New', monospace; font-size: 36px; font-weight: 900; letter-spacing: 8px; color: #007025; }
          .footer { font-size: 12px; color: #94a3b8; text-align: center; margin-top: 32px; border-top: 1px solid #f1f5f9; padding-top: 16px; }
        </style>
      </head>
      <body>
        <div class="card">
          <div class="logo">Fresh<span>Mart</span></div>
          <div class="heading">Your Login Verification Code</div>
          <div class="text">
            Use the 6-digit code below to log in to your FreshMart account. This code is valid for <strong>10 minutes</strong>.
          </div>
          <div class="otp-box">
            <div class="otp-code">${code}</div>
          </div>
          <div class="text" style="font-size: 13px; color: #64748b;">
            If you did not request this code, you can safely ignore this email. Someone may have typed your email by mistake.
          </div>
          <div class="footer">
            © 2026 FreshMart Delivery Platform. All rights reserved.
          </div>
        </div>
      </body>
    </html>
  `

  const mailOptions = {
    from: process.env.SMTP_FROM || '"FreshMart" <noreply@freshmart.com>',
    to,
    subject: `Your FreshMart Login Code: ${code}`,
    text: `Your FreshMart login verification code is: ${code}. It expires in 10 minutes.`,
    html: htmlContent,
  }

  const info = await transporter.sendMail(mailOptions)
  return { success: true, messageId: info.messageId, mode: 'smtp' }
}
