import React, { useEffect, useState } from 'react'
import { api } from '../../api/client'
import { useCartStore } from '../../store/useCartStore'
import { useWishlistStore } from '../../store/useWishlistStore'
import Navbar from '../components/layout/Navbar'
import Footer from '../components/layout/Footer'
import { Heart, ShoppingCart, Check, Search, ArrowLeft, Sparkles, Filter } from 'lucide-react'

// Default fallback images
const bananasImg = '/assets/products/fresh-bananas@2x.png'
const applesImg = '/assets/products/red-apples@2x.png'
const spinachImg = '/assets/products/organic-spinach@2x.png'
const milkImg = '/assets/products/amul-milk@2x.png'
const breadImg = '/assets/products/multigrain-bread@2x.png'
const eggsImg = '/assets/products/farm-eggs@2x.png'

const FALLBACK_PRODUCT_IMAGES = {
  bananas: bananasImg,
  apples: applesImg,
  spinach: spinachImg,
  milk: milkImg,
  bread: breadImg,
  eggs: eggsImg,
}

export default function CatalogPage({ categoryId = '', initialSearch = '' }) {
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [activeCategory, setActiveCategory] = useState(categoryId)
  const [searchQuery, setSearchQuery] = useState(initialSearch)
  const [loading, setLoading] = useState(true)
  const [error, setError] = useState('')
  const [addedNotices, setAddedNotices] = useState({})

  const addItem = useCartStore((state) => state.addItem)
  const { toggleWishlist, isInWishlist } = useWishlistStore()

  useEffect(() => {
    let isMounted = true
    setLoading(true)
    Promise.all([api.catalog.getProducts(), api.catalog.getCategories()])
      .then(([prodRes, catRes]) => {
        if (!isMounted) return
        if (prodRes?.data) setProducts(prodRes.data)
        if (catRes?.data) setCategories(catRes.data)
      })
      .catch((err) => {
        if (isMounted) setError(err.message || 'Failed to load catalog data.')
      })
      .finally(() => {
        if (isMounted) setLoading(false)
      })

    return () => {
      isMounted = false
    }
  }, [])

  // Keep active category synced if prop changes
  useEffect(() => {
    setActiveCategory(categoryId)
  }, [categoryId])

  const handleAddToCart = async (product) => {
    const success = await addItem(product)
    if (!success) return
    setAddedNotices((prev) => ({ ...prev, [product.id]: true }))
    setTimeout(() => {
      setAddedNotices((prev) => ({ ...prev, [product.id]: false }))
    }, 1500)
  }

  // Find active category object (matches by ID or slug)
  const currentCategoryObj = categories.find(
    (c) => c.id === activeCategory || c.slug === activeCategory
  )
  const activeCategoryId = currentCategoryObj ? currentCategoryObj.id : activeCategory

  // Filter products by category and search
  const filteredProducts = products.filter((p) => {
    const matchesCategory =
      !activeCategoryId ||
      p.category === activeCategoryId ||
      p.category === currentCategoryObj?.slug ||
      (currentCategoryObj && p.category === currentCategoryObj.id)

    const matchesSearch =
      !searchQuery ||
      p.name?.toLowerCase().includes(searchQuery.toLowerCase()) ||
      p.weight?.toLowerCase().includes(searchQuery.toLowerCase())

    return matchesCategory && matchesSearch
  })

  function selectCategory(catId) {
    setActiveCategory(catId)
    window.location.hash = catId ? `shop/${encodeURIComponent(catId)}` : 'shop'
  }

  return (
    <div className="min-h-screen flex flex-col bg-slate-50 font-sans selection:bg-emerald-100 selection:text-emerald-900">
      <Navbar compact />

      <main className="flex-1 max-w-7xl w-full mx-auto px-4 sm:px-6 lg:px-8 py-6">
        {/* Breadcrumb Navigation */}
        <nav className="flex items-center gap-2 text-xs font-semibold text-slate-500 mb-6">
          <a href="#" className="hover:text-[#007025] transition-colors">
            Home
          </a>
          <span>/</span>
          <a
            href="#shop"
            onClick={(e) => {
              if (!activeCategory) return
              e.preventDefault()
              selectCategory('')
            }}
            className="hover:text-[#007025] transition-colors"
          >
            All Categories
          </a>
          {currentCategoryObj && (
            <>
              <span>/</span>
              <span className="text-[#007025] font-bold">{currentCategoryObj.name}</span>
            </>
          )}
        </nav>

        {/* Section Header */}
        <div className="bg-white rounded-2xl border border-slate-200/80 p-5 sm:p-7 shadow-xs mb-6">
          <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
            <div>
              <div className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full bg-emerald-50 text-[#007025] text-xs font-bold mb-2">
                <Sparkles className="w-3.5 h-3.5" />
                <span>Fresh & Certified Quality</span>
              </div>
              <h1 className="text-2xl sm:text-3xl font-black text-slate-900 tracking-tight">
                {currentCategoryObj ? currentCategoryObj.name : 'All Products & Groceries'}
              </h1>
              <p className="text-xs sm:text-sm text-slate-500 mt-1">
                {currentCategoryObj
                  ? `Showing products in ${currentCategoryObj.name} • ${filteredProducts.length} items available`
                  : `Browse our complete catalog of farm-fresh groceries • ${filteredProducts.length} items available`}
              </p>
            </div>

            {/* In-page Product Search */}
            <div className="relative w-full md:w-72">
              <input
                type="text"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                placeholder="Search in this section..."
                className="w-full pl-9 pr-4 py-2.5 rounded-xl border border-slate-200 text-xs text-slate-800 placeholder-slate-400 focus:outline-none focus:ring-2 focus:ring-[#007025]/20 focus:border-[#007025] bg-slate-50 focus:bg-white transition-all"
              />
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-3" />
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="absolute right-3 top-2.5 text-xs text-slate-400 hover:text-slate-600 font-bold"
                >
                  ✕
                </button>
              )}
            </div>
          </div>

          {/* Category Filter Pills Bar */}
          <div className="flex items-center gap-2 overflow-x-auto pt-5 mt-5 border-t border-slate-100 no-scrollbar">
            <button
              type="button"
              onClick={() => selectCategory('')}
              className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${!activeCategory
                  ? 'bg-[#007025] text-white shadow-xs'
                  : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                }`}
            >
              All Products ({products.length})
            </button>

            {categories.map((cat) => {
              const isSelected =
                activeCategory === cat.id || activeCategory === cat.slug
              const countInCat = products.filter(
                (p) => p.category === cat.id || p.category === cat.slug
              ).length

              return (
                <button
                  key={cat.id}
                  type="button"
                  onClick={() => selectCategory(cat.id)}
                  className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${isSelected
                      ? 'bg-[#007025] text-white shadow-xs'
                      : 'bg-slate-100 text-slate-700 hover:bg-slate-200'
                    }`}
                >
                  {cat.name} ({countInCat})
                </button>
              )
            })}
          </div>
        </div>

        {/* Content State */}
        {loading ? (
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {[...Array(6)].map((_, i) => (
              <div
                key={i}
                className="aspect-[0.75] bg-white border border-slate-200/80 rounded-2xl p-4 flex flex-col justify-between animate-pulse"
              >
                <div className="w-10 h-3 bg-slate-200 rounded" />
                <div className="w-24 h-24 bg-slate-100 rounded-full mx-auto" />
                <div className="space-y-2">
                  <div className="w-full h-3 bg-slate-200 rounded" />
                  <div className="w-16 h-3 bg-slate-100 rounded" />
                </div>
              </div>
            ))}
          </div>
        ) : error ? (
          <div className="bg-rose-50 border border-rose-200 rounded-2xl p-8 text-center text-rose-800">
            <p className="font-bold text-sm">{error}</p>
          </div>
        ) : filteredProducts.length === 0 ? (
          <div className="bg-white rounded-2xl border border-slate-200 p-12 text-center max-w-md mx-auto my-8">
            <div className="w-16 h-16 rounded-full bg-emerald-50 text-[#007025] flex items-center justify-center mx-auto mb-4 text-2xl">
              🥦
            </div>
            <h2 className="text-lg font-black text-slate-900 mb-1">No products found</h2>
            <p className="text-xs text-slate-500 mb-5">
              {searchQuery
                ? `No products matching "${searchQuery}" in this category.`
                : 'There are currently no products listed under this category.'}
            </p>
            <div className="flex justify-center gap-2">
              {searchQuery && (
                <button
                  type="button"
                  onClick={() => setSearchQuery('')}
                  className="px-4 py-2 text-xs font-bold bg-slate-100 text-slate-700 hover:bg-slate-200 rounded-xl transition-colors cursor-pointer"
                >
                  Clear Search
                </button>
              )}
              {activeCategory && (
                <button
                  type="button"
                  onClick={() => selectCategory('')}
                  className="px-4 py-2 text-xs font-bold bg-[#007025] text-white hover:bg-[#025a1e] rounded-xl transition-colors cursor-pointer"
                >
                  View All Products
                </button>
              )}
            </div>
          </div>
        ) : (
          /* Products Grid */
          <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-6 gap-3 sm:gap-4">
            {filteredProducts.map((product) => {
              const imgSrc =
                product.imageUrl ||
                FALLBACK_PRODUCT_IMAGES[product.id] ||
                bananasImg
              const isAdded = addedNotices[product.id]
              const isFav = isInWishlist(product.id)
              const catObj = categories.find(
                (c) => c.id === product.category || c.slug === product.category
              )

              return (
                <div
                  key={product.id}
                  className="group relative aspect-[0.73] bg-white border border-slate-200/80 hover:border-emerald-300 rounded-2xl p-3 flex flex-col justify-between shadow-2xs hover:shadow-lg transition-all duration-200"
                >
                  {/* Top Tags & Wishlist */}
                  <div className="flex items-center justify-between h-4">
                    {product.discount ? (
                      <span className="bg-[#007025] text-white text-[9px] font-bold px-1.5 py-0.5 rounded-sm">
                        {product.discount}
                      </span>
                    ) : (
                      <span />
                    )}
                    <button
                      type="button"
                      onClick={() => toggleWishlist(product.id)}
                      className={`transition-colors cursor-pointer ${isFav ? 'text-rose-500 fill-rose-500' : 'text-slate-300 hover:text-rose-500'
                        }`}
                      aria-label="Add to wishlist"
                    >
                      <Heart className={`w-3.5 h-3.5 ${isFav ? 'fill-rose-500' : ''}`} />
                    </button>
                  </div>

                  {/* Product Thumbnail */}
                  <a
                    href={`#product/${encodeURIComponent(product.id)}`}
                    className="w-full flex-1 flex items-center justify-center min-h-0 py-2"
                  >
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
                        <a href={`#product/${encodeURIComponent(product.id)}`}>
                          {product.name}
                        </a>
                      </h3>
                      <span className="text-[10px] text-slate-400 font-medium flex-shrink-0">
                        {product.weight}
                      </span>
                    </div>

                    {catObj && (
                      <div className="text-[10px] text-slate-400 font-medium truncate mt-0.5">
                        {catObj.name}
                      </div>
                    )}

                    {/* Price and Add button */}
                    <div className="flex items-center justify-between gap-1.5 mt-2">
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
                        className={`px-2.5 py-1 text-white text-[11px] font-bold rounded-lg flex items-center gap-1 transition-all shadow-xs cursor-pointer flex-shrink-0 ${isAdded
                            ? 'bg-emerald-700'
                            : 'bg-[#007025] hover:bg-[#025a1e] active:scale-[0.98]'
                          }`}
                      >
                        {product.stock <= 0 ? (
                          'Out'
                        ) : isAdded ? (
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
      </main>

      <Footer />
    </div>
  )
}
