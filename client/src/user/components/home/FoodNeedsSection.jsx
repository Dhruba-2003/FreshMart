import React, { useState, useEffect } from 'react'
import { ArrowRight } from 'lucide-react'
import { api } from '../../../api/client'

// Fallback images
const breakfastImg = '/assets/food-needs/breakfast-essentials@2x.png'
const healthyImg = '/assets/food-needs/healthy-organic@2x.png'
const readyImg = '/assets/food-needs/ready-to-eat@2x.png'
const snacksImg = '/assets/food-needs/snacks-munchies@2x.png'
const beveragesImg = '/assets/food-needs/beverages-needs@2x.png'
const bakingImg = '/assets/food-needs/baking-essentials@2x.png'
import Reveal from './Reveal'

const FALLBACK_FOOD_NEEDS_IMAGES = {
  breakfast: breakfastImg,
  healthy: healthyImg,
  ready: readyImg,
  snacks: snacksImg,
  beverages: beveragesImg,
  baking: bakingImg,
}

const FALLBACK_FOOD_NEEDS = [
  { id: 'breakfast', name: 'Breakfast Essentials' },
  { id: 'healthy', name: 'Healthy & Organic' },
  { id: 'ready', name: 'Ready to Eat' },
  { id: 'snacks', name: 'Snacks & Munchies' },
  { id: 'beverages', name: 'Beverages' },
  { id: 'baking', name: 'Baking Essentials' },
]

export default function FoodNeedsSection() {
  const [foodNeeds, setFoodNeeds] = useState(FALLBACK_FOOD_NEEDS)
  const [isLoading, setIsLoading] = useState(false)

  useEffect(() => {
    let isMounted = true

    async function fetchFoodNeeds() {
      try {
        const res = await api.catalog.getFoodNeeds()
        if (isMounted && res?.success && Array.isArray(res.data)) {
          setFoodNeeds(res.data)
        }
      } catch {
        // Keep the static food-need cards visible when the API is unavailable.
      } finally { if (isMounted) setIsLoading(false) }
    }

    fetchFoodNeeds()
    return () => { isMounted = false }
  }, [])

  return (
    <Reveal className="landing-collections py-2.5 sm:py-3.5" stagger>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              Shop by Food Needs
            </h2>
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
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3.5">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="aspect-[1.2] bg-white border border-slate-100 rounded-xl p-3 flex flex-col items-center justify-center animate-pulse"
              >
                <div className="w-16 h-16 bg-slate-100 rounded-full mb-3" />
                <div className="h-2.5 w-16 bg-slate-100 rounded-full" />
              </div>
            ))}
          </div>
        ) : (
          /* 6 Food Need Cards Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3.5">
            {foodNeeds.map((item) => {
              const imgSrc = item.imageUrl || FALLBACK_FOOD_NEEDS_IMAGES[item.id] || breakfastImg

              return (
                <a
                  key={item.id}
                  href="#shop"
                  data-reveal-item
                  style={{ '--reveal-index': foodNeeds.indexOf(item) }}
                  className="group relative aspect-[1.2] bg-white border border-slate-100 hover:border-emerald-200/90 rounded-xl p-2.5 sm:p-3 flex flex-col items-center justify-between text-center transition-all duration-200 shadow-2xs hover:shadow-md cursor-pointer"
                >
                  {/* Centered Image */}
                  <div className="w-full flex-1 flex items-center justify-center min-h-0 p-1">
                    <img
                      src={imgSrc}
                      alt={item.name}
                      onError={(e) => {
                        if (FALLBACK_FOOD_NEEDS_IMAGES[item.id]) {
                          e.currentTarget.src = FALLBACK_FOOD_NEEDS_IMAGES[item.id]
                        }
                      }}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-xs"
                      loading="lazy"
                    />
                  </div>

                  {/* Title pinned at bottom */}
                  <span className="text-[11px] sm:text-xs font-bold text-slate-900 group-hover:text-[#007025] transition-colors mt-1 leading-tight line-clamp-2">
                    {item.name}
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
