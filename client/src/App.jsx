import React, { useEffect, useState } from 'react'
import { useAuthStore, useCartStore } from './store'
import Home from './user/pages/Home'
import Login from './user/pages/Login'
import ShopPage from './user/pages/ShopPage'
import Admin from './admin/Admin'
import CatalogPage from './user/pages/CatalogPage'

export default function App() {
  const [route, setRoute] = useState(window.location.hash)
  const { initAuth, token, isLoading } = useAuthStore()
  const { initialize, error, refresh } = useCartStore()
  useEffect(() => {
    initAuth()
  }, [initAuth])
  useEffect(() => {
    if (!isLoading) initialize()
  }, [initialize, token, isLoading])
  useEffect(() => {
    const sync = () => setRoute(window.location.hash)
    window.addEventListener('hashchange', sync)
    return () => window.removeEventListener('hashchange', sync)
  }, [])
  useEffect(() => {
    if (route === '#best-selling') document.getElementById('best-selling')?.scrollIntoView()
    else window.scrollTo(0, 0)
  }, [route])
  return (
    <>
      {route === '#admin' ? (
        <Admin />
      ) : route === '#shop' || route.startsWith('#shop/') || route.startsWith('#shop?') ? (
        <CatalogPage
          key={route}
          categoryId={route.startsWith('#shop/') ? decodeURIComponent(route.slice(6)) : ''}
          initialSearch={route.startsWith('#shop?') ? new URLSearchParams(route.slice(6)).get('q') || '' : ''}
        />
      ) : route === '#login' ? (
        <Login />
      ) : route === '#cart' || route.startsWith('#product/') ? (
        <ShopPage key={route} id={route.startsWith('#product/') ? route.slice(9) : null} />
      ) : (
        <Home />
      )}
      {error && (
        <div
          role="alert"
          className="fixed bottom-4 left-4 z-50 rounded-lg bg-white shadow-lg border border-red-200 p-3 text-sm"
        >
          Cart unavailable. {error}{' '}
          <button onClick={refresh} className="underline">
            Retry
          </button>
        </div>
      )}
    </>
  )
}
