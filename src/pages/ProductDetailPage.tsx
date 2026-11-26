import React, { useEffect, useMemo, useRef, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import { ChevronDown, Minus, Plus, ArrowLeft, MessageCircle } from 'lucide-react';
import {
  useLiveProducts,
  buildWhatsAppUrl,
  formatINR,
  getStaticCareInstruction,
  saveStoredProducts,
} from '../data/products';
import { fetchProductsFromDb } from '../data/dbApi';
import { useCart } from '../context/CartContext';
import { Button } from '../components/Button';
import { ProductCard } from '../components/ProductCard';
import { useDocumentMeta } from '../hooks/useDocumentMeta';
import { EDITORIAL_EASE } from '../hooks/useReducedMotionConfig';

export default function ProductDetailPage() {
  const { slug } = useParams<{ slug: string }>();
  const products = useLiveProducts();
  const product = useMemo(() => products.find((p) => p.slug === slug), [products, slug]);
  const [isInitialCheckDone, setIsInitialCheckDone] = useState(false);
  const { addItem } = useCart();

  useEffect(() => {
    if (!product && slug) {
      fetchProductsFromDb()
        .then((fresh) => {
          if (fresh && fresh.length > 0) {
            saveStoredProducts(fresh, false);
          }
          setIsInitialCheckDone(true);
        })
        .catch(() => {
          setIsInitialCheckDone(true);
        });
    } else {
      setIsInitialCheckDone(true);
    }
  }, [product, slug]);

  const [selectedImageIdx, setSelectedImageIdx] = useState(0);
  const [selectedSize, setSelectedSize] = useState(() =>
    product?.sizes?.includes('M') ? 'M' : product?.sizes?.[0] || 'M'
  );
  const [quantity, setQuantity] = useState(1);
  const [openAccordion, setOpenAccordion] = useState<string>('care');
  const [zoomOrigin, setZoomOrigin] = useState({ x: 50, y: 50, active: false });

  const lastProductKeyRef = useRef<string | null>(null);

  useEffect(() => {
    if (!product) return;
    const productKey = `${slug ?? ''}:${product.id}`;
    if (lastProductKeyRef.current !== productKey) {
      lastProductKeyRef.current = productKey;
      setSelectedImageIdx(0);
      setQuantity(1);
      setSelectedSize(product.sizes.includes('M') ? 'M' : product.sizes[0] || 'One Size');
      setOpenAccordion('care');
      setZoomOrigin({ x: 50, y: 50, active: false });
      return;
    }

    setSelectedImageIdx((prev) => (prev < product.gallery.length ? prev : 0));
    setSelectedSize((prev) =>
      product.sizes.includes(prev)
        ? prev
        : product.sizes.includes('M')
        ? 'M'
        : product.sizes[0] || 'One Size'
    );
  }, [product, slug]);

  const jsonLd = useMemo(() => {
    if (!product) return undefined;
    return {
      '@context': 'https://schema.org',
      '@type': 'Product',
      name: product.name,
      image: product.gallery.map((g) => g.src),
      description: product.description,
      brand: {
        '@type': 'Brand',
        name: 'AARAM',
      },
      category: product.category,
      offers: {
        '@type': 'Offer',
        priceCurrency: 'INR',
        price: product.price,
        availability: 'https://schema.org/InStock',
      },
    };
  }, [product]);

  useDocumentMeta({
    title: product ? `${product.name} — AARAM` : 'Product Not Found — AARAM',
    description: product
      ? `${product.name} by AARAM — ${product.shortDescription} Price ${formatINR(product.price)}.`
      : 'Browse unisex streetwear T-shirts and caps from AARAM.',
    jsonLd,
  });

  if (!product) {
    if (!isInitialCheckDone) {
      return (
        <div className="flex min-h-[75vh] flex-col items-center justify-center bg-sand-50 px-5 pt-24 text-center">
          <div className="h-8 w-8 animate-spin rounded-full border-2 border-brown-900 border-t-transparent" />
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.14em] text-brown-700">
            Checking product availability...
          </p>
        </div>
      );
    }

    return (
      <div className="flex min-h-[75vh] flex-col items-center justify-center bg-sand-50 px-5 pt-24 text-center">
        <p className="micro-label text-brown-700">404 / Product</p>
        <h1 className="mt-3 font-display text-3xl font-bold uppercase text-brown-900 md:text-5xl">
          Item Not Found
        </h1>
        <p className="mt-3 max-w-md text-sm text-brown-700">
          The product you are looking for is currently unavailable or moved.
        </p>
        <div className="mt-6">
          <Button to="/shop" variant="dark">
            Back to Shop
          </Button>
        </div>
      </div>
    );
  }

  const activeGalleryItem =
    product.gallery[selectedImageIdx] ?? product.gallery[0] ?? { src: product.image, alt: product.name };
  const relatedProducts = products.filter((p) => p.id !== product.id).slice(0, 3);

  const handleAddToCart = () => {
    addItem(product, {
      size: selectedSize,
      quantity,
    });
  };

  const whatsappMessage = `Hello AARAM, I would like to order:\n- Product: ${product.name}\n- Size: ${selectedSize}\n- Quantity: ${quantity}\n- Price: ${formatINR(product.price * quantity)}`;

  const accordions = [
    { id: 'care', title: 'Care Instructions', content: getStaticCareInstruction(product.category) },
    { id: 'shipping', title: 'Shipping', content: product.shipping },
    { id: 'returns', title: 'Returns & Exchanges', content: product.returns },
  ];

  const handleMouseMove = (e: React.MouseEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = ((e.clientX - rect.left) / rect.width) * 100;
    const y = ((e.clientY - rect.top) / rect.height) * 100;
    setZoomOrigin({ x, y, active: true });
  };

  return (
    <div className="bg-sand-50 pt-24 md:pt-28">
      <div className="container-site py-6 md:py-10">
        {/* Breadcrumb */}
        <nav aria-label="Breadcrumb" className="mb-8 flex items-center gap-2 text-xs text-brown-700">
          <Link to="/shop" className="inline-flex items-center gap-1.5 hover:text-brown-900">
            <ArrowLeft className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
            <span>Back to Shop</span>
          </Link>
          <span aria-hidden="true">/</span>
          <Link
            to={`/shop?category=${encodeURIComponent(product.category)}`}
            className="hover:text-brown-900"
          >
            {product.category}
          </Link>
          <span aria-hidden="true">/</span>
          <span className="font-medium text-brown-900">{product.name}</span>
        </nav>

        <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
          {/* Left: Gallery with Thumbnails + Hover Zoom */}
          <div className="lg:col-span-7">
            <div className="flex flex-col-reverse gap-4 sm:flex-row">
              {/* Thumbnails */}
              <div className="flex gap-3 sm:w-20 sm:flex-col">
                {product.gallery.map((item, idx) => {
                  const isActive = idx === selectedImageIdx;
                  return (
                    <button
                      key={`${item.src}-${idx}`}
                      type="button"
                      onClick={() => setSelectedImageIdx(idx)}
                      aria-label={`View gallery image ${idx + 1}`}
                      className={`aspect-[3/4] w-20 overflow-hidden rounded-xl border bg-sand-100 p-1.5 transition-colors sm:w-full ${
                        isActive ? 'border-brown-900' : 'border-sand-300 hover:border-camel-500'
                      }`}
                    >
                      <img
                        src={item.src}
                        alt={item.alt}
                        width={80}
                        height={106}
                        className={`h-full w-full ${
                          idx === 0 ? 'object-contain' : 'rounded-lg object-cover'
                        }`}
                      />
                    </button>
                  );
                })}
              </div>

              {/* Main Stage */}
              <div
                onMouseMove={handleMouseMove}
                onMouseLeave={() => setZoomOrigin((prev) => ({ ...prev, active: false }))}
                className="relative aspect-[3/4] flex-1 cursor-zoom-in overflow-hidden rounded-media bg-sand-100"
              >
                <img
                  src={activeGalleryItem.src}
                  alt={activeGalleryItem.alt}
                  width={900}
                  height={1200}
                  style={{
                    transformOrigin: `${zoomOrigin.x}% ${zoomOrigin.y}%`,
                    transform: zoomOrigin.active ? 'scale(1.45)' : 'scale(1)',
                  }}
                  className={`h-full w-full transition-transform duration-300 ease-editorial ${
                    selectedImageIdx === 0 ? 'object-contain p-6 md:p-10' : 'object-cover object-top'
                  }`}
                />
              </div>
            </div>
          </div>

          {/* Right: Purchase Panel */}
          <div className="lg:col-span-5">
            <p className="micro-label text-brown-700">{product.category}</p>
            <h1 className="mt-2 font-display text-3xl font-bold uppercase tracking-display text-brown-900 md:text-4xl">
              {product.name}
            </h1>

            <div className="mt-4 flex items-baseline gap-3 tabular-nums">
              <span className="font-display text-2xl font-bold text-brown-900">
                {formatINR(product.price)}
              </span>
              {product.mrp && product.mrp > product.price ? (
                <span className="text-sm text-brown-700/65 line-through">
                  {formatINR(product.mrp)}
                </span>
              ) : null}
              <span className="text-xs text-brown-700">Inclusive of all taxes</span>
            </div>

            <p className="mt-5 text-sm leading-relaxed text-brown-700 md:text-base">
              {product.description}
            </p>

            {/* Size Selector */}
            <div className="mt-7 border-t border-sand-300 pt-6">
              <div className="flex items-center justify-between text-xs">
                <span className="micro-label text-brown-700">Size</span>
                <span className="text-brown-700">Unisex fit</span>
              </div>
              <div className="mt-3 flex flex-wrap gap-2.5">
                {product.sizes.map((size) => {
                  const isSelected = selectedSize === size;
                  return (
                    <button
                      key={size}
                      type="button"
                      onClick={() => setSelectedSize(size)}
                      aria-pressed={isSelected}
                      className={`min-h-[44px] min-w-[52px] rounded-[8px] border px-4 text-xs font-semibold uppercase tracking-[0.1em] transition-colors ${
                        isSelected
                          ? 'border-teal-600 bg-teal-600 text-cream-white'
                          : 'border-sand-300 bg-cream-white text-brown-900 hover:border-terracotta-500'
                      }`}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>

            {/* Quantity + Actions */}
            <div className="mt-8 space-y-3">
              <div className="flex items-center gap-3">
                {/* Quantity Stepper */}
                <div className="inline-flex h-14 items-center rounded-[8px] border border-sand-300 bg-cream-white px-1">
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                    aria-label="Decrease quantity"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] text-brown-900 hover:bg-sand-100"
                  >
                    <Minus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                  <span className="min-w-[28px] text-center text-sm font-semibold tabular-nums">
                    {quantity}
                  </span>
                  <button
                    type="button"
                    onClick={() => setQuantity((q) => Math.min(10, q + 1))}
                    aria-label="Increase quantity"
                    className="inline-flex h-11 w-11 items-center justify-center rounded-[6px] text-brown-900 hover:bg-sand-100"
                  >
                    <Plus className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                  </button>
                </div>

                <Button onClick={handleAddToCart} variant="terracotta" className="flex-1">
                  Add to Bag
                </Button>
              </div>

              <a
                href={buildWhatsAppUrl(whatsappMessage)}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex h-14 w-full items-center justify-center gap-2.5 rounded-[8px] border border-teal-600/35 bg-teal-100 px-6 text-sm font-semibold text-teal-600 transition-colors hover:bg-teal-600 hover:text-cream-white"
              >
                <MessageCircle className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                <span>Order via WhatsApp</span>
              </a>
            </div>

            {/* Accordions */}
            <div className="mt-8 divide-y divide-sand-300 border-y border-sand-300">
              {accordions.map((item) => {
                const isOpen = openAccordion === item.id;
                return (
                  <div key={item.id}>
                    <button
                      type="button"
                      onClick={() => setOpenAccordion(isOpen ? '' : item.id)}
                      aria-expanded={isOpen}
                      className="flex min-h-[52px] w-full items-center justify-between py-4 text-left text-sm font-semibold uppercase tracking-[0.08em] text-brown-900"
                    >
                      <span>{item.title}</span>
                      <ChevronDown
                        className={`h-4 w-4 transition-transform duration-200 ${
                          isOpen ? 'rotate-180' : ''
                        }`}
                        strokeWidth={1.75}
                        aria-hidden="true"
                      />
                    </button>
                    <AnimatePresence initial={false}>
                      {isOpen ? (
                        <motion.div
                          initial={{ height: 0, opacity: 0 }}
                          animate={{ height: 'auto', opacity: 1 }}
                          exit={{ height: 0, opacity: 0 }}
                          transition={{ duration: 0.25, ease: EDITORIAL_EASE }}
                          className="overflow-hidden"
                        >
                          <p className="pb-5 text-sm leading-relaxed text-brown-700">
                            {item.content}
                          </p>
                        </motion.div>
                      ) : null}
                    </AnimatePresence>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* Related Products */}
        <section className="mt-20 border-t border-sand-300 pt-14 md:mt-24">
          <div className="flex items-end justify-between gap-4">
            <h2 className="font-display text-2xl font-bold uppercase tracking-display text-brown-900 md:text-3xl">
              You May Also Like
            </h2>
            <Link
              to="/shop"
              className="micro-label text-brown-700 underline underline-offset-4 hover:text-brown-900"
            >
              View All
            </Link>
          </div>

          <div className="mt-8 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-6 lg:grid-cols-3">
            {relatedProducts.map((item) => (
              <ProductCard key={item.id} product={item} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
