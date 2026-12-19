import React, { useState, useEffect } from 'react'
import { ArrowRight, Heart, ShoppingCart, Check } from 'lucide-react'
import { api } from '../../../api/client'
import { useCartStore } from '../../../store/useCartStore'
import { useWishlistStore } from '../../../store/useWishlistStore'

// Fallback image bundle
const bananasImg = '/assets/products/fresh-bananas@2x.png'
const applesImg = '/assets/products/red-apples@2x.png'
const spinachImg = '/assets/products/organic-spinach@2x.png'
const milkImg = '/assets/products/amul-milk@2x.png'
const breadImg = '/assets/products/multigrain-bread@2x.png'
const eggsImg = '/assets/products/farm-eggs@2x.png'
import Reveal from './Reveal'

const FALLBACK_PRODUCT_IMAGES = {
  bananas: bananasImg,
  apples: applesImg,
  spinach: spinachImg,
  milk: milkImg,
  bread: breadImg,
  eggs: eggsImg,
}

import { PRODUCTS as FALLBACK_PRODUCTS } from '../../../../../shared/catalog.mjs'

export default function BestSellingSection() {
  const [products, setProducts] = useState(FALLBACK_PRODUCTS)
  const [isLoading, setIsLoading] = useState(false)
  const [addedNotice, setAddedNotice] = useState({})

  const addItem = useCartStore((state) => state.addItem)
  const { toggleWishlist, isInWishlist } = useWishlistStore()

  useEffect(() => {
    let isMounted = true

    async function fetchBestSellers() {
      try {
        const res = await api.catalog.getBestSelling()
        if (isMounted && res?.success && Array.isArray(res.data)) {
          setProducts(res.data)
        }
      } catch {
        // Keep the static best-seller cards visible when the API is unavailable.
      } finally { if (isMounted) setIsLoading(false) }
    }

    fetchBestSellers()
    return () => { isMounted = false }
  }, [])

  const handleAddToCart = async (product) => {
    if (!await addItem(product)) return
    setAddedNotice((prev) => ({ ...prev, [product.id]: true }))
    setTimeout(() => {
      setAddedNotice((prev) => ({ ...prev, [product.id]: false }))
    }, 1500)
  }

  return (
    <Reveal className="landing-bestsellers py-2.5 sm:py-3.5" stagger>
      <div id="best-selling" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        
        {/* Section Header */}
        <div className="flex items-center justify-between mb-3.5">
          <div className="flex items-center gap-2">
            <h2 className="text-lg sm:text-xl font-black text-slate-900 tracking-tight">
              Best Selling Products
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
                className="aspect-[0.73] bg-white border border-slate-100 rounded-xl p-3 flex flex-col justify-between animate-pulse"
              >
                <div className="h-3 w-8 bg-slate-100 rounded" />
                <div className="w-20 h-20 bg-slate-100 rounded-full mx-auto" />
                <div className="space-y-1">
                  <div className="h-2.5 w-16 bg-slate-100 rounded" />
                  <div className="h-3 w-10 bg-slate-200 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : (
          /* 6 Products Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-6 gap-2.5 sm:gap-3.5">
            {products.map((product) => {
              const imgSrc = product.imageUrl || FALLBACK_PRODUCT_IMAGES[product.id] || bananasImg
              const isAdded = addedNotice[product.id]
              const isFav = isInWishlist(product.id)

              return (
                <div
                  key={product.id}
                  data-reveal-item
                  style={{ '--reveal-index': products.indexOf(product) }}
                  className="group relative aspect-[0.73] bg-white border border-slate-100 hover:border-emerald-200/90 rounded-xl p-2.5 sm:p-3 flex flex-col justify-between shadow-2xs hover:shadow-lg transition-all duration-200"
                >
                  {/* Top Tags & Wishlist */}
                  <div className="flex items-center justify-between mb-0.5 h-4 flex-shrink-0">
                    {product.discount ? (
                      <span className="bg-[#007025] text-white text-[9px] sm:text-[10px] font-bold px-1.5 py-0.5 rounded-sm">
                        {product.discount}
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className={`transition-colors cursor-pointer ${
                        isFav ? 'text-rose-500 fill-rose-500' : 'text-slate-300 hover:text-rose-500'
                      }`}
                      aria-label="Add to wishlist"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500' : ''}`} />
                    </button>
                  </div>

                  {/* Product Thumbnail */}
                  <a href={`#product/${product.id}`} className="w-full flex-1 flex items-center justify-center min-h-0 py-1">
                    <img
                      src={imgSrc}
                      alt={product.name}
                      onError={(e) => {
                        if (FALLBACK_PRODUCT_IMAGES[product.id]) {
                          e.currentTarget.src = FALLBACK_PRODUCT_IMAGES[product.id]
                        }
                      }}
                      className="max-h-full max-w-full object-contain group-hover:scale-105 transition-transform duration-200 drop-shadow-xs"
                      loading="lazy"
                    />
                  </a>

                  {/* Product Info & Action */}
                  <div className="flex-shrink-0 mt-1">
                    <div className="flex items-baseline justify-between gap-1">
                      <h3 className="text-xs font-bold text-slate-900 group-hover:text-[#007025] transition-colors truncate">
                        <a href={`#product/${product.id}`}>{product.name}</a>
                      </h3>
                      <span className="text-[10px] text-slate-400 font-medium flex-shrink-0">
                        {product.weight}
                      </span>
                    </div>

                    {/* Price and Add button */}
                    <div className="flex items-center justify-between gap-1.5 mt-1">
                      <div className="flex items-baseline gap-1">
                        <span className="text-xs sm:text-sm font-black text-slate-950">
                          {product.price}
                        </span>
                        {product.originalPrice && (
                          <span className="text-[10px] text-slate-400 line-through">
                            {product.originalPrice}
                          </span>
                        )}
                      </div>

                      <button
                        type="button"
                        onClick={() => handleAddToCart(product)}
                        disabled={product.stock <= 0}
                        className={`px-2.5 py-1 text-white text-[11px] font-bold rounded-md flex items-center gap-1 transition-all shadow-xs cursor-pointer flex-shrink-0 ${
                          isAdded
                            ? 'bg-emerald-700'
                            : 'bg-[#007025] hover:bg-[#025a1e] active:scale-[0.98]'
                        }`}
                      >
                        {product.stock <= 0 ? 'Out of stock' : isAdded ? (
                          <>
                            <Check className="w-3 h-3" />
                            <span>Added</span>
                          </>
                        ) : (
                          <>
                            <ShoppingCart className="w-3 h-3" />
                            <span>Add</span>
                          </>
                        )}
                      </button>
                    </div>
                  </div>

                </div>
              )
            })}
          </div>
        )}

      </div>
    </Reveal>
  )
}
