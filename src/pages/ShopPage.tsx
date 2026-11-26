import { useEffect, useMemo, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { useLiveProducts, type ProductCategory } from '../data/products';
import { ProductCard } from '../components/ProductCard';
import { SectionHeading } from '../components/SectionHeading';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { EDITORIAL_EASE, useReducedMotionConfig } from '../hooks/useReducedMotionConfig';

type CategoryFilter = 'All' | ProductCategory;
type SortOption = 'featured' | 'price-asc' | 'price-desc';

const VALID_CATEGORIES: CategoryFilter[] = ['All', 'T-Shirts', 'Caps'];

export default function ShopPage() {
  useDocumentMeta({
    title: 'Shop — AARAM | Unisex T-Shirts & Caps',
    description:
      'Browse the complete AARAM collection of unisex heavyweight T-shirts and structured cotton caps in India.',
  });

  const products = useLiveProducts();
  const [searchParams, setSearchParams] = useSearchParams();
  const initialCategory = (searchParams.get('category') as CategoryFilter) || 'All';
  const [category, setCategory] = useState<CategoryFilter>(
    VALID_CATEGORIES.includes(initialCategory) ? initialCategory : 'All'
  );
  const [sortBy, setSortBy] = useState<SortOption>('featured');
  const [isFiltering, setIsFiltering] = useState(false);
  const prefersReduced = useReducedMotionConfig();

  const categories = useMemo<{ value: CategoryFilter; index: string; count: number }[]>(() => [
    { value: 'All', index: '01', count: products.length },
    {
      value: 'T-Shirts',
      index: '02',
      count: products.filter((p) => p.category === 'T-Shirts').length,
    },
    {
      value: 'Caps',
      index: '03',
      count: products.filter((p) => p.category === 'Caps').length,
    },
  ], [products]);

  useEffect(() => {
    const paramCat = searchParams.get('category') as CategoryFilter | null;
    if (paramCat && VALID_CATEGORIES.includes(paramCat)) {
      setCategory(paramCat);
    } else if (!paramCat) {
      setCategory('All');
    }
  }, [searchParams]);

  const handleCategoryChange = (next: CategoryFilter) => {
    setIsFiltering(true);
    setCategory(next);
    if (next === 'All') {
      searchParams.delete('category');
      setSearchParams(searchParams, { replace: true });
    } else {
      setSearchParams({ category: next }, { replace: true });
    }
    window.setTimeout(() => setIsFiltering(false), 180);
  };

  const displayedProducts = useMemo(() => {
    const list =
      category === 'All'
        ? [...products]
        : products.filter((p) => p.category === category);

    if (sortBy === 'price-asc') {
      return list.sort((a, b) => a.price - b.price);
    }
    if (sortBy === 'price-desc') {
      return list.sort((a, b) => b.price - a.price);
    }
    return list;
  }, [category, sortBy, products]);

  return (
    <div className="min-h-screen bg-sand-50 pt-24 md:pt-28">
      <section className="border-b border-sand-300 bg-teal-100 py-12 md:py-16">
        <div className="container-site flex flex-col justify-between gap-6 md:flex-row md:items-end">
          <SectionHeading
            microLabel="CATALOG / 2026"
            lines={['EVERYDAY', 'ESSENTIALS']}
          />
          <p className="max-w-sm text-sm leading-relaxed text-brown-700">
            Unisex T-shirts and structured caps crafted in breathable combed cotton and cotton twill.
          </p>
        </div>
      </section>

      {/* Sticky Filter & Sort Bar */}
      <div className="sticky top-16 z-30 border-b border-sand-300 bg-sand-50/90 backdrop-blur-[10px]">
        <div className="container-site flex flex-wrap items-center justify-between gap-4 py-4">
          {/* Sculpted Segmented Pill Track */}
          <div
            className="inline-grid grid-cols-3 gap-1 rounded-full border border-sand-300 bg-cream-white p-1.5 shadow-[0_2px_8px_rgba(43,29,20,0.04)]"
            role="tablist"
            aria-label="Filter by category"
          >
            {categories.map((cat) => {
              const active = category === cat.value;
              return (
                <button
                  key={cat.value}
                  role="tab"
                  type="button"
                  aria-selected={active}
                  onClick={() => handleCategoryChange(cat.value)}
                  className={`relative flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-4 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                    active
                      ? 'text-cream-white'
                      : 'text-brown-700 hover:text-brown-900'
                  }`}
                >
                  <span className={`relative z-10 text-[10px] ${active ? 'text-ochre-500' : 'text-terracotta-500'}`}>
                    {cat.index}
                  </span>
                  <span className="relative z-10">{cat.value}</span>
                  {active ? (
                    <motion.span
                      layoutId="shop-category-rail"
                      transition={{ duration: 0.3, ease: EDITORIAL_EASE }}
                      className="absolute inset-0 rounded-full bg-brown-900"
                    />
                  ) : null}
                </button>
              );
            })}
          </div>

          {/* Count + Sort */}
          <div className="flex items-center gap-4">
            <span className="micro-label hidden rounded-full border border-ochre-500/40 bg-ochre-100 px-3.5 py-1.5 font-semibold text-brown-900 sm:inline-block">
              {displayedProducts.length} Items
            </span>
            <label htmlFor="shop-sort-select" className="sr-only">
              Sort products
            </label>
            <select
              id="shop-sort-select"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
              className="h-11 rounded-[8px] border border-sand-300 bg-cream-white px-4 text-xs font-semibold uppercase tracking-[0.1em] text-brown-900 focus:border-teal-600 focus:outline-none"
            >
              <option value="featured">Sort: Featured</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
        </div>
      </div>

      {/* Product Grid */}
      <section className="py-12 md:py-16">
        <div className="container-site">
          {isFiltering ? (
            <div
              className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-6 lg:grid-cols-3"
              aria-label="Loading products"
            >
              {Array.from({ length: 6 }).map((_, idx) => (
                <div key={idx} className="animate-pulse">
                  <div className="aspect-[3/4] w-full rounded-card bg-sand-100" />
                  <div className="mt-3.5 h-5 w-2/3 rounded bg-sand-100" />
                  <div className="mt-2 h-3 w-1/3 rounded bg-sand-100" />
                </div>
              ))}
            </div>
          ) : (
            <motion.div
              layout={!prefersReduced}
              className="grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-6 lg:grid-cols-3"
            >
              <AnimatePresence mode="popLayout">
                {displayedProducts.map((product, index) => (
                  <ProductCard
                    key={product.id}
                    product={product}
                    priority={index < 3}
                  />
                ))}
              </AnimatePresence>
            </motion.div>
          )}
        </div>
      </section>
    </div>
  );
}
