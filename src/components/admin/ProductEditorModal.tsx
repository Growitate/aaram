import { useState, useEffect, useRef } from 'react';
import {
  X,
  Check,
  Crop,
  Upload,
  Image as ImageIcon,
  AlertCircle,
  Sparkles,
  FileText,
  Link2,
  Lock,
  ArrowDown,
  ArrowUp,
} from 'lucide-react';
import { Product, getStaticCareInstruction } from '../../data/products';
import { uploadProductImage } from '../../data/dbApi';
import { ImageCropperModal } from './ImageCropperModal';

interface ProductEditorModalProps {
  isOpen: boolean;
  product: Product | null;
  onSave: (product: Product) => Promise<void> | void;
  onClose: () => void;
}

interface ImageSlot {
  src: string;
  alt: string;
  label: string;
}

const DEFAULT_SLOT_LABELS = [
  'Slot 1 • Primary Cover (Catalog Hero)',
  'Slot 2 • Angle / Model Profile',
  'Slot 3 • Fabric Weave & Detail',
  'Slot 4 • Lifestyle & Silhouette',
];

const AVAILABLE_SIZES = ['S', 'M', 'L', 'XL', 'XXL', 'One Size'];

const SAMPLE_PRESETS = [
  '/images/prod-classic-oversized-tee.webp',
  '/images/collection-tee.webp',
  '/images/brand-story.webp',
  '/images/style-comfort-duo.webp',
  '/images/prod-essential-crew-tee.webp',
  '/images/prod-signature-cap.webp',
  '/images/prod-dad-cap.webp',
  '/images/prod-snapback-cap.webp',
];

function getDefaultDetailsForCategory(category: string) {
  if (category === 'Caps') {
    return {
      description:
        'Clean curved brim and reinforced front crown built for daily comfort. Finished with breathable stitched eyelets and an adjustable strap.',
      fit: 'One size fits most (54–61 cm) with adjustable rear strap.',
      fabric: '100% Brushed Cotton Twill with soft moisture-wicking sweatband.',
      care: getStaticCareInstruction('Caps'),
      shipping: 'Shipped in a protective box within 24–48 hours across India.',
      returns: '7-day easy exchange or return in unused condition with original packaging.',
    };
  }

  return {
    description:
      'Cut for daily ease with a structured rib collar and breathable cotton drape. Pre-washed for minimal shrinkage and lasting softness from the first wear.',
    fit: 'Unisex everyday fit with balanced shoulder proportions and comfortable room.',
    fabric: '100% Combed Ring-Spun Cotton, 210–240 GSM bio-washed knit.',
    care: getStaticCareInstruction('T-Shirts'),
    shipping: 'Dispatched within 24–48 hours across India. Estimated delivery in 3–5 business days.',
    returns: '7-day easy exchange or return on unworn items with original tags intact.',
  };
}

