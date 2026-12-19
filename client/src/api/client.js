/**
 * FreshMart API Client
 * Centralized fetch wrapper for communicating with the backend API
 */

const API_BASE_URL = '/api'

export async function apiRequest(endpoint, options = {}) {
  const token = localStorage.getItem('freshmart_token')

  const headers = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...options.headers,
  }

  const response = await fetch(`${API_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  })

  const data = await response.json().catch(() => ({}))

  if (!response.ok) {
    const error = new Error(data.message || 'Something went wrong with the request.')
    error.status = response.status
    error.data = data
    throw error
  }

  return data
}

export const api = {
  // Authentication Endpoints
  auth: {
    sendCode: (email) =>
      apiRequest('/auth/send-code', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),

    verifyCode: (email, code) =>
      apiRequest('/auth/verify-code', {
        method: 'POST',
        body: JSON.stringify({ email, code }),
      }),

    getMe: () =>
      apiRequest('/auth/me', {
        method: 'GET',
      }),
  },

  // Catalog Endpoints
  catalog: {
    getCategories: () =>
      apiRequest('/categories', {
        method: 'GET',
      }),

    getBestSelling: () =>
      apiRequest('/products/best-selling', {
        method: 'GET',
      }),
    getProducts: () => apiRequest('/products'),

    getFoodNeeds: () =>
      apiRequest('/food-needs', {
        method: 'GET',
      }),
  },

  // Newsletter Endpoints
  newsletter: {
    subscribe: (email) =>
      apiRequest('/newsletter/subscribe', {
        method: 'POST',
        body: JSON.stringify({ email }),
      }),
  },
}

export default api

