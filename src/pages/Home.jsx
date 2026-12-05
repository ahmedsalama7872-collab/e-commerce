import { useEffect, useState } from 'react'
import './Home.css'

const slides = [
  {
    eyebrow: 'TECH THAT MOVES YOU',
    title: 'Upgrade your\neveryday.',
    description: 'Discover the devices that keep you connected, productive, and ready for what’s next.',
    category: 'Computers',
    image: 'https://images.unsplash.com/photo-1657524433787-a30cefc92661?auto=format&fit=crop&w=1800&q=85',
    alt: 'Laptop on a desk',
    number: '01',
  },
  {
    eyebrow: 'MADE TO KEEP YOU CONNECTED',
    title: 'More power\nin your pocket.',
    description: 'Find your next phone, from brilliant displays to cameras that capture every detail.',
    category: 'Phones & Accessories',
    image: 'https://images.unsplash.com/photo-1505468726633-0069fc52f4b9?auto=format&fit=crop&w=1800&q=85',
    alt: 'Smartphone',
    number: '02',
  },
  {
    eyebrow: 'YOUR SOUND. YOUR SPACE.',
    title: 'Hear every\ndetail.',
    description: 'Bring your playlists, calls, and favorite moments closer with audio made for you.',
    category: 'Audio',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1800&q=85',
    alt: 'Wireless headphones',
    number: '03',
  },
]

const homeCategories = [
  { name: 'Laptops', detail: 'Make room for big ideas', icon: '⌨', color: 'sand' },
  { name: 'Smartphones', detail: 'Your world, closer', icon: '▯', color: 'blue' },
  { name: 'Audio', detail: 'Find your frequency', icon: '♫', color: 'green' },
  { name: 'Wearables', detail: 'A little more in sync', icon: '◷', color: 'rose' },
]
const formatPrice = (amount, status) => status && status !== 'available' ? 'Price unavailable' : `${Number(amount || 0).toLocaleString('en-US')} EGP`

