import { useEffect, useState } from 'react'
import './Home.css'

const slides = [
  {
    eyebrow: 'TECH THAT MOVES YOU',
    title: 'Upgrade your\neveryday.',
    description: 'Discover the devices that keep you connected, productive, and ready for what’s next.',
    category: 'Laptops',
    image: 'https://images.unsplash.com/photo-1657524433787-a30cefc92661?auto=format&fit=crop&w=1800&q=85',
    alt: 'Laptop on a desk',
    number: '01',
  },
  {
    eyebrow: 'MADE TO KEEP YOU CONNECTED',
    title: 'More power\nin your pocket.',
    description: 'Find your next phone, from brilliant displays to cameras that capture every detail.',
    category: 'Smartphones',
    image: 'https://images.unsplash.com/photo-1505468726633-0069fc52f4b9?auto=format&fit=crop&w=1800&q=85',
    alt: 'Smartphone',
    number: '02',
  },
  {
    eyebrow: 'YOUR SOUND. YOUR SPACE.',
    title: 'Hear every\ndetail.',
    description: 'Bring your playlists, calls, and favorite moments closer with audio made for you.',
    category: 'Headphones',
    image: 'https://images.unsplash.com/photo-1505740420928-5e560c06d30e?auto=format&fit=crop&w=1800&q=85',
    alt: 'Wireless headphones',
    number: '03',
  },
]

export default function Home() {
  const [active, setActive] = useState(0)

  useEffect(() => {
    const timer = window.setInterval(() => {
      setActive((current) => (current + 1) % slides.length)
    }, 6000)
    return () => window.clearInterval(timer)
  }, [])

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
          <a className="home-hero__cta" href="#featured-products">Shop {slide.category}<span aria-hidden="true">↗</span></a>
          <div className="home-hero__meta"><span>CURATED FOR YOU</span><span>{slide.number} <i /> 0{slides.length}</span></div>
        </div>

        <div className="home-hero__controls" aria-label="Carousel controls">
          <button type="button" onClick={() => changeSlide(-1)} aria-label="Previous slide">←</button>
          <div className="home-hero__dots">
            {slides.map((item, index) => (
              <button key={item.number} type="button" className={active === index ? 'is-active' : ''} onClick={() => setActive(index)} aria-label={`Show slide ${index + 1}`} aria-current={active === index ? 'true' : undefined} />
            ))}
          </div>
          <button type="button" onClick={() => changeSlide(1)} aria-label="Next slide">→</button>
        </div>
        <span className="home-hero__index">ELECTRO HUB <b>•</b> {slide.category.toUpperCase()}</span>
      </section>
      <section className="home-followup" id="featured-products" aria-label="Featured products">
        <span>MADE FOR YOUR EVERYDAY</span>
        <h2>Find your next favorite.</h2>
      </section>
    </main>
  )
}
