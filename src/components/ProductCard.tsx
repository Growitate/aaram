import React, { useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Check, Plus } from 'lucide-react';
import { formatINR, type Product } from '../data/products';
import { useCart } from '../context/CartContext';
import { EDITORIAL_EASE, useReducedMotionConfig } from '../hooks/useReducedMotionConfig';

interface ProductCardProps {
  product: Product;
  priority?: boolean;
}

export function ProductCard({ product, priority = false }: ProductCardProps) {
  const { addItem } = useCart();
  const prefersReduced = useReducedMotionConfig();
  const [addedLabel, setAddedLabel] = useState<string | null>(null);

  const handleAddSize = (e: React.MouseEvent, size: string) => {
    e.preventDefault();
    e.stopPropagation();
    addItem(product, { size });
    setAddedLabel(size);
    window.setTimeout(() => setAddedLabel(null), 1300);
  };

  const isTee = product.category === 'T-Shirts';
  const quickSizes =
    product.sizes && product.sizes.length > 0
      ? product.sizes
      : isTee
      ? ['S', 'M', 'L', 'XL']
      : ['One Size'];

  return (
    <motion.article
      layout={!prefersReduced}
      initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, transition: { duration: 0.2 } }}
      transition={{ duration: 0.45, ease: EDITORIAL_EASE }}
      className="group flex flex-col"
    >
      {/* 3:4 Media Container */}
      <div className="relative aspect-[3/4] w-full overflow-hidden rounded-card border border-sand-300/70 bg-sand-100 transition-colors duration-300 group-hover:border-brown-700/40">
        {/* Top-left Smooth Category Pill */}
        <span
          className={`micro-label pointer-events-none absolute left-3 top-3 z-20 inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-[10px] font-semibold shadow-sm ${isTee
            ? 'bg-teal-600 text-cream-white'
            : 'bg-terracotta-500 text-cream-white'
            }`}
        >
          <span className="h-1.5 w-1.5 rounded-full bg-cream-white/80" aria-hidden="true" />
          {product.category}
        </span>

        <Link
          to={`/product/${product.slug}`}
          className="block h-full w-full focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-terracotta-500 focus-visible:ring-inset"
          aria-label={`View ${product.name}`}
        >
          <img
            src={product.image}
            alt={product.name}
            width={product.imageWidth}
            height={product.imageHeight}
            loading={priority ? 'eager' : 'lazy'}
            decoding="async"
            className="h-full w-full object-contain p-4 transition-transform duration-500 ease-editorial group-hover:scale-105 md:p-6"
          />
        </Link>

        {/* Interactive Size-Tray Quick Add Bar (replaces generic oval pill) */}
        <div
          className={[
            'absolute inset-x-0 bottom-0 z-20 border-t border-sand-300 bg-cream-white/95 p-2 backdrop-blur-sm',
            'transition-all duration-300 ease-editorial',
            'md:translate-y-full md:opacity-0 md:group-hover:translate-y-0 md:group-hover:opacity-100 md:group-focus-within:translate-y-0 md:group-focus-within:opacity-100',
          ].join(' ')}
        >
          {addedLabel ? (
            <div className="flex h-10 items-center justify-center gap-1.5 bg-olive-600 text-xs font-semibold uppercase tracking-[0.14em] text-cream-white">
              <Check className="h-3.5 w-3.5" strokeWidth={2.2} aria-hidden="true" />
              <span>Added ({addedLabel})</span>
            </div>
          ) : (
            <div className="flex items-center justify-between gap-1.5">
              <span className="hidden pl-1.5 text-[10px] font-semibold uppercase tracking-[0.14em] text-brown-700 sm:inline">
                Quick Add
              </span>
              <div className="flex flex-1 items-center justify-end gap-1">
                {quickSizes.map((size) => (
                  <button
                    key={size}
                    type="button"
                    onClick={(e) => handleAddSize(e, size)}
                    aria-label={`Quick add ${product.name} size ${size}`}
                    className="inline-flex h-10 min-w-[36px] flex-1 items-center justify-center gap-1 border border-sand-300 bg-sand-50 px-2 text-[11px] font-semibold uppercase tracking-[0.08em] text-brown-900 transition-colors hover:border-brown-900 hover:bg-brown-900 hover:text-cream-white sm:flex-none"
                  >
                    {size === 'One Size' ? (
                      <>
                        <Plus className="h-3 w-3" strokeWidth={2} aria-hidden="true" />
                        <span>Add One Size</span>
                      </>
                    ) : (
                      size
                    )}
                  </button>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Product Info */}
      <div className="mt-3.5 flex items-baseline justify-between gap-2">
        <Link
          to={`/product/${product.slug}`}
          className="font-display text-base font-semibold tracking-tight text-brown-900 transition-colors hover:text-terracotta-500 sm:text-[19px]"
        >
          {product.name}
        </Link>
        <div className="flex shrink-0 items-baseline gap-1.5 tabular-nums">
          {product.mrp && product.mrp > product.price ? (
            <span className="text-xs text-brown-700/65 line-through">
              {formatINR(product.mrp)}
            </span>
          ) : null}
          <span className="text-sm font-semibold text-brown-900 sm:text-base">
            {formatINR(product.price)}
          </span>
        </div>
      </div>
    </motion.article>
  );
}
