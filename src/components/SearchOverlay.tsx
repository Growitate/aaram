import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { Search, X } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { useLiveProducts, formatINR } from '../data/products';
import { EDITORIAL_EASE } from '../hooks/useReducedMotionConfig';

export function SearchOverlay() {
  const products = useLiveProducts();
  const { isSearchOpen, closeSearch } = useCart();
  const [query, setQuery] = useState('');

  useEffect(() => {
    if (!isSearchOpen) {
      setQuery('');
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') closeSearch();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isSearchOpen, closeSearch]);

  const results = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return products;
    return products.filter(
      (p) =>
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q)
    );
  }, [query, products]);

  return (
    <AnimatePresence>
      {isSearchOpen ? (
        <div
          className="fixed inset-0 z-50 flex items-start justify-center p-4 pt-20 sm:p-6 sm:pt-24"
          role="dialog"
          aria-modal="true"
          aria-label="Search AARAM catalog"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={closeSearch}
            className="fixed inset-0 bg-brown-900/45 backdrop-blur-[2px]"
          />

          <motion.div
            initial={{ opacity: 0, y: -16 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -16 }}
            transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
            className="relative z-10 w-full max-w-2xl overflow-hidden rounded-media border border-sand-300 bg-cream-white p-6"
          >
            <div className="flex items-center gap-3 border-b border-sand-300 pb-4">
              <Search className="h-5 w-5 shrink-0 text-brown-700" strokeWidth={1.5} aria-hidden="true" />
              <label htmlFor="aaram-search-input" className="sr-only">
                Search T-shirts and caps
              </label>
              <input
                id="aaram-search-input"
                type="search"
                autoFocus
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Search T-shirts, caps, oversized fits..."
                className="w-full bg-transparent text-base text-brown-900 placeholder:text-brown-700/60 focus:outline-none"
              />
              <button
                type="button"
                onClick={closeSearch}
                aria-label="Close search"
                className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-[10px] border border-sand-300 text-brown-900 hover:border-terracotta-500 hover:bg-terracotta-500 hover:text-cream-white"
              >
                <X className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            <div className="mt-5 max-h-[60vh] overflow-y-auto">
              <p className="micro-label mb-3 text-brown-700">
                {results.length} {results.length === 1 ? 'Product' : 'Products'}
              </p>

              {results.length === 0 ? (
                <p className="py-8 text-center text-sm text-brown-700">
                  No matching items found. Try &ldquo;Tee&rdquo; or &ldquo;Cap&rdquo;.
                </p>
              ) : (
                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {results.map((product) => (
                    <Link
                      key={product.id}
                      to={`/product/${product.slug}`}
                      onClick={closeSearch}
                      className="flex items-center gap-3.5 rounded-card border border-sand-300/70 bg-sand-50 p-2.5 transition-colors hover:border-camel-500 hover:bg-sand-100"
                    >
                      <div className="h-16 w-14 shrink-0 overflow-hidden rounded-xl bg-sand-100 p-1.5">
                        <img
                          src={product.image}
                          alt={product.name}
                          width={56}
                          height={64}
                          className="h-full w-full object-contain"
                        />
                      </div>
                      <div className="min-w-0 flex-1">
                        <p className="truncate font-display text-sm font-semibold text-brown-900">
                          {product.name}
                        </p>
                        <p className="text-xs text-brown-700">{product.category}</p>
                        <p className="mt-0.5 text-sm font-semibold tabular-nums text-brown-900">
                          {formatINR(product.price)}
                        </p>
                      </div>
                    </Link>
                  ))}
                </div>
              )}
            </div>
          </motion.div>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
