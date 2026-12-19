import { deliveryLocation } from '../../../data/location'
import React, { useEffect, useState } from 'react'
import { 
  Search, 
  MapPin, 
  User, 
  ShoppingCart, 
  LayoutGrid, 
  ChevronDown,
  LogOut,
  ShieldCheck
} from 'lucide-react'
const shopLogo = '/assets/products/shop-logo.png'
import { api } from '../../../api/client'
import { useAuthStore } from '../../../store/useAuthStore'
import { useCartStore } from '../../../store/useCartStore'

export default function Navbar({ compact = false, locationName, changeLocation }) {
  const { user, logout, isAuthenticated } = useAuthStore()
  const cartCount = useCartStore((state) => state.getTotalCount())
  const [selectedLocation] = useState(deliveryLocation)
  const [isCatOpen, setIsCatOpen] = useState(false)
  const [isUserMenuOpen, setIsUserMenuOpen] = useState(false)
  const [categories, setCategories] = useState([])
  const [searchQuery, setSearchQuery] = useState('')
  useEffect(() => { api.catalog.getCategories().then(result => setCategories(result.data)).catch(() => {}) }, [])

  return (
    <nav className={compact ? "shop-nav bg-white border-b border-slate-100" : "bg-white border-b border-slate-100"}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-[68px] sm:h-[72px] gap-3 sm:gap-5">
          
          {/* 1. Brand Logo */}
          <a href="#" className="flex items-center gap-2 cursor-pointer flex-shrink-0"><img className="shop-logo" src={shopLogo} alt="FreshMart"/>
          </a>

          {/* 2. Categories Dropdown Button */}
          <div className={compact ? "hidden" : "relative hidden md:block"}>
            <button
              type="button"
              onClick={() => setIsCatOpen(!isCatOpen)}
              className="flex items-center gap-2 px-3.5 py-2.5 rounded-lg border border-emerald-300/80 bg-[#f0f9f4] hover:bg-[#e4f5eb] text-[#007025] text-xs font-bold tracking-wide transition-colors cursor-pointer shadow-xs"
            >
              <LayoutGrid className="w-4 h-4" />
              <span>Categories</span>
              <ChevronDown className={`w-3.5 h-3.5 transition-transform duration-200 ${isCatOpen ? 'rotate-180' : ''}`} />
            </button>

            {/* Dropdown Menu */}
            {isCatOpen && (
              <div className="absolute left-0 mt-2 w-56 bg-white rounded-xl shadow-xl border border-slate-100 py-2 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                <div className="px-3 py-1.5 text-[11px] font-bold text-slate-400 uppercase tracking-wider">
                  All Departments
                </div>
                {categories.map((category) => (
                  <a
                    key={category.id}
                    href={`#shop/${encodeURIComponent(category.id)}`}
                    onClick={() => setIsCatOpen(false)}
                    className="flex items-center px-4 py-2 text-xs font-medium text-slate-700 hover:bg-emerald-50 hover:text-[#007025] transition-colors"
                  >
                    {category.name}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* 3. Search Bar */}
          <form className="flex-1 max-w-2xl mx-1 sm:mx-2" onSubmit={(event) => {
            event.preventDefault()
            const query = searchQuery.trim()
            window.location.hash = query ? `shop?${new URLSearchParams({ q: query })}` : 'shop'
          }}>
            <div className="relative flex items-center">
              <input
                type="text"
                value={searchQuery}
                onChange={(event) => setSearchQuery(event.target.value)}
                aria-label="Search products"
                placeholder="Search for products, vegetables, fruits, dairy..."
                className="w-full pl-4 pr-12 py-2.5 rounded-lg border border-slate-200 bg-white text-sm placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#007025]/20 focus:border-[#007025] transition-all shadow-2xs"
              />
              <button
                type="submit"
                className="absolute right-1 w-9 h-9 bg-[#007025] hover:bg-[#025a1e] text-white rounded-md flex items-center justify-center transition-colors shadow-xs cursor-pointer"
                aria-label="Search"
              >
                <Search className="w-4 h-4" />
              </button>
            </div>
          </form>

          {/* 4. Location Selector */}
          <div className="hidden lg:flex items-center gap-2.5 text-left border-l border-slate-200/80 pl-4">
            <div className="w-8 h-8 rounded-full bg-slate-100 flex items-center justify-center text-emerald-800 flex-shrink-0">
              <MapPin className="w-4 h-4" />
            </div>
            <div className="flex flex-col text-xs leading-tight">
              <span className="text-[11px] text-slate-400 font-medium">Deliver to</span>
              <button type="button" onClick={changeLocation} className="font-bold text-slate-800 flex items-center gap-1 hover:text-[#007025] transition-colors cursor-pointer">
                <span>{locationName || selectedLocation}</span>
                <ChevronDown className="w-3 h-3 text-slate-400" />
              </button>
            </div>
          </div>

          {/* 5. User Account & Cart Actions */}
          <div className="flex items-center gap-2 sm:gap-3">
            {/* User Profile / Menu */}
            <div className="relative">
              <button
                type="button"
                onClick={() => {
                  if (!isAuthenticated) {
                    window.location.hash = 'login'
                    return
                  }
                  setIsUserMenuOpen(!isUserMenuOpen)
                }}
                className={`flex items-center gap-2 p-1.5 rounded-xl border border-slate-200/80 hover:border-emerald-300 hover:bg-emerald-50/50 transition-all cursor-pointer text-slate-700 ${isAuthenticated ? 'sm:px-3 sm:py-2' : 'sm:p-2'}`}
                aria-label={isAuthenticated ? 'User Account' : 'Sign in'}
              >
                <div className="w-7 h-7 rounded-lg bg-[#007025]/10 text-[#007025] flex items-center justify-center font-bold text-xs uppercase">
                  {user?.email ? user.email.charAt(0) : <User className="w-4 h-4" />}
                </div>
                {isAuthenticated && <>
                  <div className="hidden md:flex flex-col text-left leading-tight max-w-[120px]">
                    <span className="text-[10px] text-slate-400 font-medium">Logged In</span>
                    <span className="text-xs font-bold text-slate-800 truncate">{user?.email || 'My Account'}</span>
                  </div>
                  <ChevronDown className="w-3 h-3 text-slate-400 hidden sm:block" />
                </>}
              </button>

              {/* User Menu Dropdown */}
              {isUserMenuOpen && isAuthenticated && (
                <div className="absolute right-0 mt-2 w-64 bg-white rounded-2xl shadow-xl border border-slate-100 p-3 z-50 animate-in fade-in slide-in-from-top-2 duration-150">
                  <div className="px-3 py-2 border-b border-slate-100 mb-2">
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-black text-slate-900 truncate">
                        {user?.email}
                      </span>
                      {user?.isVerified && (
                        <ShieldCheck className="w-3.5 h-3.5 text-[#007025]" />
                      )}
                    </div>
                    <span className="inline-block mt-1 text-[10px] font-bold text-[#007025] bg-emerald-50 px-2 py-0.5 rounded-full capitalize">
                      {user?.role || 'Customer'}
                    </span>
                  </div>

                  {user?.role === 'admin' && <a href="#admin" className="block px-3 py-2 text-xs font-bold text-green-800">Admin portal</a>}

                  <button
                    type="button"
                    onClick={() => {
                      setIsUserMenuOpen(false)
                      logout()
                    }}
                    className="w-full flex items-center gap-2.5 px-3 py-2 text-xs font-bold text-rose-600 hover:bg-rose-50 rounded-lg transition-colors cursor-pointer"
                  >
                    <LogOut className="w-4 h-4" />
                    <span>Sign Out</span>
                  </button>
                </div>
              )}
            </div>

            {/* Shopping Cart Button */}
            <button
              type="button"
              className="relative w-9 h-9 sm:w-10 sm:h-10 rounded-full flex items-center justify-center text-slate-700 hover:text-[#007025] hover:bg-slate-50 transition-colors cursor-pointer"
              onClick={() => { window.location.hash = 'cart' }}
              aria-label="Shopping Cart"
            >
              <ShoppingCart className="w-5 h-5" />
              <span className="absolute top-1 -right-0.5 min-w-4 h-4 px-1 rounded-full bg-[#007025] text-white text-[10px] font-bold flex items-center justify-center shadow-xs">
                {cartCount}
              </span>
            </button>
          </div>

        </div>
      </div>
    </nav>
  )
}
