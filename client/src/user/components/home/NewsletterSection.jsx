import React, { useState } from 'react'
import { CheckCircle2, AlertCircle, RefreshCw, Send } from 'lucide-react'
import { api } from '../../../api/client'
import Reveal from './Reveal'

export default function NewsletterSection() {
  const [email, setEmail] = useState('')
  const [statusMessage, setStatusMessage] = useState('')
  const [isError, setIsError] = useState(false)
  const [isLoading, setIsLoading] = useState(false)

  const handleSubmit = async (e) => {
    e.preventDefault()
    if (!email) return

    try {
      setIsLoading(true)
      setStatusMessage('')
      setIsError(false)

      const res = await api.newsletter.subscribe(email)
      setStatusMessage(res?.message || 'Thank you for subscribing!')
      setEmail('')

      setTimeout(() => {
        setStatusMessage('')
      }, 5000)
    } catch (err) {
      setIsError(true)
      setStatusMessage(err.message || 'Subscription failed. Please try again.')
    } finally {
      setIsLoading(false)
    }
  }

  return (
    <Reveal className="landing-newsletter py-2.5 sm:py-3.5">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="rounded-2xl border border-slate-100 bg-[#f9fbf9] p-4 sm:p-5 sm:px-6 flex flex-col md:flex-row items-center justify-between gap-4 shadow-2xs">
          
          {/* Text Left */}
          <div>
            <div className="flex items-center gap-2">
              <h3 className="text-sm sm:text-base font-black text-slate-900 tracking-tight">
                Stay Updated with Best Offers
              </h3>
            </div>
            <p className="text-[11px] sm:text-xs text-slate-500 mt-0.5">
              Subscribe to get exclusive deals, seasonal harvests, and member-only discounts.
            </p>
          </div>

          {/* Form Right */}
          <div className="w-full md:w-auto flex flex-col items-start md:items-end gap-1.5">
            <form onSubmit={handleSubmit} className="w-full md:w-auto flex items-center gap-2">
              <input
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="Enter your email address"
                required
                disabled={isLoading}
                className="w-full sm:w-64 md:w-72 px-3.5 py-2 rounded-lg border border-slate-200 bg-white text-xs placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#007025]/20 focus:border-[#007025] transition-all shadow-2xs disabled:opacity-60"
              />
              <button
                type="submit"
                disabled={isLoading}
                className="px-5 py-2 rounded-lg bg-[#007025] hover:bg-[#025a1e] text-white text-xs font-bold tracking-wide transition-colors cursor-pointer shadow-xs whitespace-nowrap flex-shrink-0 flex items-center gap-1.5 disabled:opacity-60"
              >
                {isLoading ? (
                  <>
                    <RefreshCw className="w-3.5 h-3.5 animate-spin" />
                    <span>Saving...</span>
                  </>
                ) : (
                  <>
                    <span>Subscribe</span>
                    <Send className="w-3 h-3" />
                  </>
                )}
              </button>
            </form>

            {/* Live Feedback banner */}
            {statusMessage && (
              <div
                className={`text-[11px] font-medium flex items-center gap-1 mt-1 ${
                  isError ? 'text-rose-600' : 'text-emerald-700 font-bold'
                }`}
              >
                {isError ? (
                  <AlertCircle className="w-3.5 h-3.5" />
                ) : (
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#007025]" />
                )}
                <span>{statusMessage}</span>
              </div>
            )}
          </div>

        </div>
      </div>
    </Reveal>
  )
}
