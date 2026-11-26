import { useMemo, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion, useScroll, useTransform } from 'framer-motion';
import {
  Sparkles,
  RotateCcw,
  Lock,
  MessageCircle,
  Plus,
} from 'lucide-react';
import {
  useLiveProducts,
  buildWhatsAppUrl,
  type ProductCategory,
} from '../data/products';
import { Button } from '../components/Button';
import { ArrowButton } from '../components/ArrowButton';
import { SectionHeading } from '../components/SectionHeading';
import { ProductCard } from '../components/ProductCard';
import { Marquee } from '../components/Marquee';
import { ReviewCard } from '../components/ReviewCard';
import { ClipReveal, FadeUp, LineReveal } from '../components/Reveal';
import { EDITORIAL_EASE, useReducedMotionConfig } from '../hooks/useReducedMotionConfig';
import { useDocumentMeta } from '../hooks/useDocumentMeta';

type FilterTab = 'All' | ProductCategory;

const MARQUEE_SLOTS = [
  { label: 'Direct Storefront', tag: 'AARAM Studio', accent: 'terracotta' as const },
  { label: 'Combed Cotton', tag: '240 GSM', accent: 'teal' as const },
  { label: 'Unisex Fit', tag: 'S – XXL', accent: 'ochre' as const },
  { label: 'Headwear', tag: 'Cotton Twill', accent: 'olive' as const },
  { label: 'Pan-India Dispatch', tag: '3–5 Days', accent: 'espresso' as const },
  { label: 'Wholesale & Studio', tag: 'Open Slot', accent: 'terracotta' as const },
];

const VERIFIABLE_PILLARS = [
  {
    name: 'Premium Fabric',
    source: 'Cotton Standard',
    accent: 'teal' as const,
    text: 'Bio-washed 210–240 GSM combed cotton and heavy brushed twill chosen for breathable weight, low shrinkage, and clean recovery after washing.',
  },
  {
    name: 'Everyday Comfort Fit',
    source: 'Unisex Cut',
    accent: 'terracotta' as const,
    text: 'Proportioned drop-shoulder tees and adjustable caps tested across sizes S through XXL so every silhouette drapes naturally from morning to night.',
  },
  {
    name: 'Affordable Premium Pricing',
    source: 'Direct Value',
    accent: 'ochre' as const,
    text: 'Thoughtful wardrobe staples priced honestly between ₹499 and ₹899 by focusing on fabric density and construction rather than seasonal markups.',
  },
];

