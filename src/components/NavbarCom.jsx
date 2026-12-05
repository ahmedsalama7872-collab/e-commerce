import { useState } from "react";
import "./NavbarCom.css";
import logo from "../assets/Gemini_Generated_Image_ni490eni490eni49.png";

function Icon({ name, size = 20, strokeWidth = 1.8 }) {
  const common = {
    width: size,
    height: size,
    viewBox: "0 0 24 24",
    fill: "none",
    stroke: "currentColor",
    strokeWidth,
    strokeLinecap: "round",
    strokeLinejoin: "round",
    "aria-hidden": true,
  };

  const paths = {
    phone: <path d="M7.1 3.8 9.4 3a1.5 1.5 0 0 1 1.8.8l1 2.4a1.5 1.5 0 0 1-.4 1.7l-1.3 1.1a14 14 0 0 0 4.5 4.5l1.1-1.3a1.5 1.5 0 0 1 1.7-.4l2.4 1a1.5 1.5 0 0 1 .8 1.8l-.8 2.3a2 2 0 0 1-2 1.4A15.5 15.5 0 0 1 4.6 5.8a2 2 0 0 1 1.4-2Z" />,
    mail: <><rect x="3" y="5" width="18" height="14" rx="2" /><path d="m4 7 8 6 8-6" /></>,
    search: <><circle cx="10.8" cy="10.8" r="6.3" /><path d="m15.5 15.5 4.2 4.2" /></>,
    chevron: <path d="m6 9 6 6 6-6" />,
    user: <><circle cx="12" cy="8" r="3.2" /><path d="M5.5 20a6.5 6.5 0 0 1 13 0" /></>,
    heart: <path d="M20.3 8.8c0 4.3-8.3 10-8.3 10s-8.3-5.7-8.3-10a4.3 4.3 0 0 1 8.3-1.5 4.3 4.3 0 0 1 8.3 1.5Z" />,
    cart: <><path d="M3 4h2l2.1 11.1a2 2 0 0 0 2 1.6h8.7a2 2 0 0 0 1.9-1.5L21 8H6" /><circle cx="9.5" cy="20" r="1" /><circle cx="17.5" cy="20" r="1" /></>,
    headset: <><path d="M4 13v-2a8 8 0 0 1 16 0v2" /><rect x="3" y="12" width="4" height="7" rx="2" /><rect x="17" y="12" width="4" height="7" rx="2" /><path d="M17 19a4 4 0 0 1-4 2h-1" /></>,
    truck: <><path d="M3 7h11v10H3zM14 10h4l3 3v4h-7z" /><circle cx="7.5" cy="18" r="1.5" /><circle cx="17.5" cy="18" r="1.5" /></>,
    gift: <><rect x="3" y="10" width="18" height="11" rx="1" /><path d="M2 7h20v3H2zM12 7v14M12 7H8.5a2.5 2.5 0 1 1 2.5-2.5V7Zm0 0h3.5a2.5 2.5 0 1 0-2.5-2.5V7Z" /></>,
    menu: <path d="M4 6h16M4 12h16M4 18h16" />,
  };

  return <svg {...common}>{paths[name]}</svg>;
}

function ElectroHubLogo({ navigate }) {
  return (
    <a className="freshcart-brand" href="/" onClick={(event) => { event.preventDefault(); navigate('/') }} aria-label="Electro Hub home">
      <img className="freshcart-brand__mark" src={logo} alt="" />
      <span>Electro Hub</span>
    </a>
  );
}

const navItems = [["Home", "/"], ["Shop", "/shop"], ["Categories", "/categories"], ["Brands", "/brands"]];

