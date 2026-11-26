import { Link } from 'react-router-dom';
import { Instagram, Mail, MessageCircle } from 'lucide-react';
import { CONTACT_EMAIL, CONTACT_PHONE, buildWhatsAppUrl } from '../data/products';

export function Footer() {
  return (
    <footer className="border-t border-sand-300/15 bg-brown-900 text-cream-white">
      <div className="container-site py-16 md:py-24">
        {/* Large Brand Tagline Wordmark */}
        <div className="border-b border-sand-300/15 pb-12 md:pb-16">
          <p className="micro-label mb-3 text-sand-300">AARAM · Everyday Streetwear</p>
          <p className="font-display text-[clamp(34px,6.4vw,92px)] font-bold uppercase leading-[0.95] tracking-display text-cream-white">
            WEAR YOUR COMFORT
          </p>
        </div>

        {/* Columns */}
        <div className="grid grid-cols-1 gap-10 py-12 sm:grid-cols-2 lg:grid-cols-12 lg:gap-8">
          {/* Contact & Social */}
          <div className="lg:col-span-5">
            <Link
              to="/"
              aria-label="AARAM Home"
              className="mb-5 inline-block transition-opacity hover:opacity-90"
            >
              <img
                src="/images/aaram-logo-full-light.webp"
                alt="AARAM — Wear Your Comfort"
                width={1167}
                height={713}
                loading="lazy"
                decoding="async"
                className="h-24 w-auto sm:h-28"
              />
            </Link>
            <p className="micro-label mb-3 text-sand-300">Connect</p>
            <p className="max-w-sm text-sm leading-relaxed text-sand-100/80">
              Unisex T-shirts and caps made for everyday comfort. Honest fabrics, calm silhouettes, direct support.
            </p>
            <div className="mt-6 space-y-2 text-sm">
              <p>
                <span className="text-sand-300">WhatsApp / Phone: </span>
                <a
                  href={buildWhatsAppUrl('Hi AARAM, I would like to connect.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-cream-white underline-offset-4 hover:text-camel-500 hover:underline"
                >
                  +91 {CONTACT_PHONE}
                </a>
              </p>
              <p>
                <span className="text-sand-300">Email: </span>
                <a
                  href={`mailto:${CONTACT_EMAIL}`}
                  className="text-cream-white underline-offset-4 hover:text-camel-500 hover:underline"
                >
                  {CONTACT_EMAIL}
                </a>
              </p>
            </div>

            <div className="mt-6 flex items-center gap-3">
              <a
                href={buildWhatsAppUrl('Hello AARAM')}
                target="_blank"
                rel="noopener noreferrer"
                aria-label="Message AARAM on WhatsApp"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-sand-300/25 text-cream-white transition-colors hover:border-teal-500 hover:bg-teal-600 hover:text-cream-white"
              >
                <MessageCircle className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </a>
              <a
                href={`mailto:${CONTACT_EMAIL}`}
                aria-label="Email AARAM"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-sand-300/25 text-cream-white transition-colors hover:border-terracotta-500 hover:bg-terracotta-500 hover:text-cream-white"
              >
                <Mail className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </a>
              <Link
                to="/contact"
                aria-label="AARAM Instagram and social enquiries"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-sand-300/25 text-cream-white transition-colors hover:border-ochre-500 hover:bg-ochre-500 hover:text-brown-900"
              >
                <Instagram className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </Link>
            </div>
          </div>

          {/* Shop */}
          <div className="lg:col-span-2 lg:col-start-7">
            <p className="micro-label mb-4 text-sand-300">Shop</p>
            <ul className="space-y-3 text-sm text-sand-100/85">
              <li>
                <Link to="/shop" className="inline-block py-0.5 hover:text-camel-500">
                  All Products
                </Link>
              </li>
              <li>
                <Link to="/shop?category=T-Shirts" className="inline-block py-0.5 hover:text-camel-500">
                  T-Shirts
                </Link>
              </li>
              <li>
                <Link to="/shop?category=Caps" className="inline-block py-0.5 hover:text-camel-500">
                  Caps
                </Link>
              </li>
            </ul>
          </div>

          {/* Company */}
          <div className="lg:col-span-2">
            <p className="micro-label mb-4 text-sand-300">Company</p>
            <ul className="space-y-3 text-sm text-sand-100/85">
              <li>
                <Link to="/about" className="inline-block py-0.5 hover:text-camel-500">
                  About AARAM
                </Link>
              </li>
              <li>
                <Link to="/contact" className="inline-block py-0.5 hover:text-camel-500">
                  Contact Us
                </Link>
              </li>
              <li>
                <a
                  href={buildWhatsAppUrl('Hi AARAM, I need help with sizing.')}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="inline-block py-0.5 hover:text-camel-500"
                >
                  WhatsApp Support
                </a>
              </li>
            </ul>
          </div>

          {/* Legal */}
          <div className="lg:col-span-3">
            <p className="micro-label mb-4 text-sand-300">Legal</p>
            <ul className="space-y-3 text-sm text-sand-100/85">
              <li>
                <Link to="/refund-policy" className="inline-block py-0.5 hover:text-camel-500">
                  Refund Policy
                </Link>
              </li>
              <li>
                <Link to="/terms" className="inline-block py-0.5 hover:text-camel-500">
                  Terms &amp; Conditions
                </Link>
              </li>
              <li>
                <Link to="/privacy" className="inline-block py-0.5 hover:text-camel-500">
                  Privacy Policy
                </Link>
              </li>
            </ul>
          </div>
        </div>

        {/* Bottom Copyright */}
        <div className="flex flex-col gap-3 border-t border-sand-300/15 pt-8 text-xs text-sand-300 sm:flex-row sm:items-center sm:justify-between">
          <p>© {new Date().getFullYear()} AARAM. All rights reserved.</p>
          <p className="micro-label text-sand-300">
            Built by <span className="text-cream-white">Growitate</span>
          </p>
        </div>
      </div>
    </footer>
  );
}