export default function HomePage() {
  useDocumentMeta({
    title: 'AARAM — Wear Your Comfort | Unisex Streetwear & Everyday Apparel',
    description:
      'Premium unisex T-shirts and caps made for everyday comfort. Contemporary design, combed cotton fabric, and honest pricing in India.',
  });

  const products = useLiveProducts();
  const [activeTab, setActiveTab] = useState<FilterTab>('All');
  const prefersReduced = useReducedMotionConfig();
  const heroRef = useRef<HTMLElement>(null);

  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });

  const bgParallaxY = useTransform(scrollYProgress, [0, 1], ['0%', '10%']);

  const filterTabs = useMemo<{ value: FilterTab; index: string; count: number }[]>(() => [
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

  const filteredProducts = useMemo(() => {
    if (activeTab === 'All') return products;
    return products.filter((product) => product.category === activeTab);
  }, [activeTab, products]);

  return (
    <div className="w-full">
      {/* 1. HERO (3-Panel Editorial Model Backdrop + Unobstructed Foreground Headline) */}
      <section
        ref={heroRef}
        className="relative flex h-[100svh] min-h-[640px] max-h-[960px] w-full flex-col justify-end overflow-hidden rounded-b-hero bg-brown-900"
        aria-label="AARAM Hero"
      >
        {/* Z-0: Background Editorial Model Images */}
        <motion.div
          style={prefersReduced ? undefined : { y: bgParallaxY }}
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-0 grid grid-cols-1 divide-x divide-cream-white/15 overflow-hidden md:grid-cols-3"
        >
          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: prefersReduced ? 0.3 : 0.9, ease: EDITORIAL_EASE }}
            className="relative h-full w-full overflow-hidden"
          >
            <img
              src="/images/hero-bg-2.webp"
              alt=""
              width={896}
              height={1200}
              fetchPriority="high"
              className="h-full w-full object-cover object-[70%_18%] md:object-[62%_20%]"
            />
          </motion.div>

          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: prefersReduced ? 0.3 : 0.9, delay: 0.1, ease: EDITORIAL_EASE }}
            className="relative hidden h-full w-full overflow-hidden md:block"
          >
            <img
              src="/images/hero-bg-1.webp"
              alt=""
              width={896}
              height={1200}
              fetchPriority="high"
              className="h-full w-full object-cover object-[50%_18%]"
            />
          </motion.div>

          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, scale: 1.05 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: prefersReduced ? 0.3 : 0.9, delay: 0.2, ease: EDITORIAL_EASE }}
            className="relative hidden h-full w-full overflow-hidden md:block"
          >
            <img
              src="/images/hero-bg-3.webp"
              alt=""
              width={896}
              height={1200}
              fetchPriority="high"
              className="h-full w-full object-cover object-[50%_16%]"
            />
          </motion.div>
        </motion.div>

        {/* Z-10: Directional Gradient Scrim for Crisp Headline & CTA Readability */}
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 z-10"
          style={{
            background:
              'linear-gradient(180deg, rgba(43, 29, 20, 0.38) 0%, rgba(43, 29, 20, 0.14) 38%, rgba(43, 29, 20, 0.86) 100%), linear-gradient(90deg, rgba(43, 29, 20, 0.78) 0%, rgba(43, 29, 20, 0.28) 55%, rgba(43, 29, 20, 0.38) 100%)',
          }}
        />

        {/* Z-20: Unobstructed Foreground Headline + Supporting Copy & Shop Now CTA */}
        <div className="container-site relative z-20 flex flex-col justify-between gap-6 pb-8 pt-28 md:flex-row md:items-end md:pb-12">
          <div className="max-w-4xl">
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              transition={{ duration: 0.6, delay: 0.15, ease: EDITORIAL_EASE }}
              className="mb-3 flex items-center gap-2.5 md:mb-4"
            >
              <span className="h-2 w-2 bg-ochre-500" aria-hidden="true" />
              <p className="micro-label text-cream-white">
                PREMIUM UNISEX STREETWEAR
              </p>
            </motion.div>

            <h1 className="font-display font-bold uppercase tracking-display text-cream-white leading-[0.94]">
              {/* Mobile 2-line H1 */}
              <span className="block text-[clamp(44px,12.5vw,64px)] md:hidden">
                <LineReveal
                  lines={['WEAR YOUR', 'COMFORT']}
                  delay={0.1}
                  lineClassName="whitespace-nowrap"
                />
              </span>
              {/* Desktop 3-line H1 */}
              <span className="hidden text-[clamp(56px,7.6vw,116px)] md:block">
                <LineReveal
                  lines={['WEAR YOUR', 'COMFORT', 'EVERY DAY']}
                  delay={0.1}
                  lineClassName="whitespace-nowrap"
                />
              </span>
            </h1>
          </div>

          <motion.div
            initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 0.7, delay: 0.25, ease: EDITORIAL_EASE }}
            className="w-full md:w-[300px] md:shrink-0"
          >
            <p className="mb-4 text-sm leading-relaxed text-cream-white/95 md:mb-6 md:text-[15px]">
              Premium T-shirts and caps made for everyday comfort. Contemporary design, quality fabric, honest pricing.
            </p>
            <Button to="/shop" variant="light" fullWidth className="md:w-auto">
              Shop Now
            </Button>
          </motion.div>
        </div>
      </section>

      {/* 2. TRUST STRIP */}
      <section
        className="border-b border-sand-300 bg-sand-100 py-8 md:py-10"
        aria-label="Quality and service commitments"
      >
        <div className="container-site">
          <div className="grid grid-cols-1 gap-3 pb-7 sm:grid-cols-2 lg:grid-cols-4 lg:gap-4">
            <div className="group flex items-center gap-3.5 rounded-full border border-sand-300 bg-cream-white p-2 pr-5 shadow-[0_2px_10px_rgba(43,29,20,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-teal-600/45 hover:shadow-[0_8px_22px_-6px_rgba(29,92,99,0.16)]">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-teal-600 text-cream-white transition-transform duration-300 group-hover:scale-105">
                <Sparkles className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-brown-900">
                  Quality Fabric
                </p>
                <p className="truncate text-xs text-brown-700">Combed 210–240 GSM</p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 rounded-full border border-sand-300 bg-cream-white p-2 pr-5 shadow-[0_2px_10px_rgba(43,29,20,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-terracotta-500/45 hover:shadow-[0_8px_22px_-6px_rgba(184,76,46,0.18)]">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-terracotta-500 text-cream-white transition-transform duration-300 group-hover:scale-105">
                <RotateCcw className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-brown-900">
                  Easy Returns
                </p>
                <p className="truncate text-xs text-brown-700">7-day size exchange</p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 rounded-full border border-sand-300 bg-cream-white p-2 pr-5 shadow-[0_2px_10px_rgba(43,29,20,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-ochre-500/60 hover:shadow-[0_8px_22px_-6px_rgba(212,148,58,0.22)]">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-ochre-500 text-brown-900 transition-transform duration-300 group-hover:scale-105">
                <Lock className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-brown-900">
                  Secure Checkout
                </p>
                <p className="truncate text-xs text-brown-700">Transparent INR pricing</p>
              </div>
            </div>

            <div className="group flex items-center gap-3.5 rounded-full border border-sand-300 bg-cream-white p-2 pr-5 shadow-[0_2px_10px_rgba(43,29,20,0.04)] transition-all duration-300 hover:-translate-y-0.5 hover:border-olive-600/45 hover:shadow-[0_8px_22px_-6px_rgba(47,87,70,0.18)]">
              <span className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-olive-600 text-cream-white transition-transform duration-300 group-hover:scale-105">
                <MessageCircle className="h-4 w-4" strokeWidth={1.85} aria-hidden="true" />
              </span>
              <div className="min-w-0">
                <p className="text-xs font-bold uppercase tracking-[0.12em] text-brown-900">
                  WhatsApp Support
                </p>
                <p className="truncate text-xs text-brown-700">Direct order assistance</p>
              </div>
            </div>
          </div>

          <div className="border-t border-sand-300/70 pt-5">
            <Marquee heading="As seen / Available at" items={MARQUEE_SLOTS} />
          </div>
        </div>
      </section>

      {/* 3. CREATIVE COLLECTION (Dark Brown-900 with Teal/Terracotta/Ochre accents) */}
      <section className="section-pad bg-brown-900 text-cream-white" aria-label="Creative Collection">
        <div className="container-site">
          {/* Header Row */}
          <FadeUp className="flex flex-col justify-between gap-6 md:flex-row md:items-end">
            <SectionHeading lines={['CREATIVE', 'COLLECTION']} tone="light" />
            <div className="max-w-[260px] md:text-right">
              <span className="micro-label block text-ochre-500">/2026</span>
              <p className="mt-2 text-sm leading-relaxed text-sand-100/80">
                Timeless silhouettes designed for everyday comfort.
              </p>
            </div>
          </FadeUp>

          {/* 3-Column Editorial Grid */}
          <div className="mt-12 grid grid-cols-1 gap-6 md:mt-16 md:grid-cols-12 md:items-stretch">
            {/* Tile A (Left): Model in Tee */}
            <FadeUp delay={0} className="md:col-span-4">
              <Link
                to="/shop?category=T-Shirts"
                className="group relative block aspect-[3/4] overflow-hidden rounded-media border border-teal-500/40 bg-teal-600"
                aria-label="Explore AARAM T-Shirts collection"
              >
                <img
                  src="/images/collection-tee.webp"
                  alt="Model wearing AARAM cream oversized crewneck T-shirt on warm camel backdrop"
                  width={896}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-all duration-500 ease-editorial group-hover:scale-[1.04] group-hover:brightness-105"
                />
                <span className="micro-label absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-teal-600 px-3.5 py-1.5 text-cream-white shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-ochre-500" aria-hidden="true" />
                  01 / T-Shirts
                </span>
              </Link>
            </FadeUp>

            {/* Tile B (Center): Text Tile, mobile order-first */}
            <FadeUp delay={0.15} className="order-first md:order-none md:col-span-4">
              <div className="relative flex h-full min-h-[360px] flex-col justify-between overflow-hidden rounded-media border border-ochre-500/35 bg-brown-900 p-7 md:p-8">
                <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-gradient-to-r from-teal-500 via-ochre-500 to-terracotta-500" />
                <div>
                  <div className="flex items-center justify-between pt-1">
                    <span className="micro-label text-ochre-500">/2026</span>
                    <span
                      className="inline-flex h-8 w-8 items-center justify-center rounded-[8px] border border-terracotta-400/40 text-terracotta-400"
                      aria-hidden="true"
                    >
                      <Plus className="h-3.5 w-3.5" strokeWidth={1.75} />
                    </span>
                  </div>

                  <h3 className="mt-8 font-display text-[clamp(28px,3vw,42px)] font-bold uppercase leading-[1.02] tracking-display text-cream-white">
                    <span className="block">LOOK GOOD,</span>
                    <span className="block">FEEL GOOD,</span>
                    <span className="block text-ochre-500">WEAR COMFORT</span>
                  </h3>

                  <p className="mt-4 max-w-[260px] text-sm leading-relaxed text-sand-100/80">
                    Unisex everyday silhouettes with considered proportions and breathable cotton fabrics.
                  </p>
                </div>

                <div className="mt-10 flex items-center justify-between">
                  <ArrowButton
                    to="/shop"
                    variant="light"
                    size="lg"
                    ariaLabel="Explore Creative Collection in Shop"
                  />
                  <span className="micro-label text-sand-300/75">Explore Store</span>
                </div>
              </div>
            </FadeUp>

            {/* Tile C (Right): Model in Cap */}
            <FadeUp delay={0.3} className="md:col-span-4">
              <Link
                to="/shop?category=Caps"
                className="group relative block aspect-[3/4] overflow-hidden rounded-media border border-terracotta-400/40 bg-terracotta-500"
                aria-label="Explore AARAM Caps collection"
              >
                <img
                  src="/images/collection-cap.webp"
                  alt="Model wearing AARAM structured camel cap and espresso T-shirt"
                  width={896}
                  height={1200}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover object-top transition-all duration-500 ease-editorial group-hover:scale-[1.04] group-hover:brightness-105"
                />
                <span className="micro-label absolute bottom-4 left-4 inline-flex items-center gap-2 rounded-full bg-terracotta-500 px-3.5 py-1.5 text-cream-white shadow-sm">
                  <span className="h-1.5 w-1.5 rounded-full bg-ochre-500" aria-hidden="true" />
                  02 / Caps
                </span>
              </Link>
            </FadeUp>
          </div>

          {/* Bottom Row: Peeking Seasonal Tiles */}
          <div className="mt-6 grid grid-cols-1 gap-6 md:grid-cols-12 md:items-end">
            <FadeUp delay={0.1} className="md:col-span-4">
              <div className="flex flex-col justify-between py-2 md:py-4">
                <p className="micro-label text-terracotta-400">HOT STYLISH FOR THIS SEASON</p>
                <p className="micro-label mt-3 text-sand-300/75">/2026</p>
              </div>
            </FadeUp>

            <FadeUp delay={0.2} className="md:col-span-4">
              <Link
                to="/shop?category=T-Shirts"
                className="group relative block aspect-[4/3] overflow-hidden rounded-media border border-teal-500/35 bg-sand-100"
                aria-label="Shop Heavyweight Cotton T-Shirts"
              >
                <img
                  src="/images/collection-peek-1.webp"
                  alt="Folded heavyweight sand and camel cotton T-shirts"
                  width={1000}
                  height={747}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-all duration-500 ease-editorial group-hover:scale-[1.04] group-hover:brightness-105"
                />
              </Link>
            </FadeUp>

            <FadeUp delay={0.3} className="md:col-span-4">
              <Link
                to="/shop?category=Caps"
                className="group relative block aspect-[4/3] overflow-hidden rounded-media border border-ochre-500/40 bg-camel-500"
                aria-label="Shop Structured Streetwear Caps"
              >
                <img
                  src="/images/collection-peek-2.webp"
                  alt="Minimalist espresso and camel structured cotton caps"
                  width={1000}
                  height={747}
                  loading="lazy"
                  decoding="async"
                  className="h-full w-full object-cover transition-all duration-500 ease-editorial group-hover:scale-[1.04] group-hover:brightness-105"
                />
              </Link>
            </FadeUp>
          </div>
        </div>
      </section>

      {/* 4. WHERE STYLE MEETS COMFORT (Colorful Sky-Teal Tint + Vibrant Warm Backdrop) */}
      <section className="section-pad bg-teal-100" aria-label="Where Style Meets Comfort">
        <div className="container-site">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-8">
            {/* Left Column: Heading + Large Layered Ghost-Text Image */}
            <div className="lg:col-span-7">
              <FadeUp>
                <SectionHeading lines={['WHERE STYLE', 'MEETS COMFORT']} />
              </FadeUp>

              <ClipReveal delay={0.1} className="mt-8 md:mt-10">
                <div
                  className="relative aspect-[4/3] w-full overflow-hidden rounded-media md:aspect-[16/11]"
                  style={{
                    background:
                      'linear-gradient(125deg, #D4943A 0%, #B84C2E 48%, #1D5C63 100%)',
                  }}
                >
                  {/* Ghost outlined typography behind the model */}
                  <motion.span
                    initial={{ opacity: 0 }}
                    whileInView={{ opacity: 1 }}
                    viewport={{ once: true, margin: '-80px' }}
                    transition={{ duration: 0.9, delay: 0.25, ease: EDITORIAL_EASE }}
                    aria-hidden="true"
                    className="ghost-outline-text pointer-events-none absolute inset-x-0 bottom-6 z-10 select-none text-center font-display text-[clamp(64px,12vw,160px)] font-bold leading-none tracking-display"
                  >
                    T-Shirts
                  </motion.span>

                  {/* Model cutout in front */}
                  <img
                    src="/images/style-comfort-model.webp"
                    alt="Model wearing AARAM relaxed oversized sand T-shirt"
                    width={617}
                    height={1128}
                    loading="lazy"
                    decoding="async"
                    className="relative z-20 mx-auto h-full w-auto object-contain object-bottom pt-4"
                  />

                  {/* Squircle ArrowButton top-right */}
                  <div className="absolute right-4 top-4 z-30">
                    <ArrowButton
                      to="/shop?category=T-Shirts"
                      size="sm"
                      variant="frosted"
                      ariaLabel="Explore AARAM T-Shirts"
                    />
                  </div>
                </div>
              </ClipReveal>
            </div>

            {/* Right Column: Two Models Square + Copy + Teal Kinetic Button */}
            <div className="flex flex-col justify-between lg:col-span-5 lg:pl-8">
              <ClipReveal delay={0.2}>
                <div className="aspect-square w-full overflow-hidden rounded-media border border-teal-600/20 bg-sand-50">
                  <img
                    src="/images/style-comfort-duo.webp"
                    alt="Two models wearing AARAM everyday T-shirts and structured camel cap"
                    width={1000}
                    height={1000}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </ClipReveal>

              <FadeUp delay={0.25} className="mt-7 lg:mt-8">
                <p className="max-w-sm text-base leading-relaxed text-brown-700">
                  Timeless fits built for real routines. Combed cotton tees and clean everyday caps designed with quiet confidence.
                </p>
                <div className="mt-6">
                  <Button to="/shop" variant="teal" size="compact">
                    View Collection
                  </Button>
                </div>
              </FadeUp>
            </div>
          </div>
        </div>
      </section>

      {/* 5. OUR TRENDING PRODUCTS (Cream-White with Architectural Tab Rail) */}
      <section className="section-pad bg-cream-white" aria-label="Our Trending Products">
        <div className="container-site">
          <FadeUp className="flex flex-col items-center">
            <SectionHeading lines={['OUR TRENDING', 'PRODUCTS']} align="center" />

            {/* Sculpted Segmented Pill Track */}
            <div
              role="tablist"
              aria-label="Filter trending products by category"
              className="mt-8 grid w-full max-w-lg grid-cols-3 gap-1 rounded-full border border-sand-300 bg-sand-50 p-1.5 shadow-[0_2px_10px_rgba(43,29,20,0.04)]"
            >
              {filterTabs.map((tab) => {
                const isActive = activeTab === tab.value;
                return (
                  <button
                    key={tab.value}
                    role="tab"
                    type="button"
                    aria-selected={isActive}
                    onClick={() => setActiveTab(tab.value)}
                    className={`relative flex min-h-[44px] items-center justify-center gap-1.5 rounded-full px-3 py-2 text-xs font-semibold uppercase tracking-[0.12em] transition-colors ${
                      isActive ? 'text-cream-white' : 'text-brown-700 hover:text-brown-900'
                    }`}
                  >
                    <span className={`relative z-10 text-[10px] ${isActive ? 'text-ochre-500' : 'text-terracotta-500'}`}>
                      {tab.index}
                    </span>
                    <span className="relative z-10">{tab.value}</span>
                    <span className="relative z-10 hidden text-[10px] opacity-75 sm:inline">
                      ({tab.count})
                    </span>
                    {isActive ? (
                      <motion.span
                        layoutId="trending-tab-indicator"
                        transition={{ duration: 0.35, ease: EDITORIAL_EASE }}
                        className="absolute inset-0 rounded-full bg-brown-900"
                      />
                    ) : null}
                  </button>
                );
              })}
            </div>
          </FadeUp>

          {/* 3-Col Desktop / 2-Col Tablet & Mobile Product Grid */}
          <motion.div
            layout={!prefersReduced}
            className="mt-10 grid grid-cols-2 gap-x-4 gap-y-8 sm:gap-6 lg:mt-12 lg:grid-cols-3"
          >
            <AnimatePresence mode="popLayout">
              {filteredProducts.map((product) => (
                <ProductCard key={product.id} product={product} />
              ))}
            </AnimatePresence>
          </motion.div>

          <div className="mt-12 flex justify-center">
            <Button to="/shop" variant="terracotta">
              Shop All Products
            </Button>
          </div>
        </div>
      </section>

      {/* 6. BRAND STORY + MISSION / VISION */}
      <section className="section-pad bg-sand-50" aria-label="Brand Story, Mission and Vision">
        <div className="container-site">
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-12 lg:gap-12">
            {/* Sticky Left Image */}
            <div className="lg:col-span-5 lg:sticky lg:top-28 lg:self-start">
              <ClipReveal>
                <div className="aspect-[3/4] overflow-hidden rounded-media border border-sand-300 bg-sand-100">
                  <img
                    src="/images/brand-story.webp"
                    alt="Close editorial view of AARAM heavyweight cotton T-shirt collar and drape"
                    width={896}
                    height={1200}
                    loading="lazy"
                    decoding="async"
                    className="h-full w-full object-cover object-top"
                  />
                </div>
              </ClipReveal>
            </div>

            {/* Right Story + 01 / 02 Cards */}
            <div className="lg:col-span-7">
              <FadeUp>
                <SectionHeading
                  microLabel="OUR STORY"
                  lines={['BUILT FOR', 'QUIET COMFORT']}
                />

                <div className="mt-6 max-w-xl space-y-4 text-base leading-relaxed text-brown-700">
                  <p>
                    AARAM began with a simple idea: everyday streetwear should feel effortless from the first moment you put it on. We strip away noisy graphics and heavy markups to focus on breathable combed cotton, clean necklines, and relaxed unisex fits.
                  </p>
                  <p>
                    Each T-shirt and cap is constructed for daily repetition—warm enough in weight to drape cleanly, soft enough to live in through work, travel, and downtime.
                  </p>
                </div>
              </FadeUp>

              {/* Mission / Vision 01 / 02 Cards */}
              <div className="mt-10 grid grid-cols-1 gap-6 sm:grid-cols-2">
                <FadeUp delay={0.1}>
                  <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-card border border-sand-300 bg-cream-white p-7">
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-terracotta-500" />
                    <span className="font-display text-4xl font-bold tracking-display text-terracotta-500 md:text-5xl">
                      01
                    </span>
                    <div className="mt-8">
                      <p className="micro-label text-brown-700">Mission</p>
                      <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-brown-900">
                        Everyday Wardrobe Staples
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-brown-700">
                        To craft comfortable, durable unisex T-shirts and headwear with refined cuts and honest, accessible pricing.
                      </p>
                    </div>
                  </div>
                </FadeUp>

                <FadeUp delay={0.2}>
                  <div className="relative flex h-full flex-col justify-between overflow-hidden rounded-card border border-sand-300 bg-cream-white p-7">
                    <span aria-hidden="true" className="absolute inset-x-0 top-0 h-1 bg-teal-600" />
                    <span className="font-display text-4xl font-bold tracking-display text-teal-600 md:text-5xl">
                      02
                    </span>
                    <div className="mt-8">
                      <p className="micro-label text-brown-700">Vision</p>
                      <h3 className="mt-2 font-display text-xl font-bold tracking-tight text-brown-900">
                        Comfort Without Compromise
                      </h3>
                      <p className="mt-3 text-sm leading-relaxed text-brown-700">
                        To build a trusted daily apparel label rooted in quality fabric, calm design, and long-term wearability.
                      </p>
                    </div>
                  </div>
                </FadeUp>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 7. WHY CHOOSE AARAM (Sand-100) */}
      <section className="section-pad bg-sand-100" aria-label="Why Choose AARAM">
        <div className="container-site">
          <FadeUp>
            <div className="border-t border-dashed border-sand-300 pt-10 md:pt-12">
              <SectionHeading lines={['WHY CHOOSE', 'AARAM']} align="center" />
            </div>
          </FadeUp>

          <div className="mt-10 grid grid-cols-1 gap-6 md:mt-12 md:grid-cols-3">
            {VERIFIABLE_PILLARS.map((pillar, idx) => (
              <FadeUp key={pillar.name} delay={idx * 0.1}>
                <ReviewCard
                  name={pillar.name}
                  source={pillar.source}
                  accent={pillar.accent}
                  text={pillar.text}
                />
              </FadeUp>
            ))}
          </div>
        </div>
      </section>

      {/* 8. CTA BAND (Brown-900 + Subtle Color Glow) */}
      <section
        className="relative overflow-hidden bg-brown-900 py-[72px] text-cream-white md:py-[104px]"
        aria-label="Shop or connect on WhatsApp"
      >
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-0 opacity-35"
          style={{
            background:
              'radial-gradient(circle at 85% 20%, #B84C2E 0%, transparent 45%), radial-gradient(circle at 12% 85%, #1D5C63 0%, transparent 45%)',
          }}
        />
        <div className="container-site relative z-10 flex flex-col items-start justify-between gap-8 lg:flex-row lg:items-end">
          <FadeUp>
            <SectionHeading
              microLabel="AARAM STUDIO"
              lines={['WEAR YOUR', 'COMFORT']}
              tone="light"
            />
            <p className="mt-4 max-w-md text-sm leading-relaxed text-sand-100/85 md:text-base">
              Ready to find your everyday fit? Explore our current T-shirts and caps, or message us directly for sizing help.
            </p>
          </FadeUp>

          <FadeUp delay={0.15} className="flex w-full flex-col gap-3 sm:w-auto sm:flex-row">
            <Button
              href={buildWhatsAppUrl('Hi AARAM, I would like help choosing a size or placing an order.')}
              target="_blank"
              variant="outline"
              className="w-full sm:w-auto"
            >
              Chat on WhatsApp
            </Button>
            <Button to="/shop" variant="terracotta" className="w-full sm:w-auto">
              Shop Now
            </Button>
          </FadeUp>
        </div>
      </section>
    </div>
  );
}
