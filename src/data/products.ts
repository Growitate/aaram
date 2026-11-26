import { useEffect, useState } from 'react';
import { fetchProductsFromDb, saveAllProductsToDb } from './dbApi';

export type ProductCategory = 'T-Shirts' | 'Caps' | string;

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: ProductCategory;
  price: number;
  mrp?: number;
  sizes: string[];
  image: string;
  gallery: { src: string; alt: string }[];
  shortDescription: string;
  description: string;
  fit: string;
  fabric: string;
  care: string;
  shipping: string;
  returns: string;
  imageWidth: number;
  imageHeight: number;
}

export const WHATSAPP_NUMBER = '918762765882';
export const CONTACT_PHONE = '8762765882';
export const CONTACT_EMAIL = 'navonmesaecommerce@gmail.com';

export function formatINR(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

export function buildWhatsAppUrl(message: string): string {
  return `https://wa.me/${WHATSAPP_NUMBER}?text=${encodeURIComponent(message)}`;
}

export const STATIC_CARE_INSTRUCTIONS = {
  'T-Shirts':
    'Machine wash cold inside-out with like colours. Line dry in shade. Do not bleach or iron directly on seams or prints.',
  Caps:
    'Spot clean gently with a damp cloth and mild soap. Air dry away from direct heat. Do not machine wash, bleach, or tumble dry.',
} as const;

export function getStaticCareInstruction(category: string): string {
  return category === 'Caps'
    ? STATIC_CARE_INSTRUCTIONS.Caps
    : STATIC_CARE_INSTRUCTIONS['T-Shirts'];
}

export const DEFAULT_PRODUCTS: Product[] = [
  {
    id: 'aaram-classic-oversized-tee',
    slug: 'classic-oversized-tee',
    name: 'Classic Oversized Tee',
    category: 'T-Shirts',
    price: 799,
    mrp: 999,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    image: '/images/prod-classic-oversized-tee.webp',
    gallery: [
      {
        src: '/images/prod-classic-oversized-tee.webp',
        alt: 'Classic Oversized Tee in Warm Sand front view',
      },
      {
        src: '/images/collection-tee.webp',
        alt: 'Classic Oversized Tee styled on model in warm camel backdrop',
      },
      {
        src: '/images/brand-story.webp',
        alt: 'Classic Oversized Tee ribbed crew collar and combed cotton drape',
      },
      {
        src: '/images/style-comfort-duo.webp',
        alt: 'Classic Oversized Tee relaxed lifestyle fit preview',
      },
    ],
    shortDescription: 'Relaxed drop-shoulder silhouette in 240 GSM combed cotton.',
    description:
      'Cut for daily ease with a structured rib collar and breathable heavyweight drape. Pre-washed for minimal shrinkage and lasting softness from the first wear.',
    fit: 'Unisex oversized drop-shoulder fit. Take your regular size for a relaxed drape, or size down for a closer silhouette.',
    fabric: '100% Combed Ring-Spun Cotton, 240 GSM single jersey knit. Bio-washed for a smooth handfeel.',
    care: STATIC_CARE_INSTRUCTIONS['T-Shirts'],
    shipping: 'Dispatched within 24–48 hours across India. Estimated delivery in 3–5 business days.',
    returns: '7-day easy exchange or return on unworn items with original tags intact.',
    imageWidth: 900,
    imageHeight: 1200,
  },
  {
    id: 'aaram-essential-crew-tee',
    slug: 'essential-crew-tee',
    name: 'Essential Crew Tee',
    category: 'T-Shirts',
    price: 649,
    mrp: 799,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    image: '/images/prod-essential-crew-tee.webp',
    gallery: [
      {
        src: '/images/prod-essential-crew-tee.webp',
        alt: 'Essential Crew Tee in Espresso front view',
      },
      {
        src: '/images/collection-cap.webp',
        alt: 'Essential Crew Tee in Espresso styled with Signature Cap',
      },
      {
        src: '/images/style-comfort-duo.webp',
        alt: 'Essential Crew Tee paired in everyday unisex fit',
      },
      {
        src: '/images/collection-peek-1.webp',
        alt: 'Essential Crew Tee premium collar weave and stitching',
      },
    ],
    shortDescription: 'Balanced regular fit built for layering or wearing solo.',
    description:
      'Our everyday foundation tee in breathable 210 GSM cotton. Clean shoulder seams and a high-recovery crew neckline hold their shape wash after wash.',
    fit: 'Unisex tailored everyday fit with clean shoulder structure and comfortable torso room.',
    fabric: '100% Combed Cotton, 210 GSM breathable midweight jersey.',
    care: STATIC_CARE_INSTRUCTIONS['T-Shirts'],
    shipping: 'Dispatched within 24–48 hours across India. Estimated delivery in 3–5 business days.',
    returns: '7-day easy exchange or return on unworn items with original tags intact.',
    imageWidth: 900,
    imageHeight: 1200,
  },
  {
    id: 'aaram-graphic-street-tee',
    slug: 'graphic-street-tee',
    name: 'Graphic Street Tee',
    category: 'T-Shirts',
    price: 899,
    mrp: 1199,
    sizes: ['S', 'M', 'L', 'XL', 'XXL'],
    image: '/images/prod-graphic-street-tee.webp',
    gallery: [
      {
        src: '/images/prod-graphic-street-tee.webp',
        alt: 'Graphic Street Tee in Cream with minimalist espresso chest emblem',
      },
      {
        src: '/images/collection-peek-1.webp',
        alt: 'Folded heavyweight combed cotton fabric detail',
      },
      {
        src: '/images/brand-story.webp',
        alt: 'Graphic Street Tee heavyweight cotton collar and shoulder drape',
      },
      {
        src: '/images/collection-tee.webp',
        alt: 'Graphic Street Tee lookbook styling',
      },
    ],
    shortDescription: 'Minimal architectural chest print on heavyweight cream cotton.',
    description:
      'Designed around understated line geometry rather than loud graphics. Screen-printed with soft-hand water-based ink on dense 240 GSM jersey.',
    fit: 'Relaxed boxy streetwear cut with dropped shoulders and generous sleeve length.',
    fabric: '100% Heavyweight Combed Cotton, 240 GSM with soft-touch water-based print.',
    care: STATIC_CARE_INSTRUCTIONS['T-Shirts'],
    shipping: 'Dispatched within 24–48 hours across India. Estimated delivery in 3–5 business days.',
    returns: '7-day easy exchange or return on unworn items with original tags intact.',
    imageWidth: 900,
    imageHeight: 1200,
  },
  {
    id: 'aaram-signature-cap',
    slug: 'signature-cap',
    name: 'Signature Cap',
    category: 'Caps',
    price: 549,
    mrp: 699,
    sizes: ['One Size'],
    image: '/images/prod-signature-cap.webp',
    gallery: [
      {
        src: '/images/prod-signature-cap.webp',
        alt: 'Signature Cap in Camel three-quarter front angle',
      },
      {
        src: '/images/collection-cap.webp',
        alt: 'Signature Cap worn in editorial studio lighting',
      },
      {
        src: '/images/collection-peek-2.webp',
        alt: 'Signature Cap fabric texture and curved brim detail',
      },
      {
        src: '/images/prod-snapback-cap.webp',
        alt: 'Signature Cap rear clasp and ventilation detail',
      },
    ],
    shortDescription: 'Structured 6-panel cotton twill cap with tonal metal clasp.',
    description:
      'Clean curved brim and reinforced front buckram hold a crisp silhouette all day. Finished with breathable stitched eyelets and an adjustable strap.',
    fit: 'One size fits most (54–61 cm) via rear brushed metal tri-glide adjuster.',
    fabric: '100% Heavy Brushed Cotton Twill, 320 GSM with soft moisture-wicking sweatband.',
    care: STATIC_CARE_INSTRUCTIONS.Caps,
    shipping: 'Shipped in a protective box within 24–48 hours across India.',
    returns: '7-day easy exchange or return in unused condition with original packaging.',
    imageWidth: 900,
    imageHeight: 1200,
  },
  {
    id: 'aaram-dad-cap',
    slug: 'dad-cap',
    name: 'Dad Cap',
    category: 'Caps',
    price: 499,
    mrp: 649,
    sizes: ['One Size'],
    image: '/images/prod-dad-cap.webp',
    gallery: [
      {
        src: '/images/prod-dad-cap.webp',
        alt: 'Dad Cap in Warm Sand three-quarter studio view',
      },
      {
        src: '/images/collection-peek-2.webp',
        alt: 'Dad Cap stacked with structured AARAM headwear',
      },
      {
        src: '/images/style-comfort-duo.webp',
        alt: 'Dad Cap paired in relaxed everyday styling',
      },
      {
        src: '/images/prod-signature-cap.webp',
        alt: 'Dad Cap low profile profile side view',
      },
    ],
    shortDescription: 'Unstructured garment-washed twill cap for low-profile ease.',
    description:
      'Soft crown construction moulds naturally without stiffness. Enzyme-washed for a lived-in matte finish right out of the box.',
    fit: 'Unisex low-profile crown, adjustable 54–61 cm strap with tuck-in keeper.',
    fabric: '100% Enzyme-Washed Cotton Twill with tonal cotton interior taping.',
    care: STATIC_CARE_INSTRUCTIONS.Caps,
    shipping: 'Shipped in a protective box within 24–48 hours across India.',
    returns: '7-day easy exchange or return in unused condition with original packaging.',
    imageWidth: 900,
    imageHeight: 1200,
  },
  {
    id: 'aaram-snapback-cap',
    slug: 'snapback-cap',
    name: 'Snapback Cap',
    category: 'Caps',
    price: 599,
    mrp: 749,
    sizes: ['One Size'],
    image: '/images/prod-snapback-cap.webp',
    gallery: [
      {
        src: '/images/prod-snapback-cap.webp',
        alt: 'Snapback Cap in Espresso three-quarter studio angle',
      },
      {
        src: '/images/collection-cap.webp',
        alt: 'Snapback Cap styled with Espresso Crew Tee',
      },
      {
        src: '/images/collection-peek-2.webp',
        alt: 'Snapback Cap heavy twill construction detail',
      },
      {
        src: '/images/prod-dad-cap.webp',
        alt: 'Snapback Cap adjustable 7-notch snap closure detail',
      },
    ],
    shortDescription: 'High-crown flat-brim silhouette with tonal contrast stitching.',
    description:
      'Architectural high-crown profile built in structured cotton canvas. Clean under-visor finish and durable 7-hole snap closure for tailored sizing.',
    fit: 'One size (55–62 cm) adjustable 7-notch snapback closure.',
    fabric: '100% Structured Cotton Canvas with reinforced front panels and cotton sweatband.',
    care: STATIC_CARE_INSTRUCTIONS.Caps,
    shipping: 'Shipped in a protective box within 24–48 hours across India.',
    returns: '7-day easy exchange or return in unused condition with original packaging.',
    imageWidth: 900,
    imageHeight: 1200,
  },
];

const PRODUCTS_STORAGE_KEY = 'aaram_catalog_products_v1';

export function getStoredProducts(): Product[] {
  if (typeof window === 'undefined') return DEFAULT_PRODUCTS;
  try {
    const raw = localStorage.getItem(PRODUCTS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(DEFAULT_PRODUCTS));
      return DEFAULT_PRODUCTS;
    }
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed) && parsed.length > 0) {
      return parsed;
    }
    return DEFAULT_PRODUCTS;
  } catch (e) {
    console.error('Failed to read stored products', e);
    return DEFAULT_PRODUCTS;
  }
}

let catalogChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    catalogChannel = new BroadcastChannel('aaram_catalog_sync_v1');
  }
} catch {
  // Ignore unsupported environments
}

export function saveStoredProducts(products: Product[], syncFileDb = true): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(PRODUCTS_STORAGE_KEY, JSON.stringify(products));
  // Mutate in-memory PRODUCTS array so static imports reflect it
  PRODUCTS.length = 0;
  PRODUCTS.push(...products);
  window.dispatchEvent(new CustomEvent('aaram_products_changed', { detail: products }));

  try {
    catalogChannel?.postMessage({ type: 'CATALOG_SYNC', products });
  } catch {
    // Ignore channel errors
  }

  if (syncFileDb) {
    saveAllProductsToDb(products).catch((err) => {
      console.warn('Async file database save failed', err);
    });
  }
}

export function resetStoredProducts(): void {
  saveStoredProducts(DEFAULT_PRODUCTS, true);
}

// Global exported array for backwards compatibility
export const PRODUCTS: Product[] = [...getStoredProducts()];

export function getProductBySlug(slug: string): Product | undefined {
  const all = getStoredProducts();
  return all.find((p) => p.slug === slug);
}

export function useLiveProducts(): Product[] {
  const [products, setProducts] = useState<Product[]>(() => getStoredProducts());

  useEffect(() => {
    let isMounted = true;

    const syncFromDb = async () => {
      try {
        const dbProducts = await fetchProductsFromDb();
        if (isMounted && Array.isArray(dbProducts) && dbProducts.length > 0) {
          const nextJson = JSON.stringify(dbProducts);
          setProducts((prev) => (JSON.stringify(prev) === nextJson ? prev : dbProducts));
          if (localStorage.getItem(PRODUCTS_STORAGE_KEY) !== nextJson) {
            saveStoredProducts(dbProducts, false);
          }
        }
      } catch (err) {
        console.warn('Sync from DB failed', err);
      }
    };

    // 1. Immediate sync on mount
    syncFromDb();

    // 2. Poll every 2 seconds to catch edits/additions across tabs or direct file changes
    const pollTimer = setInterval(syncFromDb, 2000);

    // 3. Sync on window focus
    const handleFocus = () => {
      syncFromDb();
    };
    window.addEventListener('focus', handleFocus);

    // 4. Custom event for same-tab updates
    const handleLocalUpdate = (e: any) => {
      if (e.detail && Array.isArray(e.detail)) {
        setProducts(e.detail);
      } else {
        setProducts(getStoredProducts());
      }
    };
    window.addEventListener('aaram_products_changed', handleLocalUpdate);
    window.addEventListener('storage', handleLocalUpdate);

    // 5. BroadcastChannel for cross-tab instant sync
    const handleChannelMessage = (msg: MessageEvent) => {
      if (msg.data?.type === 'CATALOG_SYNC' && Array.isArray(msg.data.products)) {
        setProducts(msg.data.products);
        PRODUCTS.length = 0;
        PRODUCTS.push(...msg.data.products);
      }
    };
    catalogChannel?.addEventListener('message', handleChannelMessage);

    return () => {
      isMounted = false;
      clearInterval(pollTimer);
      window.removeEventListener('focus', handleFocus);
      window.removeEventListener('aaram_products_changed', handleLocalUpdate);
      window.removeEventListener('storage', handleLocalUpdate);
      catalogChannel?.removeEventListener('message', handleChannelMessage);
    };
  }, []);

  return products;
}
