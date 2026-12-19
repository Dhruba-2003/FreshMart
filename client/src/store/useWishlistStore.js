import { create } from 'zustand'
import { persist } from 'zustand/middleware'

export const useWishlistStore = create(
  persist(
    (set, get) => ({
      wishlistIds: [],

      toggleWishlist: (productId) => {
        set((state) => {
          const exists = state.wishlistIds.includes(productId)
          return {
            wishlistIds: exists
              ? state.wishlistIds.filter((id) => id !== productId)
              : [...state.wishlistIds, productId],
          }
        })
      },

      isInWishlist: (productId) => {
        return get().wishlistIds.includes(productId)
      },

      clearWishlist: () => set({ wishlistIds: [] }),
    }),
    {
      name: 'freshmart_wishlist_storage',
    }
  )
)

export default useWishlistStore