export function ProductEditorModal({
  isOpen,
  product,
  onSave,
  onClose,
}: ProductEditorModalProps) {
  const isEditing = Boolean(product);

  const [name, setName] = useState('');
  const [slug, setSlug] = useState('');
  const [category, setCategory] = useState<string>('T-Shirts');
  const [price, setPrice] = useState<number>(799);
  const [mrp, setMrp] = useState<number>(999);
  const [sizes, setSizes] = useState<string[]>(['S', 'M', 'L', 'XL']);
  const [description, setDescription] = useState('');
  const [shipping, setShipping] = useState('');
  const [returnsPolicy, setReturnsPolicy] = useState('');

  const [images, setImages] = useState<ImageSlot[]>([
    { src: '', alt: '', label: DEFAULT_SLOT_LABELS[0] },
    { src: '', alt: '', label: DEFAULT_SLOT_LABELS[1] },
    { src: '', alt: '', label: DEFAULT_SLOT_LABELS[2] },
    { src: '', alt: '', label: DEFAULT_SLOT_LABELS[3] },
  ]);

  const [cropperSlotIndex, setCropperSlotIndex] = useState<number | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [isSaving, setIsSaving] = useState(false);
  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const imagesSectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!isOpen) return;
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    return () => {
      document.body.style.overflow = prevOverflow;
    };
  }, [isOpen]);

  useEffect(() => {
    if (!isOpen) return;

    if (product) {
      const defaults = getDefaultDetailsForCategory(product.category);
      setName(product.name);
      setSlug(product.slug);
      setCategory(product.category || 'T-Shirts');
      setPrice(product.price);
      setMrp(product.mrp || product.price);
      setSizes(product.sizes?.length ? product.sizes : ['M', 'L', 'XL']);
      setDescription(product.description || product.shortDescription || '');
      setShipping(product.shipping || defaults.shipping);
      setReturnsPolicy(product.returns || defaults.returns);

      const galleryItems = product.gallery || [];
      const slots: ImageSlot[] = [0, 1, 2, 3].map((idx) => {
        const item = galleryItems[idx];
        return {
          src: item ? item.src : idx === 0 ? product.image : '',
          alt: item ? item.alt : `${product.name} view ${idx + 1}`,
          label: DEFAULT_SLOT_LABELS[idx],
        };
      });
      setImages(slots);
    } else {
      const defaults = getDefaultDetailsForCategory('T-Shirts');
      setName('');
      setSlug('');
      setCategory('T-Shirts');
      setPrice(799);
      setMrp(999);
      setSizes(['S', 'M', 'L', 'XL']);
      setDescription('');
      setShipping(defaults.shipping);
      setReturnsPolicy(defaults.returns);

      setImages([
        { src: '', alt: '', label: DEFAULT_SLOT_LABELS[0] },
        { src: '', alt: '', label: DEFAULT_SLOT_LABELS[1] },
        { src: '', alt: '', label: DEFAULT_SLOT_LABELS[2] },
        { src: '', alt: '', label: DEFAULT_SLOT_LABELS[3] },
      ]);
    }

    setErrorMessage(null);
    setIsSaving(false);
  }, [isOpen, product]);

  const handleCategoryChange = (nextCategory: string) => {
    setCategory(nextCategory);
    if (!isEditing) {
      const defaults = getDefaultDetailsForCategory(nextCategory);
      setShipping(defaults.shipping);
      setReturnsPolicy(defaults.returns);
      if (nextCategory === 'Caps') {
        setSizes(['One Size']);
      } else if (sizes.length === 1 && sizes[0] === 'One Size') {
        setSizes(['S', 'M', 'L', 'XL']);
      }
    }
  };

  const toggleSize = (size: string) => {
    if (sizes.includes(size)) {
      if (sizes.length === 1) return;
      setSizes(sizes.filter((s) => s !== size));
    } else {
      setSizes([...sizes, size]);
    }
  };

  const handleUpdateImageSlot = (idx: number, newSrc: string) => {
    setImages((prev) => {
      const copy = [...prev];
      copy[idx] = { ...copy[idx], src: newSrc };
      return copy;
    });
  };

  const handleUploadImageFile = (idx: number, e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      if (typeof reader.result === 'string') {
        handleUpdateImageSlot(idx, reader.result);
      }
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  const handleBulkUploadFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    const files = Array.from(e.target.files || []).slice(0, 4);
    if (files.length === 0) return;

    Promise.all(
      files.map(
        (file) =>
          new Promise<string>((resolve) => {
            const reader = new FileReader();
            reader.onload = () =>
              resolve(typeof reader.result === 'string' ? reader.result : '');
            reader.onerror = () => resolve('');
            reader.readAsDataURL(file);
          })
      )
    ).then((results) => {
      const valid = results.filter(Boolean);
      if (valid.length === 0) return;
      setImages((prev) => {
        const next = [...prev];
        let cursor = 0;
        // Fill empty slots first, then overwrite from slot 0 if needed
        for (let i = 0; i < 4 && cursor < valid.length; i++) {
          if (!next[i].src?.trim()) {
            next[i] = { ...next[i], src: valid[cursor++] };
          }
        }
        for (let i = 0; i < 4 && cursor < valid.length; i++) {
          next[i] = { ...next[i], src: valid[cursor++] };
        }
        return next;
      });
    });

    e.target.value = '';
  };

  const handleSave = async () => {
    if (!name.trim()) {
      setErrorMessage('Please provide a product title / name.');
      return;
    }
    if (!Number.isFinite(price) || price <= 0) {
      setErrorMessage('Price must be greater than ₹0.');
      return;
    }
    const firstFilledImage = images.find((s) => Boolean(s.src?.trim()))?.src;
    if (!firstFilledImage) {
      setErrorMessage('Please upload, link, or crop at least one image (Slot 1) for this product.');
      return;
    }

    setErrorMessage(null);
    setIsSaving(true);

    try {
      const sanitizedSlug =
        (slug.trim() || name.trim())
          .toLowerCase()
          .replace(/[^a-z0-9]+/g, '-')
          .replace(/(^-|-$)+/g, '') || `item-${Date.now()}`;

      // Upload any new data:image/... slots to disk so db/products.json stays compact
      const uploadedSlots = await Promise.all(
        images.map(async (slot, idx) => {
          const rawSrc = slot.src?.trim();
          if (!rawSrc) return { ...slot, src: '' };
          if (rawSrc.startsWith('data:image/')) {
            const url = await uploadProductImage(rawSrc, `${sanitizedSlug}-${idx + 1}`);
            return { ...slot, src: url };
          }
          return { ...slot, src: rawSrc };
        })
      );

      const filledSlots = uploadedSlots.filter((s) => Boolean(s.src));
      const primaryImage = uploadedSlots[0]?.src || filledSlots[0].src;
      const galleryItems = filledSlots.map((slot, i) => ({
        src: slot.src,
        alt: slot.alt?.trim() || `${name.trim()} view ${i + 1}`,
      }));

      const defaults = getDefaultDetailsForCategory(category);
      const finalDescription = description.trim() || defaults.description;
      const finalShortDescription = finalDescription.slice(0, 120);
      const staticCare = getStaticCareInstruction(category);

      const finalProduct: Product = {
        id: product?.id || `aaram-${sanitizedSlug}-${Date.now().toString(36)}`,
        slug: sanitizedSlug,
        name: name.trim(),
        category,
        price: Number(price),
        mrp: mrp && mrp > 0 ? Number(mrp) : undefined,
        sizes: sizes.length ? sizes : ['One Size'],
        image: primaryImage,
        gallery: galleryItems,
        shortDescription: finalShortDescription,
        description: finalDescription,
        fit: product?.fit || defaults.fit,
        fabric: product?.fabric || defaults.fabric,
        care: staticCare,
        shipping: shipping.trim() || defaults.shipping,
        returns: returnsPolicy.trim() || defaults.returns,
        imageWidth: product?.imageWidth || 900,
        imageHeight: product?.imageHeight || 1200,
      };

      await onSave(finalProduct);
      onClose();
    } catch (err: any) {
      setErrorMessage(err?.message || 'Failed to save product. Please try again.');
    } finally {
      setIsSaving(false);
    }
  };

  if (!isOpen) return null;

  const configuredCount = images.filter((s) => Boolean(s.src?.trim())).length;

  return (
    <>
      <div
        className="fixed inset-0 z-[100] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-5 overflow-hidden"
        data-lenis-prevent
      >
        <div className="relative w-full max-w-4xl rounded-2xl bg-[#1A1614] border border-[#3A2F27] text-[#FAF6F0] shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
          {/* Header */}
          <div className="shrink-0 flex items-center justify-between gap-3 border-b border-[#2C241F] px-4 sm:px-6 py-4 bg-[#211B17]">
            <div className="flex items-center gap-3 min-w-0">
              <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-xl bg-[#B84C2E]/20 text-[#D96E4E] border border-[#B84C2E]/30">
                <ImageIcon className="h-5 w-5" />
              </span>
              <div className="min-w-0">
                <h3 className="text-base sm:text-lg font-bold text-white truncate">
                  {isEditing ? `Edit Product: ${product?.name}` : 'Add New Product'}
                </h3>
                <p className="text-xs text-[#A8988B] truncate">
                  Edit title, pricing, sizes, descriptions, fabric/care details, and up to 4 product images.
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2 shrink-0">
              <button
                type="button"
                onClick={() =>
                  imagesSectionRef.current?.scrollIntoView({ behavior: 'smooth', block: 'start' })
                }
                className="hidden sm:inline-flex items-center gap-1 rounded-lg bg-[#2B221D] hover:bg-[#382C25] border border-[#3E3027] px-2.5 py-1.5 text-[11px] font-mono text-[#DCC9B0] transition-colors"
                title="Scroll down to 4 product image slots"
              >
                <ArrowDown className="h-3 w-3 text-[#D96E4E]" />
                Images
              </button>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close editor"
                className="rounded-lg p-2 text-[#A8988B] hover:bg-[#2C241F] hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
          </div>

          {/* Scrollable Form Content */}
          <div
            ref={scrollContainerRef}
            data-lenis-prevent
            className="admin-modal-scroll min-h-0 flex-1 overflow-y-auto overscroll-contain p-4 sm:p-6 space-y-5"
          >
            {errorMessage && (
              <div className="flex items-center gap-2.5 rounded-xl bg-red-950/50 border border-red-800/60 p-3.5 text-sm text-red-200">
                <AlertCircle className="h-4 w-4 text-red-400 flex-shrink-0" />
                <span>{errorMessage}</span>
              </div>
            )}

            {/* Basic Information */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4">
              <div className="md:col-span-5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5">
                  Product Name / Title *
                </label>
                <input
                  type="text"
                  value={name}
                  onChange={(e) => setName(e.target.value)}
                  placeholder="e.g. Heavyweight Boxy Tee"
                  className="w-full rounded-xl bg-[#120F0E] border border-[#342A22] px-4 py-2.5 text-sm text-white placeholder-[#685A4F] focus:border-[#B84C2E] focus:outline-none focus:ring-1 focus:ring-[#B84C2E]"
                />
              </div>

              <div className="md:col-span-3">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5 flex items-center justify-between">
                  <span>Category *</span>
                  <span className="inline-flex items-center gap-1 text-[9px] font-mono text-amber-400/90 normal-case">
                    <Lock className="h-2.5 w-2.5" /> Fixed
                  </span>
                </label>
                <select
                  value={category}
                  onChange={(e) => handleCategoryChange(e.target.value)}
                  className="w-full rounded-xl bg-[#120F0E] border border-[#342A22] px-4 py-2.5 text-sm text-white focus:border-[#B84C2E] focus:outline-none focus:ring-1 focus:ring-[#B84C2E]"
                >
                  <option value="T-Shirts">T-Shirts</option>
                  <option value="Caps">Caps</option>
                </select>
              </div>

              <div className="md:col-span-4 grid grid-cols-2 gap-2.5">
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5">
                    Price (₹) *
                  </label>
                  <input
                    type="number"
                    min={1}
                    value={price}
                    onChange={(e) => setPrice(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#120F0E] border border-[#342A22] px-3.5 py-2.5 text-sm font-mono text-white focus:border-[#B84C2E] focus:outline-none"
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5">
                    Compare MRP (₹)
                  </label>
                  <input
                    type="number"
                    min={0}
                    value={mrp}
                    onChange={(e) => setMrp(Number(e.target.value))}
                    className="w-full rounded-xl bg-[#120F0E] border border-[#342A22] px-3.5 py-2.5 text-sm font-mono text-[#A8988B] focus:border-[#B84C2E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            {/* URL Slug & Available Sizes */}
            <div className="grid grid-cols-1 md:grid-cols-12 gap-4 items-start">
              <div className="md:col-span-5">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5">
                  URL Slug (Optional)
                </label>
                <input
                  type="text"
                  value={slug}
                  onChange={(e) => setSlug(e.target.value)}
                  placeholder="auto-generated-from-title"
                  className="w-full rounded-xl bg-[#120F0E] border border-[#342A22] px-4 py-2 text-xs font-mono text-[#C9B9AA] placeholder-[#5C4F44] focus:border-[#B84C2E] focus:outline-none"
                />
              </div>

              <div className="md:col-span-7">
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5">
                  Available Sizes
                </label>
                <div className="flex flex-wrap gap-2">
                  {AVAILABLE_SIZES.map((sz) => {
                    const isSelected = sizes.includes(sz);
                    return (
                      <button
                        key={sz}
                        type="button"
                        onClick={() => toggleSize(sz)}
                        className={`px-3.5 py-1.5 rounded-lg text-xs font-medium border transition-all ${
                          isSelected
                            ? 'bg-[#B84C2E] text-white border-[#B84C2E] shadow-sm'
                            : 'bg-[#14100E] text-[#9E8E81] border-[#342A22] hover:text-[#FAF6F0]'
                        }`}
                      >
                        {sz}
                      </button>
                    );
                  })}
                </div>
              </div>
            </div>

            {/* Product Description + Static Care Instructions */}
            <div className="rounded-xl bg-[#14100E] border border-[#2E241E] p-4 space-y-4">
              <div>
                <label className="block text-xs font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5 flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-[#B08968]" />
                  Product Description
                </label>
                <textarea
                  rows={3}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Detailed product copy shown on the product page..."
                  className="w-full rounded-xl bg-[#0F0D0B] border border-[#342A22] px-4 py-2.5 text-sm text-white placeholder-[#685A4F] focus:border-[#B84C2E] focus:outline-none resize-y"
                />
              </div>

              {/* Editable Shipping & Returns */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5">
                    Shipping
                  </label>
                  <textarea
                    rows={2}
                    value={shipping}
                    onChange={(e) => setShipping(e.target.value)}
                    placeholder="Dispatch timeline and delivery details..."
                    className="w-full rounded-xl bg-[#0F0D0B] border border-[#342A22] px-3.5 py-2 text-xs text-white placeholder-[#685A4F] focus:border-[#B84C2E] focus:outline-none resize-y"
                  />
                </div>
                <div>
                  <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#C9B9AA] mb-1.5">
                    Returns &amp; Exchanges
                  </label>
                  <textarea
                    rows={2}
                    value={returnsPolicy}
                    onChange={(e) => setReturnsPolicy(e.target.value)}
                    placeholder="Return and exchange policy details..."
                    className="w-full rounded-xl bg-[#0F0D0B] border border-[#342A22] px-3.5 py-2 text-xs text-white placeholder-[#685A4F] focus:border-[#B84C2E] focus:outline-none resize-y"
                  />
                </div>
              </div>

              {/* Static, Non-Editable Care Instructions (Category-locked) */}
              <div className="rounded-xl bg-[#0F0D0B] border border-[#2B221C] p-3.5">
                <div className="flex items-center justify-between gap-2 mb-1.5">
                  <span className="text-[11px] font-semibold uppercase tracking-wider text-[#C9B9AA]">
                    Care Instructions ({category === 'Caps' ? 'All Caps' : 'All T-Shirts'})
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400/90 bg-[#1B1512] px-2 py-0.5 rounded border border-[#32261F]">
                    <Lock className="h-2.5 w-2.5" />
                    Static • Not Editable
                  </span>
                </div>
                <p className="text-xs text-[#A8988B] leading-relaxed select-none">
                  {getStaticCareInstruction(category)}
                </p>
              </div>
            </div>

            {/* 4 PRODUCT IMAGES WITH DEVICE UPLOAD, IMAGE URL & CROP */}
            <div
              ref={imagesSectionRef}
              className="rounded-xl border border-[#3E3027] bg-[#14100E] p-4 space-y-4 scroll-mt-4"
            >
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 border-b border-[#2C231C] pb-3">
                <div>
                  <h4 className="text-sm font-bold text-white flex items-center gap-2">
                    <Sparkles className="h-4 w-4 text-[#D96E4E]" />
                    Product Images (4 Slots — Device Upload or Image URL)
                  </h4>
                  <p className="text-xs text-[#9E8E81] mt-0.5">
                    Add up to 4 images per product by uploading from your device or pasting an image URL.
                  </p>
                </div>
                <div className="flex items-center gap-2 shrink-0">
                  <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-lg bg-[#2A211B] hover:bg-[#382D26] border border-[#443329] text-xs font-semibold text-[#FAF6F0] cursor-pointer transition-colors">
                    <Upload className="h-3.5 w-3.5 text-[#D96E4E]" />
                    <span>Upload 4 from Device</span>
                    <input
                      type="file"
                      accept="image/*"
                      multiple
                      onChange={handleBulkUploadFiles}
                      className="hidden"
                    />
                  </label>
                  <span className="text-[11px] font-mono bg-[#281F19] text-[#D96E4E] px-2.5 py-1.5 rounded-lg border border-[#3A2D24]">
                    {configuredCount} / 4
                  </span>
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3.5">
                {images.map((slot, idx) => (
                  <div
                    key={idx}
                    className="flex flex-col rounded-xl bg-[#1C1613] border border-[#2E241E] overflow-hidden p-2.5 transition-all hover:border-[#B84C2E]/60 shadow-sm"
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="text-[11px] font-mono font-bold text-[#D96E4E]">
                        Image {idx + 1} {idx === 0 ? '*' : ''}
                      </span>
                      <span className="text-[10px] text-[#8F7D70] truncate max-w-[100px]">
                        {idx === 0
                          ? 'Primary'
                          : idx === 1
                          ? 'Angle'
                          : idx === 2
                          ? 'Detail'
                          : 'Lifestyle'}
                      </span>
                    </div>

                    <div className="relative aspect-[3/4] w-full rounded-lg bg-[#0C0A09] border border-[#30251E] overflow-hidden">
                      {slot.src ? (
                        <>
                          <img
                            src={slot.src}
                            alt={slot.alt || `Image ${idx + 1}`}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute top-1.5 right-1.5 flex items-center gap-1">
                            <button
                              type="button"
                              onClick={() => setCropperSlotIndex(idx)}
                              title="Crop & Preview"
                              className="inline-flex items-center gap-1 rounded-md bg-black/75 hover:bg-[#B84C2E] px-2 py-1 text-[10px] font-semibold text-white backdrop-blur-sm border border-white/15 transition-colors"
                            >
                              <Crop className="h-3 w-3" />
                              Crop
                            </button>
                            <button
                              type="button"
                              onClick={() => handleUpdateImageSlot(idx, '')}
                              title="Remove image"
                              aria-label={`Remove image ${idx + 1}`}
                              className="inline-flex items-center justify-center rounded-md bg-black/75 hover:bg-rose-700 p-1 text-white backdrop-blur-sm border border-white/15 transition-colors"
                            >
                              <X className="h-3 w-3" />
                            </button>
                          </div>
                        </>
                      ) : (
                        <div className="w-full h-full flex flex-col items-center justify-center p-3 text-center bg-[#100D0B] border-2 border-dashed border-[#2E231C]">
                          <div className="h-9 w-9 rounded-xl bg-[#1C1613] border border-[#35281F] flex items-center justify-center text-[#7A6B5F] mb-1.5">
                            <ImageIcon className="h-4 w-4" />
                          </div>
                          <span className="text-[11px] font-semibold text-[#C9B9AA]">
                            Slot {idx + 1} Empty
                          </span>
                          <button
                            type="button"
                            onClick={() => setCropperSlotIndex(idx)}
                            className="mt-2 inline-flex items-center gap-1 px-2.5 py-1 rounded-md bg-[#1F1815] hover:bg-[#2A211C] text-[10px] font-medium text-[#C9B9AA] border border-[#33261F] transition-colors"
                          >
                            <Crop className="h-3 w-3 text-[#D96E4E]" />
                            Presets / Crop
                          </button>
                        </div>
                      )}
                    </div>

                    {/* Both Upload Options Always Visible */}
                    <div className="mt-2.5 space-y-2">
                      <label className="w-full flex items-center justify-center gap-1.5 py-1.5 px-2.5 rounded-lg bg-[#B84C2E] hover:bg-[#9A3B21] text-xs font-semibold text-white cursor-pointer transition-colors">
                        <Upload className="h-3.5 w-3.5" />
                        <span>{slot.src ? 'Change from Device' : 'Upload from Device'}</span>
                        <input
                          type="file"
                          accept="image/*"
                          onChange={(e) => handleUploadImageFile(idx, e)}
                          className="hidden"
                        />
                      </label>

                      <div className="relative">
                        <Link2 className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 h-3 w-3 text-[#8F7D70]" />
                        <input
                          type="url"
                          value={slot.src.startsWith('data:') ? '' : slot.src}
                          onChange={(e) => handleUpdateImageSlot(idx, e.target.value)}
                          placeholder="Or paste image URL..."
                          aria-label={`Image ${idx + 1} URL`}
                          className="w-full rounded-lg bg-[#0F0D0B] border border-[#342A22] pl-7 pr-2.5 py-1.5 text-[11px] text-white placeholder-[#685A4F] focus:border-[#B84C2E] focus:outline-none"
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Footer Controls */}
          <div className="shrink-0 flex items-center justify-between border-t border-[#2C241F] px-4 sm:px-6 py-4 bg-[#211B17]">
            <button
              type="button"
              onClick={() => scrollContainerRef.current?.scrollTo({ top: 0, behavior: 'smooth' })}
              className="inline-flex items-center gap-1 text-xs text-[#B08968] hover:text-[#FAF6F0] transition-colors"
            >
              <ArrowUp className="h-3.5 w-3.5" />
              <span>Scroll to Top</span>
            </button>
            <div className="flex items-center gap-3 ml-auto">
              <button
                type="button"
                onClick={onClose}
                disabled={isSaving}
                className="px-4 py-2.5 rounded-xl border border-[#3A2E25] bg-[#1B1613] hover:bg-[#251D18] text-sm font-medium text-[#C9B9AA] transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleSave}
                disabled={isSaving}
                className="flex items-center gap-2 px-6 py-2.5 rounded-xl bg-[#B84C2E] hover:bg-[#9A3B21] disabled:opacity-60 text-sm font-semibold text-white shadow-lg shadow-[#B84C2E]/25 transition-all"
              >
                <Check className="h-4 w-4" />
                {isSaving
                  ? 'Saving...'
                  : isEditing
                  ? 'Save Product Changes'
                  : 'Add Product to Store'}
              </button>
            </div>
          </div>
        </div>
      </div>

      {cropperSlotIndex !== null && (
        <ImageCropperModal
          isOpen={true}
          slotIndex={cropperSlotIndex + 1}
          slotLabel={DEFAULT_SLOT_LABELS[cropperSlotIndex]}
          initialImage={images[cropperSlotIndex]?.src || SAMPLE_PRESETS[cropperSlotIndex % SAMPLE_PRESETS.length]}
          onSave={(croppedDataUrl) => {
            handleUpdateImageSlot(cropperSlotIndex, croppedDataUrl);
            setCropperSlotIndex(null);
          }}
          onClose={() => setCropperSlotIndex(null)}
        />
      )}
    </>
  );
}
