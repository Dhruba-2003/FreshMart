import { create } from 'zustand'
import { apiRequest } from '../api/client'

const empty = {
  items: [],
  totals: { subtotal: 0, discount: 0, delivery: 0, total: 0 },
}
let queue = Promise.resolve()
let session = 0

export const useCartStore = create((set, get) => {
  function request(path, method, body, importLegacy = false) {
    const current = session
    set({ pending: true, error: '' })
    const operation = queue.then(async () => {
      if (current !== session) return false
      try {
        let cart = await apiRequest('/cart' + path, {
          method,
          body: JSON.stringify(body),
        })
        if (importLegacy && current === session) {
          const legacy = localStorage.getItem('freshmart_cart_storage')
          if (legacy) {
            let items = []
            try {
              items = JSON.parse(legacy)?.state?.items || []
            } catch {
              /* Ignore malformed browser data. */
            }
            if (items.length)
              cart = await apiRequest('/cart/import', {
                method: 'POST',
                body: JSON.stringify({ items }),
              })
            localStorage.removeItem('freshmart_cart_storage')
          }
        }
        if (current !== session) return false
        set({ ...cart, ready: true, error: '' })
        return true
      } catch (error) {
        if (current === session) set({ error: error.message })
        return false
      }
    })
    queue = operation
    operation.finally(() => {
      if (queue === operation) set({ pending: false })
    })
    return operation
  }
  return {
    ...empty,
    pending: true,
    ready: false,
    error: '',
    initialize: () => {
      session++
      set({ ...empty, ready: false })
      return request('', 'GET', undefined, true)
    },
    refresh: () => request('', 'GET', undefined, true),
    addItem: (product, quantity = 1) =>
      request('/items/' + product.id, 'POST', { quantity }),
    updateQuantity: (id, quantity) =>
      request('/items/' + id, 'PUT', { quantity }),
    removeItem: (id) => request('/items/' + id, 'DELETE'),
    clearCart: () => request('', 'DELETE'),
    getTotalCount: () =>
      get().items.reduce((sum, item) => sum + item.quantity, 0),
    getTotalPrice: () => (get().totals.subtotal - get().totals.discount) / 100,
  }
})
export default useCartStore
