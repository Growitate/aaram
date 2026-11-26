import { useEffect, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, ShoppingBag, X, Menu } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { EDITORIAL_EASE, useReducedMotionConfig } from '../hooks/useReducedMotionConfig';
import { CONTACT_EMAIL, CONTACT_PHONE, buildWhatsAppUrl } from '../data/products';

const NAV_LINKS = [
  { label: 'Home', to: '/' },
  { label: 'Shop All', to: '/shop' },
  { label: 'T-Shirts', to: '/shop?category=T-Shirts' },
  { label: 'Caps', to: '/shop?category=Caps' },
  { label: 'About', to: '/about' },
  { label: 'Contact', to: '/contact' },
];

export function Navbar() {
  const { totalItems, openCart, openSearch } = useCart();
  const { pathname } = useLocation();
  const prefersReduced = useReducedMotionConfig();
  const [scrolled, setScrolled] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);

  const isHome = pathname === '/';
  const isOverDarkHero = isHome && !scrolled && !menuOpen;

  useEffect(() => {
    const onScroll = () => {
      setScrolled(window.scrollY > 80);
    };
    onScroll();
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    setMenuOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (!menuOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [menuOpen]);

  const headerBg = isOverDarkHero
    ? 'bg-transparent border-b border-transparent'
    : 'bg-sand-50/90 backdrop-blur-[12px] border-b border-sand-300';

  const headerHeight = scrolled ? 'h-16' : 'h-20';
  const logoHeight = scrolled ? 'h-10 sm:h-11' : 'h-11 sm:h-[52px]';

  const iconButtonClass = [
    'relative inline-flex h-11 w-11 items-center justify-center rounded-[10px]',
    'transition-colors duration-200 ease-editorial',
    isOverDarkHero
      ? 'text-cream-white hover:bg-cream-white/15'
      : 'text-brown-900 hover:bg-sand-100 hover:text-terracotta-500',
    'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500',
  ].join(' ');

  return (
    <>
      <header
        className={`fixed inset-x-0 top-0 z-40 transition-all duration-300 ease-out ${headerBg}`}
      >
        <nav
          aria-label="Primary navigation"
          className={`container-site flex items-center justify-between transition-[height] duration-300 ease-out ${headerHeight}`}
        >
          {/* Left: Menu trigger */}
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={() => setMenuOpen(true)}
              aria-label="Open navigation menu"
              aria-expanded={menuOpen}
              className={[
                'group inline-flex h-11 w-11 items-center justify-center rounded-[12px] border transition-all duration-200 ease-editorial',
                isOverDarkHero
                  ? 'border-cream-white/40 bg-brown-900/25 text-cream-white backdrop-blur-sm hover:border-ochre-500 hover:bg-ochre-500 hover:text-brown-900'
                  : 'border-sand-300 bg-cream-white text-brown-900 hover:border-terracotta-500 hover:bg-terracotta-500 hover:text-cream-white',
                'focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500',
              ].join(' ')}
            >
              <Menu
                className="h-5 w-5"
                strokeWidth={1.6}
                aria-hidden="true"
              />
            </button>
          </div>

          {/* Center: Brand Logo */}
          <Link
            to="/"
            className="relative inline-flex items-center justify-center rounded-[10px] py-1 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500"
            aria-label="AARAM Home"
          >
            <img
              src="/images/aaram-logo-dark.webp"
              alt="AARAM"
              width={1119}
              height={579}
              fetchPriority="high"
              className={`w-auto select-none transition-all duration-300 ${logoHeight} ${
                isOverDarkHero ? 'opacity-0' : 'opacity-100'
              }`}
            />
            <img
              src="/images/aaram-logo-light.webp"
              alt=""
              aria-hidden="true"
              width={1119}
              height={579}
              fetchPriority="high"
              className={`pointer-events-none absolute inset-0 m-auto w-auto select-none transition-all duration-300 ${logoHeight} ${
                isOverDarkHero ? 'opacity-100' : 'opacity-0'
              }`}
            />
          </Link>

          {/* Right: Search & Cart */}
          <div className="flex items-center gap-0.5 sm:gap-1">
            <button
              type="button"
              onClick={openSearch}
              aria-label="Search products"
              className={iconButtonClass}
            >
              <Search className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
            </button>

            <button
              type="button"
              onClick={openCart}
              aria-label={`Open shopping bag (${totalItems} items)`}
              className={iconButtonClass}
            >
              <ShoppingBag className="h-6 w-6" strokeWidth={1.5} aria-hidden="true" />
              {totalItems > 0 ? (
                <span
                  aria-hidden="true"
                  className="absolute right-0.5 top-0.5 flex h-4 min-w-[16px] items-center justify-center rounded-[4px] bg-terracotta-500 px-1 text-[10px] font-bold tabular-nums text-cream-white ring-2 ring-sand-50"
                >
                  {totalItems}
                </span>
              ) : null}
            </button>
          </div>
        </nav>
      </header>

      {/* Full-screen editorial navigation overlay */}
      <AnimatePresence>
        {menuOpen ? (
          <motion.div
            key="nav-overlay"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: prefersReduced ? 0.15 : 0.3, ease: EDITORIAL_EASE }}
            className="fixed inset-0 z-50 flex flex-col justify-between bg-brown-900 text-cream-white"
            role="dialog"
            aria-modal="true"
            aria-label="Site navigation"
          >
            {/* Overlay Top Bar */}
            <div className="container-site flex h-20 items-center justify-between border-b border-sand-300/15">
              <button
                type="button"
                onClick={() => setMenuOpen(false)}
                aria-label="Close navigation menu"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[12px] border border-sand-300/30 text-cream-white transition-colors hover:border-ochre-500 hover:bg-ochre-500 hover:text-brown-900"
              >
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>

              <img
                src="/images/aaram-logo-light.webp"
                alt="AARAM"
                width={1119}
                height={579}
                className="h-11 w-auto select-none sm:h-12"
              />

              <div className="w-11" aria-hidden="true" />
            </div>

            {/* Staggered Links */}
            <div className="container-site flex flex-1 flex-col justify-center py-8">
              <p className="micro-label mb-6 text-ochre-500">Navigation</p>
              <ul className="grid grid-cols-1 gap-3 md:grid-cols-2 md:gap-y-4">
                {NAV_LINKS.map((item, idx) => (
                  <li key={item.to} className="overflow-hidden">
                    <motion.div
                      initial={prefersReduced ? { opacity: 0 } : { y: '100%', opacity: 0 }}
                      animate={{ y: '0%', opacity: 1 }}
                      exit={prefersReduced ? { opacity: 0 } : { y: '40%', opacity: 0 }}
                      transition={{
                        duration: prefersReduced ? 0.15 : 0.5,
                        delay: prefersReduced ? 0 : 0.05 + idx * 0.05,
                        ease: EDITORIAL_EASE,
                      }}
                    >
                      <Link
                        to={item.to}
                        onClick={() => setMenuOpen(false)}
                        className="group inline-flex items-baseline gap-4 font-display text-4xl font-bold uppercase tracking-display text-cream-white transition-colors hover:text-ochre-500 sm:text-5xl md:text-6xl"
                      >
                        <span className="text-xs font-medium tracking-micro text-terracotta-400">
                          0{idx + 1}
                        </span>
                        <span>{item.label}</span>
                      </Link>
                    </motion.div>
                  </li>
                ))}
              </ul>
            </div>

            {/* Overlay Footer Details */}
            <div className="container-site flex flex-col gap-4 border-t border-sand-300/15 py-6 text-xs text-sand-300 sm:flex-row sm:items-center sm:justify-between">
              <div className="flex flex-wrap items-center gap-6">
                <a
                  href={buildWhatsAppUrl('Hi AARAM team, I have a question.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="hover:text-cream-white"
                >
                  WhatsApp: +91 {CONTACT_PHONE}
                </a>
                <a href={`mailto:${CONTACT_EMAIL}`} className="hover:text-cream-white">
                  {CONTACT_EMAIL}
                </a>
              </div>
              <div className="flex items-center gap-5">
                <Link to="/refund-policy" onClick={() => setMenuOpen(false)} className="hover:text-cream-white">
                  Refund Policy
                </Link>
                <Link to="/terms" onClick={() => setMenuOpen(false)} className="hover:text-cream-white">
                  Terms
                </Link>
                <Link to="/privacy" onClick={() => setMenuOpen(false)} className="hover:text-cream-white">
                  Privacy
                </Link>
              </div>
            </div>
          </motion.div>
        ) : null}
      </AnimatePresence>
    </>
  );
}
