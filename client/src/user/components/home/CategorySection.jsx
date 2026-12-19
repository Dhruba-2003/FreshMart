import React, { useState, useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { api } from '../../../api/client'

// Fallback images in case offline/static fallback needed
const fruitsVegImg = '/assets/categories/fruits-vegetables@2x.png'
const dairyEggsImg = '/assets/categories/dairy-eggs@2x.png'
const beveragesImg = '/assets/categories/beverages@2x.png'
const bakeryImg = '/assets/categories/bakery@2x.png'
const snacksFoodsImg = '/assets/categories/snacks-foods@2x.png'
const personalCareImg = '/assets/categories/personal-care@2x.png'
const householdImg = '/assets/categories/household@2x.png'
import Reveal from './Reveal'

const FALLBACK_CATEGORY_IMAGES = {
  'fruits-vegetables': fruitsVegImg,
  'dairy-eggs': dairyEggsImg,
  beverages: beveragesImg,
  bakery: bakeryImg,
  'snacks-foods': snacksFoodsImg,
  'personal-care': personalCareImg,
  household: householdImg,
}

const FALLBACK_CATEGORIES = [
  { id: 'fruits-vegetables', name: 'Fruits & Vegetables' },
  { id: 'dairy-eggs', name: 'Dairy & Eggs' },
  { id: 'beverages', name: 'Beverages' },
  { id: 'bakery', name: 'Bakery' },
  { id: 'snacks-foods', name: 'Snacks & Foods' },
  { id: 'personal-care', name: 'Personal Care' },
  { id: 'household', name: 'Household' },
]

export default function CategorySection() {
  const [categories, setCategories] = useState(FALLBACK_CATEGORIES)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function fetchCategories() {
      try {
        const res = await api.catalog.getCategories()
        if (isMounted && res?.success && Array.isArray(res.data)) {
          setCategories(res.data)
        }
      } catch {
        // The visual storefront deliberately stays complete with local catalog data.
      } finally {
        if (isMounted) setIsLoading(false)
      }
    }

    fetchCategories()
    return () => {
      isMounted = false
    }
  }, [])

  return (
    <Reveal className="landing-departments py-2.5 sm:py-3.5" stagger>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Section Header */}
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">Shop by Category</h2>
          </div>

          <a
            href="#shop"
            className="group text-xs font-bold text-slate-700 hover:text-[#007025] flex items-center gap-1.5 transition-colors"
          >
            <span>View All</span>
            <ArrowRight className="w-3.5 h-3.5 group-hover:translate-x-1 transition-transform" />
          </a>
        </div>

        {/* Loading Skeleton */}
        {isLoading ? (
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 sm:gap-3.5">
            {[...Array(7)].map((_, i) => (
              <div
                key={i}
                className="aspect-[1.15] bg-slate-50 border border-slate-100 rounded-xl p-3 flex flex-col items-center justify-center animate-pulse"
              >
                <div className="w-12 h-12 bg-slate-200/70 rounded-full mb-3" />
                <div className="h-2.5 w-16 bg-slate-200/70 rounded-full" />
              </div>
            ))}
          </div>
        ) : (
          /* 7 Category Cards Grid (Square Shaped) */
          <div className="grid grid-cols-2 sm:grid-cols-4 md:grid-cols-7 gap-2.5 sm:gap-3.5">
            {categories.map((category) => {
              const imgSrc = category.imageUrl || FALLBACK_CATEGORY_IMAGES[category.id] || fruitsVegImg

              return (
                <a
                  key={category.id}
                  href={`#shop/${encodeURIComponent(category.id)}`}
                  data-reveal-item
                  style={{ '--reveal-index': categories.indexOf(category) }}
                  className="group relative aspect-[1.15] bg-slate-50/70 hover:bg-white border border-slate-100 hover:border-emerald-200/90 hover:shadow-md rounded-xl p-2.5 sm:p-3 flex flex-col items-center justify-between text-center transition-all duration-200 cursor-pointer"
                >
                  <div className="w-full flex-1 flex items-center justify-center min-h-0 p-1">
                    <img
                      src={imgSrc}
                      alt={category.name}
                      onError={(e) => {
                        if (FALLBACK_CATEGORY_IMAGES[category.id]) {
                          e.currentTarget.src = FALLBACK_CATEGORY_IMAGES[category.id]
                        }
                      }}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-xs"
                      loading="lazy"
                    />
                  </div>
                  <span className="text-[11px] sm:text-xs font-bold text-slate-800 group-hover:text-[#007025] transition-colors mt-1 leading-tight line-clamp-2">
                    {category.name}
                  </span>
                </a>
              )
            })}
          </div>
        )}
      </div>
    </Reveal>
  )
}
