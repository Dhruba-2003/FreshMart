import React, { useState, useEffect, useRef } from 'react'
import { 
  Sprout, 
  Mail, 
  KeyRound, 
  ArrowRight, 
  ArrowLeft, 
  RefreshCw, 
  ShieldCheck, 
  CheckCircle2, 
  AlertCircle,
  Truck,
  Sparkles
} from 'lucide-react'
import { useAuthStore } from '../../store/useAuthStore'

export default function Login() {
  const { sendLoginCode, verifyLoginCode, devAdminLogin } = useAuthStore()

  // Steps: 'email' | 'otp'
  const [step, setStep] = useState('email')
  const [email, setEmail] = useState('')
  const [otp, setOtp] = useState(['', '', '', '', '', ''])
  const [isLoading, setIsLoading] = useState(false)
  const [errorMessage, setErrorMessage] = useState('')
  const [successNotice, setSuccessNotice] = useState('')
  const [countdown, setCountdown] = useState(60)
  const [devOtp, setDevOtp] = useState('')

  const otpInputsRef = useRef([])
  const canResend = countdown === 0

  // Countdown timer for resending OTP
  useEffect(() => {
    let timer
    if (step === 'otp' && countdown > 0) {
      timer = setInterval(() => {
        setCountdown((prev) => (prev > 0 ? prev - 1 : 0))
      }, 1000)
    }
    return () => clearInterval(timer)
  }, [step, countdown])

  // Step 1: Send OTP to Email
  const handleSendCode = async (e) => {
    if (e) e.preventDefault()
    setErrorMessage('')
    setSuccessNotice('')

    if (!email || !email.includes('@')) {
      setErrorMessage('Please enter a valid email address.')
      return
    }

    try {
      setIsLoading(true)
      const res = await sendLoginCode(email)
      setStep('otp')
      setCountdown(60)
      if (res?.devCode) {
        setDevOtp(res.devCode)
      }
      setSuccessNotice(`Verification code sent to ${email}`)
      // Focus first OTP input after switching step
      setTimeout(() => {
        otpInputsRef.current[0]?.focus()
      }, 100)
    } catch (err) {
      setErrorMessage(err.message || 'Failed to send verification code. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Handle individual OTP input changes
  const handleOtpChange = (index, value) => {
    // Only accept numeric inputs
    const char = value.replace(/\D/g, '').slice(-1)
    const newOtp = [...otp]
    newOtp[index] = char
    setOtp(newOtp)

    // Auto-advance to next box if filled
    if (char && index < 5) {
      otpInputsRef.current[index + 1]?.focus()
    }

    // Auto submit if all 6 digits entered
    const completeOtp = newOtp.join('')
    if (completeOtp.length === 6) {
      handleVerifyCode(null, completeOtp)
    }
  }

  // Handle Backspace navigation
  const handleKeyDown = (index, e) => {
    if (e.key === 'Backspace' && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus()
    }
  }

  // Handle paste full 6-digit code
  const handlePaste = (e) => {
    e.preventDefault()
    const pastedData = e.clipboardData.getData('text').trim().replace(/\D/g, '')
    if (pastedData.length >= 6) {
      const digits = pastedData.slice(0, 6).split('')
      setOtp(digits)
      otpInputsRef.current[5]?.focus()
      handleVerifyCode(null, digits.join(''))
    }
  }

  // Step 2: Verify OTP code
  const handleVerifyCode = async (e, codeOverride) => {
    if (e) e.preventDefault()
    setErrorMessage('')
    setSuccessNotice('')

    const codeToVerify = codeOverride || otp.join('')

    if (codeToVerify.length !== 6) {
      setErrorMessage('Please enter the complete 6-digit verification code.')
      return
    }

    try {
      setIsLoading(true)
      const result = await verifyLoginCode(email, codeToVerify)
      window.location.hash = result?.user?.role === 'admin' ? 'admin' : ''
    } catch (err) {
      setErrorMessage(err.message || 'Invalid or expired code. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  // Reset back to email step
  const handleBackToEmail = () => {
    setStep('email')
    setOtp(['', '', '', '', '', ''])
    setErrorMessage('')
    setSuccessNotice('')
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50/60 via-white to-slate-50 flex flex-col justify-between p-4 sm:p-6 lg:p-8 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      
      {/* Top Header Logo */}
      <div className="max-w-7xl mx-auto w-full flex items-center justify-between py-2">
        <div className="flex items-center gap-2 cursor-pointer">
          <div className="w-10 h-10 rounded-xl bg-[#007025]/10 flex items-center justify-center text-[#007025] shadow-xs">
            <Sprout className="w-6 h-6 fill-[#007025]" />
          </div>
          <span className="text-2xl font-black tracking-tight text-slate-900">
            Fresh<span className="text-[#007025]">Mart</span>
          </span>
        </div>
        <div className="flex items-center gap-3">
          <div className="hidden sm:flex items-center gap-2 text-xs font-semibold text-emerald-800 bg-emerald-50 px-3 py-1.5 rounded-full border border-emerald-100">
            <Sparkles className="w-3.5 h-3.5 text-[#007025]" />
            <span>Daily Fresh Delivery Direct to Your Door</span>
          </div>
          <button
            type="button"
            onClick={() => { window.location.hash = '' }}
            className="inline-flex items-center gap-1.5 text-xs font-bold text-slate-600 hover:text-[#007025] transition-colors"
          >
            <ArrowLeft className="w-3.5 h-3.5" />
            <span>Back to store</span>
          </button>
        </div>
      </div>

      {/* Main Authentication Card */}
      <div className="flex-1 flex items-center justify-center my-6">
        <div className="w-full max-w-md bg-white rounded-3xl border border-slate-100 p-7 sm:p-9 shadow-xl shadow-slate-200/50 relative overflow-hidden">
          
          {/* Subtle decorative glow */}
          <div className="absolute -top-16 -right-16 w-36 h-36 bg-emerald-100/50 rounded-full blur-2xl pointer-events-none" />
          <div className="absolute -bottom-16 -left-16 w-36 h-36 bg-emerald-100/40 rounded-full blur-2xl pointer-events-none" />

          {/* Heading */}
          <div className="text-center mb-6 relative">
            <div className="inline-flex items-center justify-center w-12 h-12 rounded-2xl bg-emerald-50 text-[#007025] mb-3">
              {step === 'email' ? (
                <Mail className="w-6 h-6" />
              ) : (
                <KeyRound className="w-6 h-6" />
              )}
            </div>
            <h1 className="text-2xl font-black text-slate-900 tracking-tight">
              {step === 'email' ? 'Welcome to FreshMart' : 'Enter Verification Code'}
            </h1>
            <p className="text-xs text-slate-500 mt-1 max-w-xs mx-auto">
              {step === 'email'
                ? 'Sign in or create an account with your email to unlock your grocery basket.'
                : `We sent a 6-digit code to ${email}`}
            </p>
          </div>

          {/* Error Banner */}
          {errorMessage && (
            <div className="mb-5 p-3 rounded-xl bg-rose-50 border border-rose-100 flex items-start gap-2.5 text-xs text-rose-700 animate-in fade-in duration-200">
              <AlertCircle className="w-4 h-4 flex-shrink-0 mt-0.5" />
              <span>{errorMessage}</span>
            </div>
          )}

          {/* Success Banner */}
          {successNotice && (
            <div className="mb-5 p-3 rounded-xl bg-emerald-50 border border-emerald-100 flex items-start gap-2.5 text-xs text-emerald-800 animate-in fade-in duration-200">
              <CheckCircle2 className="w-4 h-4 flex-shrink-0 mt-0.5 text-[#007025]" />
              <span>{successNotice}</span>
            </div>
          )}

          {/* ================= STEP 1: EMAIL ================= */}
          {step === 'email' ? (
            <form onSubmit={handleSendCode} className="space-y-4">
              <div>
                <label htmlFor="email" className="block text-xs font-bold text-slate-700 mb-1.5">
                  Email Address
                </label>
                <div className="relative flex items-center">
                  <Mail className="w-4 h-4 text-slate-400 absolute left-3.5 pointer-events-none" />
                  <input
                    id="email"
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="e.g. alex@example.com"
                    autoFocus
                    required
                    className="w-full pl-10 pr-4 py-3 rounded-xl border border-slate-200 text-sm text-slate-900 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#007025]/20 focus:border-[#007025] transition-all bg-slate-50/50 focus:bg-white"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={isLoading}
                className="w-full py-3.5 px-4 bg-[#007025] hover:bg-[#025a1e] active:scale-[0.99] text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-700/20 cursor-pointer disabled:opacity-60 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Sending Code...</span>
                  </>
                ) : (
                  <>
                    <span>Continue with Email</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="pt-2 text-center flex flex-col gap-2">
                <span className="text-[11px] text-slate-400">
                  🔒 Passwordless login with 6-digit one-time code. Fast & secure.
                </span>
                <button
                  type="button"
                  onClick={async () => {
                    try {
                      setIsLoading(true)
                      await devAdminLogin()
                      window.location.hash = 'admin'
                    } catch (err) {
                      setErrorMessage(err.message || 'Admin login failed.')
                    } finally {
                      setIsLoading(false)
                    }
                  }}
                  className="inline-flex items-center justify-center gap-1.5 py-2 px-3 text-xs font-bold text-emerald-800 bg-emerald-50 hover:bg-emerald-100 rounded-xl transition-colors cursor-pointer border border-emerald-200"
                >
                  <ShieldCheck className="w-3.5 h-3.5 text-[#007025]" />
                  <span>Quick Sign In as Admin</span>
                </button>
              </div>
            </form>
          ) : (
            /* ================= STEP 2: 6-DIGIT OTP ================= */
            <form onSubmit={handleVerifyCode} className="space-y-5">
              
              {/* OTP Digits Input Grid */}
              <div>
                <div className="flex items-center justify-between mb-2">
                  <label className="text-xs font-bold text-slate-700">
                    6-Digit Verification Code
                  </label>
                  <button
                    type="button"
                    onClick={handleBackToEmail}
                    className="text-[11px] font-semibold text-[#007025] hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <ArrowLeft className="w-3 h-3" />
                    <span>Change email</span>
                  </button>
                </div>

                <div className="flex items-center justify-between gap-1.5 sm:gap-2" onPaste={handlePaste}>
                  {otp.map((digit, index) => (
                    <input
                      key={index}
                      ref={(el) => (otpInputsRef.current[index] = el)}
                      type="text"
                      inputMode="numeric"
                      maxLength={1}
                      value={digit}
                      onChange={(e) => handleOtpChange(index, e.target.value)}
                      onKeyDown={(e) => handleKeyDown(index, e)}
                      className="w-11 sm:w-12 h-13 text-center text-xl font-black rounded-xl border border-slate-200 bg-slate-50/50 text-slate-900 focus:bg-white focus:outline-none focus:ring-2 focus:ring-[#007025]/30 focus:border-[#007025] transition-all shadow-2xs"
                    />
                  ))}
                </div>
              </div>

              {/* Developer Helper Notice */}
              {devOtp ? (
                <div className="p-2.5 rounded-xl bg-emerald-50 border border-emerald-200 text-emerald-900 text-xs flex items-center justify-between">
                  <span>Development OTP: <strong className="font-mono text-sm tracking-wider">{devOtp}</strong></span>
                  <button
                    type="button"
                    onClick={() => {
                      const digits = devOtp.split('')
                      setOtp(digits)
                      handleVerifyCode(null, devOtp)
                    }}
                    className="font-bold text-[#007025] hover:underline cursor-pointer bg-white px-2 py-1 rounded-md border border-emerald-200"
                  >
                    Auto-Fill & Submit
                  </button>
                </div>
              ) : (
                <div className="p-3 rounded-xl bg-amber-50/70 border border-amber-200/60 text-amber-900 text-[11px] leading-relaxed">
                  <span className="font-bold">💻 Development Note:</span> If SMTP is not set up in your <code className="bg-amber-100/80 px-1 py-0.5 rounded font-mono text-[10px]">.env</code>, your 6-digit code is printed directly in your <strong>server terminal</strong>!
                </div>
              )}

              {/* Verify Button */}
              <button
                type="submit"
                disabled={isLoading || otp.join('').length !== 6}
                className="w-full py-3.5 px-4 bg-[#007025] hover:bg-[#025a1e] active:scale-[0.99] text-white text-sm font-bold rounded-xl flex items-center justify-center gap-2 transition-all shadow-md shadow-emerald-700/20 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-4 h-4 animate-spin" />
                    <span>Verifying...</span>
                  </>
                ) : (
                  <>
                    <span>Verify & Enter FreshMart</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              {/* Resend Code Options */}
              <div className="flex items-center justify-between text-xs pt-1">
                <span className="text-slate-400">Didn't get the code?</span>
                {canResend ? (
                  <button
                    type="button"
                    onClick={handleSendCode}
                    className="text-[#007025] hover:underline font-bold cursor-pointer flex items-center gap-1"
                  >
                    <RefreshCw className="w-3 h-3" />
                    <span>Resend Code</span>
                  </button>
                ) : (
                  <span className="text-slate-400 font-medium">
                    Resend in <span className="font-bold text-slate-600">{countdown}s</span>
                  </span>
                )}
              </div>
            </form>
          )}

        </div>
      </div>

      {/* Trust Badges Footer */}
      <div className="max-w-2xl mx-auto w-full grid grid-cols-3 gap-2 py-3 text-center border-t border-slate-200/60 text-slate-500">
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px]">
          <ShieldCheck className="w-4 h-4 text-[#007025]" />
          <span className="font-medium">100% Secure Auth</span>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px]">
          <Truck className="w-4 h-4 text-[#007025]" />
          <span className="font-medium">Fast 30m Delivery</span>
        </div>
        <div className="flex flex-col sm:flex-row items-center justify-center gap-1 text-[11px]">
          <Sprout className="w-4 h-4 text-[#007025]" />
          <span className="font-medium">Direct from Farm</span>
        </div>
      </div>

    </div>
  )
}