export default function NavbarCom({ navigate = () => {}, path = '/', cart = [], wishlist = [], user, signOut = () => {} }) {
  const [menuOpen, setMenuOpen] = useState(false);

  return (
    <header className="freshcart-header">
      <div className="freshcart-contact">
        <div className="freshcart-container freshcart-contact__inner">
          <div className="freshcart-promos">
            <span><span className="freshcart-promo-icon"><Icon name="truck" size={15} /></span>Free Shipping on Orders 500 EGP</span>
            <span><span className="freshcart-promo-icon"><Icon name="gift" size={15} /></span>New Arrivals Daily</span>
          </div>
          <div className="freshcart-contact__links">
            <a href="tel:+18001234567"><Icon name="phone" size={15} /> <span>+1 (800) 123-4567</span></a>
            <span className="freshcart-contact__divider" aria-hidden="true" />
            <a href="mailto:support@freshcart.com"><Icon name="mail" size={15} /> <span>support@freshcart.com</span></a>
          </div>
          <div className="freshcart-auth-links">
            {user ? <><a href={user.role === 'admin' ? '/admin' : '/dashboard'} onClick={(event) => { event.preventDefault(); navigate(user.role === 'admin' ? '/admin' : '/dashboard') }}>{user.name}</a><button type="button" onClick={signOut}>Sign out</button></> : <><a href="/sign-in" onClick={(event) => { event.preventDefault(); navigate('/sign-in') }}>Create account</a><a href="/log-in" onClick={(event) => { event.preventDefault(); navigate('/log-in') }}>Log In</a></>}
          </div>
        </div>
      </div>

      <div className="freshcart-main-row">
        <div className="freshcart-container freshcart-main-row__inner">
          <ElectroHubLogo navigate={navigate} />

          <form className="freshcart-search" role="search" onSubmit={(event) => { event.preventDefault(); const query = event.currentTarget.elements.q.value; navigate(`/shop${query ? `?q=${encodeURIComponent(query)}` : ''}`) }}>
            <input name="q" type="search" placeholder="Search for products, brands and more..." aria-label="Search for products, brands and more" />
            <button type="submit" aria-label="Search"><Icon name="search" size={19} strokeWidth={2.1} /></button>
          </form>

          <button
            className="freshcart-menu-toggle"
            type="button"
            aria-label={menuOpen ? "Close navigation" : "Open navigation"}
            aria-expanded={menuOpen}
            onClick={() => setMenuOpen((open) => !open)}
          >
            <Icon name="menu" size={24} />
          </button>

          <nav className={`freshcart-nav${menuOpen ? " is-open" : ""}`} aria-label="Main navigation">
            {navItems.map(([item, href]) => (
              <a className={`freshcart-nav__link${path === href || (href !== '/' && path.startsWith(href)) ? " is-active" : ""}`} href={href} onClick={(event) => { event.preventDefault(); navigate(href); setMenuOpen(false) }} key={item}>
                {item}
                {item === "Categories" && <Icon name="chevron" size={15} />}
              </a>
            ))}
            <a className="freshcart-nav__link freshcart-nav__mobile" href={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/account'} onClick={(event) => { event.preventDefault(); navigate(user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/account'); setMenuOpen(false) }}>My account</a>
            <a className="freshcart-nav__link freshcart-nav__mobile" href="/wishlist" onClick={(event) => { event.preventDefault(); navigate('/wishlist'); setMenuOpen(false) }}>Wishlist ({wishlist.length})</a>
            <a className="freshcart-nav__link freshcart-nav__mobile" href="/cart" onClick={(event) => { event.preventDefault(); navigate('/cart'); setMenuOpen(false) }}>Cart ({cart.reduce((sum, item) => sum + item.quantity, 0)})</a>
          </nav>

          <a className="freshcart-support" href="/support" onClick={(event) => { event.preventDefault(); navigate('/support') }}>
            <span className="freshcart-support__icon"><Icon name="headset" size={18} strokeWidth={2} /></span>
            <span><strong>Support</strong><small>24/7 Help</small></span>
          </a>

          <div className="freshcart-actions" aria-label="Account actions">
            <a href={user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/account'} onClick={(event) => { event.preventDefault(); navigate(user ? (user.role === 'admin' ? '/admin' : '/dashboard') : '/account') }} aria-label="My account"><Icon name="user" /></a>
            <a href="/wishlist" onClick={(event) => { event.preventDefault(); navigate('/wishlist') }} aria-label="Wishlist"><Icon name="heart" /><span className="nav-count">{wishlist.length}</span></a>
            <a href="/cart" onClick={(event) => { event.preventDefault(); navigate('/cart') }} aria-label="Shopping cart" className="freshcart-cart"><Icon name="cart" /><span>{cart.reduce((sum, item) => sum + item.quantity, 0)}</span></a>
          </div>
        </div>
      </div>
    </header>
  );
}
