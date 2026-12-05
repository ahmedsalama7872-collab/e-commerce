import { useCallback, useEffect, useState } from 'react'
import Layout from './Layout'
import { api, apiJson } from './lib/api'

const readCart = () => { try { return JSON.parse(localStorage.getItem('electro-cart') || '[]') } catch { return [] } }

export default function App() {
  const [path, setPath] = useState(window.location.pathname + window.location.search)
  const [user, setUser] = useState(null)
  const [products, setProducts] = useState([])
  const [categories, setCategories] = useState([])
  const [cart, setCart] = useState(readCart)
  const [wishlist, setWishlist] = useState([])
  const [notice, setNotice] = useState('')

  useEffect(() => {
    const onPopState = () => setPath(window.location.pathname + window.location.search)
    window.addEventListener('popstate', onPopState)
    return () => window.removeEventListener('popstate', onPopState)
  }, [])

  const loadAccountData = useCallback(async (account, mergeGuestCart = false) => {
    if (!account) { setWishlist([]); return }
    if (mergeGuestCart) {
      await Promise.all(readCart().map((item) => apiJson(`/api/cart/${encodeURIComponent(item.id)}`, { quantity: item.quantity }, 'PUT').catch(() => {})))
    }
    const [saved, basket] = await Promise.all([api('/api/favorites'), api('/api/cart')])
    setWishlist(saved.items.map((item) => item.id))
    const nextCart = basket.items
    setCart(nextCart)
    localStorage.setItem('electro-cart', JSON.stringify(nextCart))
  }, [])

  useEffect(() => {
    let active = true
    Promise.all([api('/api/products?limit=8'), api('/api/categories'), api('/api/me')])
      .then(async ([catalog, categoryData, session]) => {
        if (!active) return
        setProducts(catalog.items)
        setCategories(categoryData.items)
        setUser(session.user)
        if (session.user) await loadAccountData(session.user, true)
      })
      .catch((error) => { if (active) setNotice(`Store API unavailable: ${error.message}`) })
    return () => { active = false }
  }, [loadAccountData])

  const navigate = (to) => {
    if (!to) return
    window.history.pushState({}, '', to)
    setPath(window.location.pathname + window.location.search)
    window.scrollTo({ top: 0, behavior: 'smooth' })
  }

  const authenticate = async (mode, details) => {
    const endpoint = mode === 'register' ? '/api/auth/register' : '/api/auth/login'
    const result = await apiJson(endpoint, details)
    setUser(result.user)
    await loadAccountData(result.user, true)
    setNotice(`Welcome${result.user.name ? `, ${result.user.name}` : ''}.`)
    navigate(result.user.role === 'admin' ? '/admin' : '/dashboard')
  }

  const signOut = async () => {
    await apiJson('/api/auth/logout', {})
    setUser(null)
    setWishlist([])
    setCart([])
    localStorage.removeItem('electro-cart')
    navigate('/')
    setNotice('You have signed out.')
  }

  const updateWishlist = async (next) => {
    if (!user) { setNotice('Sign in to save products to your personal wishlist.'); navigate('/sign-in'); return }
    const added = next.filter((id) => !wishlist.includes(id))
    const removed = wishlist.filter((id) => !next.includes(id))
    setWishlist(next)
    try {
      await Promise.all([...added.map((id) => apiJson(`/api/favorites/${encodeURIComponent(id)}`, {}, 'PUT')), ...removed.map((id) => api(`/api/favorites/${encodeURIComponent(id)}`, { method: 'DELETE' }))])
    } catch (error) { setNotice(error.message); loadAccountData(user).catch(() => {}) }
  }

  const updateCart = async (next) => {
    setCart(next)
    localStorage.setItem('electro-cart', JSON.stringify(next))
    if (!user) return
    const changedIds = new Set([...cart, ...next].map((item) => item.id))
    try {
      await Promise.all([...changedIds].map((id) => apiJson(`/api/cart/${encodeURIComponent(id)}`, { quantity: next.find((item) => item.id === id)?.quantity || 0 }, 'PUT')))
    } catch (error) { setNotice(error.message) }
  }

  const placeOrder = async (details) => {
    const result = await apiJson('/api/orders', details)
    setCart([])
    localStorage.removeItem('electro-cart')
    return result
  }

  return <Layout path={path} navigate={navigate} user={user} products={products} categories={categories} cart={cart} wishlist={wishlist} updateCart={updateCart} updateWishlist={updateWishlist} authenticate={authenticate} signOut={signOut} placeOrder={placeOrder} notice={notice} clearNotice={() => setNotice('')} />
}
