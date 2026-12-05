import { useEffect, useRef, useState } from 'react'
import { apiJson } from '../lib/api'
import './Chatbot.css'

const welcome = { role: 'assistant', content: 'Hi! I can help you find products, compare options, and answer questions about delivery, returns, and shopping at Electro Hub.' }
const money = (value) => `${Number(value || 0).toLocaleString('en-US')} EGP`

export default function Chatbot({ user, navigate }) {
  const [open, setOpen] = useState(false)
  const [pagesOpen, setPagesOpen] = useState(false)
  const [messages, setMessages] = useState([welcome])
  const [input, setInput] = useState('')
  const [busy, setBusy] = useState(false)
  const [error, setError] = useState('')
  const endRef = useRef(null)
  const pages = [['Home', '/'], ['Shop all', '/shop'], ['Categories', '/categories'], ['Brands', '/brands'], ['Wishlist', '/wishlist'], ['Shopping cart', '/cart'], ['Checkout', '/checkout'], ['Customer support', '/support'], ...(user ? [[user.role === 'admin' ? 'Admin dashboard' : 'My dashboard', user.role === 'admin' ? '/admin' : '/dashboard']] : [['My account', '/account'], ['Sign in', '/log-in'], ['Create account', '/sign-in']])]
  useEffect(() => { if (open) endRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' }) }, [messages, open, busy])

  async function send(event) {
    event?.preventDefault()
    const message = input.trim()
    if (!message || busy) return
    const next = [...messages, { role: 'user', content: message }]
    setMessages(next); setInput(''); setBusy(true); setError('')
    try {
      const result = await apiJson('/api/chat', { message, history: next.slice(-9, -1).map(({ role, content }) => ({ role, content })) })
      setMessages((current) => [...current, { role: 'assistant', content: result.reply, products: result.products || [] }])
    } catch (err) { setError(err.message || 'I could not send that right now. Please try again.') }
    finally { setBusy(false) }
  }

  return <div className="store-chatbot">
    {open && <section className="chat-window" aria-label="Electro Hub shopping assistant">
      <header className="chat-header"><span className="chat-avatar">✳</span><div><strong>Electro Hub assistant</strong><small>{user ? 'Personalized for your interests' : 'Product and store help'}</small></div><div className="chat-page-menu"><button className="chat-pages-toggle" onClick={() => setPagesOpen((value) => !value)} aria-expanded={pagesOpen}>Pages <span>⌄</span></button>{pagesOpen && <nav className="chat-pages-list" aria-label="Store pages">{pages.map(([label, href]) => <button key={href} onClick={() => { navigate(href); setPagesOpen(false) }}>{label}<span>↗</span></button>)}</nav>}</div><button className="chat-close" onClick={() => { setOpen(false); setPagesOpen(false) }} aria-label="Close chat">×</button></header>
      <div className="chat-messages" aria-live="polite">{messages.map((item, index) => <div key={`${index}-${item.role}`} className={`chat-message chat-message--${item.role}`}><p>{item.content}</p>{item.products?.length > 0 && <div className="chat-product-list">{item.products.map((product) => <button className="chat-product" key={product.id} onClick={() => { navigate(`/product/${encodeURIComponent(product.id)}`); setOpen(false) }}><img src={product.image} alt="" /><span><b>{product.name}</b><small>{product.brand} · {money(product.price)}</small></span><i>↗</i></button>)}</div>}</div>)}{busy && <div className="chat-message chat-message--assistant chat-typing">Looking through the store…</div>}<div ref={endRef} /></div>
      <form className="chat-compose" onSubmit={send}><input value={input} onChange={(event) => setInput(event.target.value)} placeholder="Ask about a product…" aria-label="Message the shopping assistant" maxLength={600} /><button type="submit" disabled={busy || !input.trim()} aria-label="Send message">↑</button></form>{error && <p className="chat-error" role="alert">{error}</p>}
      <footer className="chat-footnote">{user ? 'Your activity helps tailor recommendations to you.' : 'Sign in to get recommendations based on your activity.'}</footer>
    </section>}
    <button className={`chat-launcher${open ? ' is-open' : ''}`} onClick={() => setOpen((value) => !value)} aria-expanded={open} aria-label={open ? 'Close shopping assistant' : 'Open shopping assistant'}>{open ? '×' : <><span className="chat-launcher-spark">✳</span><span>Need a hand?</span></>}</button>
  </div>
}