export default function Home({ navigate = () => {}, products = [], categories = [], cart = [], updateCart = () => {}, wishlist = [], updateWishlist = () => {} }) {
  const [active, setActive] = useState(0)
  const [paused, setPaused] = useState(false)

  useEffect(() => {
    if (paused || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [paused])

  const changeSlide = (direction) => {
    setActive((current) => (current + direction + slides.length) % slides.length)
  }

  const slide = slides[active]

  return (
    <main className="home-page">
      <section className="home-hero" aria-roledescription="carousel" aria-label="Featured products">
        <div className="home-hero__image" key={slide.image}>
          <img src={slide.image} alt={slide.alt} />
        </div>
        <div className="home-hero__shade" />
        <div className="home-hero__content" key={slide.number}>
          <span className="home-hero__eyebrow"><i />{slide.eyebrow}</span>
          <h1>{slide.title.split('\n').map((line, index) => <span key={line}>{line}{index === 0 && <br />}</span>)}</h1>
          <p>{slide.description}</p>
          <a className="home-hero__cta" href={`/category/${encodeURIComponent(slide.category)}`} onClick={(event) => { event.preventDefault(); navigate(`/category/${encodeURIComponent(slide.category)}`) }}>Shop {slide.category}<span aria-hidden="true">↗</span></a>
          <div className="home-hero__meta"><span>CURATED FOR YOU</span><span>{slide.number} <i /> 0{slides.length}</span></div>
        </div>

        <nav className="home-hero__tabs" aria-label="Featured collections">
          {slides.map((item, index) => (
            <button key={item.number} type="button" className={active === index ? 'is-active' : ''} onClick={() => setActive(index)} aria-label={`Show ${item.category}`} aria-current={active === index ? 'true' : undefined}>
              <span>{item.number}</span><b>{item.category}</b>
            </button>
          ))}
        </nav>
        <div className="home-hero__controls" aria-label="Carousel controls">
          <button type="button" onClick={() => changeSlide(-1)} aria-label="Previous slide">←</button>
          <button type="button" onClick={() => setPaused((value) => !value)} aria-label={paused ? 'Play carousel' : 'Pause carousel'}>{paused ? '▶' : 'Ⅱ'}</button>
          <button type="button" onClick={() => changeSlide(1)} aria-label="Next slide">→</button>
        </div>
        <span className="home-hero__index">ELECTRO HUB <b>•</b> {slide.category.toUpperCase()}</span>
      </section>
      <section className="home-trust-strip" aria-label="Shopping benefits"><div><span>01</span><b>Curated with care</b><small>Technology for real life</small></div><div><span>02</span><b>Simple, secure checkout</b><small>A smoother way to shop</small></div><div><span>03</span><b>Support when you need it</b><small>Real help, every step</small></div></section>
      <section className="home-categories home-section"><div className="home-section__heading"><div><span>MADE FOR YOUR EVERYDAY</span><h2>A good place to start.</h2></div><a href="/categories" onClick={(event) => { event.preventDefault(); navigate('/categories') }}>All categories <b>→</b></a></div><div className="home-category-grid">{categories.length ? categories.slice(0, 4).map((entry, index) => { const icons = ['⌨', '▯', '♫', '▤']; const colors = ['sand', 'blue', 'green', 'rose']; return <button key={entry.category} className={`home-category home-category--${colors[index]}`} onClick={() => navigate(`/category/${encodeURIComponent(entry.category)}`)}><span>{icons[index]}</span><strong>{entry.category}</strong><small>{entry.count} carefully selected products</small><b>↗</b></button> }) : homeCategories.map((item) => <button key={item.name} className={`home-category home-category--${item.color}`} onClick={() => navigate(`/category/${item.name}`)}><span>{item.icon}</span><strong>{item.name}</strong><small>{item.detail}</small><b>↗</b></button>)}</div></section>
      <section className="home-products home-section" id="featured-products"><div className="home-section__heading"><div><span>GOOD THINGS, PICKED FOR YOU</span><h2>Explore the ABO collection.</h2></div><a href="/shop" onClick={(event) => { event.preventDefault(); navigate('/shop') }}>Explore all products <b>→</b></a></div><div className="home-product-grid">{products.map((product) => { const saved = wishlist.includes(product.id); return <article key={product.id} className="home-product-card"><button className={`home-product-heart${saved ? ' is-saved' : ''}`} aria-label={saved ? 'Remove from wishlist' : 'Save to wishlist'} onClick={() => updateWishlist(saved ? wishlist.filter((id) => id !== product.id) : [...wishlist, product.id])}>{saved ? '♥' : '♡'}</button><button className="home-product-image" onClick={() => navigate(`/product/${product.id}`)}><img src={product.image} alt={product.name} /><span>{product.tag}</span></button><div className="home-product-info"><small>{product.brand} · {product.category}</small><a href={`/product/${product.id}`} onClick={(event) => { event.preventDefault(); navigate(`/product/${product.id}`) }}>{product.name}</a>{Number(product.rating) > 0 && <div className="home-product-rating"><b>★★★★★</b> {product.rating}</div>}<div className="home-product-prices"><strong>{formatPrice(product.price, product.priceStatus)}</strong>{product.old && <del>{formatPrice(product.old)}</del>}</div><button className="home-add-cart" disabled={product.stockStatus !== 'in_stock'} onClick={() => { const found = cart.find((item) => item.id === product.id); updateCart(found ? cart.map((item) => item.id === product.id ? { ...item, quantity: item.quantity + 1 } : item) : [...cart, { id: product.id, quantity: 1 }]) }}>{product.stockStatus === 'in_stock' ? '＋ Add to cart' : '♡ Save for later'}</button></div></article> })}</div></section>
      <section className="home-promo"><div><span>THE LITTLE THINGS, INCLUDED</span><h2>Good service comes<br />with the good stuff.</h2><p>Free delivery over 500 EGP, easy returns, and real people ready to help.</p><button onClick={() => navigate('/support')}>Meet your support team <b>↗</b></button></div><div className="home-promo__art"><span>✳</span><b>GOOD<br />CHOICES.</b><i>Electro Hub · Since day one</i></div></section>
      <section className="home-benefits"><div><span>↗</span><strong>Free delivery</strong><small>On orders over 500 EGP</small></div><div><span>♧</span><strong>Only the real thing</strong><small>Authentic, carefully selected</small></div><div><span>↺</span><strong>Easy returns</strong><small>Simple, stress-free process</small></div><div><span>◎</span><strong>Here around the clock</strong><small>Friendly 24/7 support</small></div></section>
    </main>
  )
}
