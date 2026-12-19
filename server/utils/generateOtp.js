import crypto from 'crypto'

/**
 * Generates a secure 6-digit numeric OTP code (e.g. "849201")
 */
export function generateOtp() {
  const number = crypto.randomInt(100000, 999999)
  return number.toString()
}
