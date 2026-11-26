import { useState, useMemo, useEffect } from 'react';
import {
  Search,
  Plus,
  Edit2,
  Trash2,
  Copy,
  ExternalLink,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  Product,
  getStoredProducts,
  saveStoredProducts,
  formatINR,
} from '../../data/products';
import {
  fetchProductsFromDb,
  saveAllProductsToDb,
  deleteProductFromDb,
  UnauthorizedAdminError,
} from '../../data/dbApi';
import { ProductEditorModal } from './ProductEditorModal';

export function ProductsCatalogView() {
  const [products, setProducts] = useState<Product[]>(() => getStoredProducts());
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [isEditorOpen, setIsEditorOpen] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let isMounted = true;
    const syncCatalog = async () => {
      try {
        const dbProducts = await fetchProductsFromDb();
        if (isMounted && Array.isArray(dbProducts) && dbProducts.length > 0) {
          setProducts(dbProducts);
          saveStoredProducts(dbProducts, false);
        }
      } catch (err) {
        console.warn('Sync catalog failed', err);
      }
    };

    syncCatalog();
    const timer = setInterval(syncCatalog, 3000);
    window.addEventListener('focus', syncCatalog);

    const handleLocal = (e: Event) => {
      const custom = e as CustomEvent<Product[]>;
      if (custom.detail && Array.isArray(custom.detail)) {
        setProducts(custom.detail);
      } else {
        setProducts(getStoredProducts());
      }
    };
    window.addEventListener('aaram_products_changed', handleLocal);

    return () => {
      isMounted = false;
      clearInterval(timer);
      window.removeEventListener('focus', syncCatalog);
      window.removeEventListener('aaram_products_changed', handleLocal);
    };
  }, []);

  const categories = useMemo(() => {
    const set = new Set<string>();
    products.forEach((p) => set.add(p.category));
    return ['All', ...Array.from(set)];
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products.filter((p) => {
      const matchCat = selectedCategory === 'All' || p.category === selectedCategory;
      const q = searchQuery.toLowerCase().trim();
      const matchQuery =
        !q ||
        p.name.toLowerCase().includes(q) ||
        p.slug.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.shortDescription.toLowerCase().includes(q);
      return matchCat && matchQuery;
    });
  }, [products, selectedCategory, searchQuery]);

  const handleSaveProduct = async (savedProduct: Product) => {
    const existingIndex = products.findIndex((p) => p.id === savedProduct.id);
    const updated =
      existingIndex >= 0
        ? products.map((p, i) => (i === existingIndex ? savedProduct : p))
        : [savedProduct, ...products];

    try {
      const ok = await saveAllProductsToDb(updated);
      if (!ok) {
        throw new Error('Server rejected catalog update.');
      }
      setProducts(updated);
      saveStoredProducts(updated, false);
      showToast(
        existingIndex >= 0
          ? `Updated "${savedProduct.name}" in catalog.`
          : `Added "${savedProduct.name}" to catalog.`
      );
    } catch (err: any) {
      if (err instanceof UnauthorizedAdminError) return;
      showToast(err?.message || 'Failed to save product.', 'error');
      throw err;
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    if (products.length <= 1) {
      showToast('At least one product must remain in the catalog.', 'error');
      setDeleteTarget(null);
      return;
    }

    const target = deleteTarget;
    setDeleteTarget(null);

    try {
      const ok = await deleteProductFromDb(target.id);
      if (!ok) {
        throw new Error('Failed to delete product from server.');
      }
      const updated = products.filter((p) => p.id !== target.id);
      setProducts(updated);
      saveStoredProducts(updated, false);
      showToast(`Deleted "${target.name}" from catalog.`);
    } catch (err: any) {
      if (err instanceof UnauthorizedAdminError) return;
      showToast(err?.message || 'Failed to delete product.', 'error');
    }
  };

  const handleDuplicateProduct = async (prod: Product) => {
    const suffix = Math.floor(100 + Math.random() * 900);
    const duplicated: Product = {
      ...prod,
      id: `aaram-${prod.slug}-copy-${suffix}`,
      slug: `${prod.slug}-copy-${suffix}`,
      name: `${prod.name} (Copy)`,
    };
    const updated = [duplicated, ...products];

    try {
      const ok = await saveAllProductsToDb(updated);
      if (!ok) throw new Error('Failed to duplicate product.');
      setProducts(updated);
      saveStoredProducts(updated, false);
      showToast(`Duplicated "${prod.name}".`);
    } catch (err: any) {
      if (err instanceof UnauthorizedAdminError) return;
      showToast(err?.message || 'Failed to duplicate product.', 'error');
    }
  };

  return (
    <div className="space-y-6">
      {toast && (
        <div
          className={`fixed top-6 right-6 z-[150] flex items-center gap-2.5 rounded-xl px-4 py-3 text-sm shadow-2xl backdrop-blur-md border ${
            toast.type === 'error'
              ? 'bg-rose-950/95 border-rose-700 text-rose-200'
              : 'bg-emerald-950/95 border-emerald-600/80 text-emerald-200'
          }`}
        >
          {toast.type === 'error' ? (
            <AlertCircle className="h-4 w-4 text-rose-400" />
          ) : (
            <CheckCircle2 className="h-4 w-4 text-emerald-400" />
          )}
          <span>{toast.message}</span>
        </div>
      )}

      {/* Top Banner & Quick Actions */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4 bg-[#1B1614] border border-[#342921] rounded-2xl p-5">
        <div>
          <div className="flex items-center gap-2">
            <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
            <h2 className="text-xl font-bold tracking-tight text-white">
              Products & Catalog Manager
            </h2>
          </div>
          <p className="text-xs text-[#9E8E81] mt-1">
            Add new products, edit existing product details, update images, or delete items from your storefront.
          </p>
        </div>

        <button
          type="button"
          onClick={() => {
            setEditingProduct(null);
            setIsEditorOpen(true);
          }}
          className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-xl bg-[#B84C2E] hover:bg-[#9A3B21] text-xs font-semibold text-white shadow-lg shadow-[#B84C2E]/20 transition-all active:scale-95"
        >
          <Plus className="h-4 w-4" />
          Add New Product
        </button>
      </div>

      {/* Catalog Search & Category Tabs */}
      <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3 bg-[#161210] border border-[#2F241E] rounded-xl p-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8F7D70]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search products by title, slug, fabric..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#0E0C0A] border border-[#322720] text-xs text-white placeholder-[#685A4F] focus:border-[#B84C2E] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {categories.map((cat) => {
            const count =
              cat === 'All'
                ? products.length
                : products.filter((p) => p.category === cat).length;
            const isActive = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setSelectedCategory(cat)}
                className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                  isActive
                    ? 'bg-[#B84C2E] text-white shadow-sm'
                    : 'text-[#9E8E81] hover:bg-[#251D18] hover:text-[#FAF6F0]'
                }`}
              >
                <span>{cat}</span>
                <span
                  className={`text-[10px] font-mono px-1.5 rounded-full ${
                    isActive ? 'bg-black/30 text-white' : 'bg-[#2A211B] text-[#8F7D70]'
                  }`}
                >
                  {count}
                </span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Products Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
        {filteredProducts.map((product) => {
          const gallery = product.gallery || [];
          const discountPercent =
            product.mrp && product.mrp > product.price
              ? Math.round(((product.mrp - product.price) / product.mrp) * 100)
              : null;

          return (
            <div
              key={product.id}
              className="rounded-2xl bg-[#181412] border border-[#322720] hover:border-[#B84C2E]/60 transition-all shadow-lg overflow-hidden flex flex-col group"
            >
              <div className="relative aspect-[3/4] w-full bg-[#0F0D0B] overflow-hidden">
                <img
                  src={product.image}
                  alt={product.name}
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                />

                <div className="absolute top-3 left-3 flex flex-col gap-1.5 items-start">
                  <span className="px-2.5 py-1 rounded-md bg-black/75 backdrop-blur-md text-[10px] font-mono font-bold tracking-wider text-[#DCC9B0] uppercase border border-white/10">
                    {product.category}
                  </span>
                  {discountPercent && (
                    <span className="px-2 py-0.5 rounded-md bg-[#B84C2E] text-white text-[10px] font-bold">
                      {discountPercent}% OFF
                    </span>
                  )}
                </div>

                <div className="absolute bottom-2 inset-x-2 bg-black/80 backdrop-blur-md rounded-xl p-1.5 border border-white/10 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    {gallery.slice(0, 4).map((item, slotIdx) => (
                      <div
                        key={slotIdx}
                        className="relative h-8 w-8 rounded-lg overflow-hidden border border-[#3E3027] flex-shrink-0"
                      >
                        <img src={item.src} alt="" className="w-full h-full object-cover" />
                      </div>
                    ))}
                  </div>
                  <span className="text-[10px] font-mono text-[#D96E4E] pr-1">
                    {gallery.length || 1} {gallery.length === 1 ? 'Image' : 'Images'}
                  </span>
                </div>
              </div>

              <div className="p-4 flex-1 flex flex-col justify-between">
                <div>
                  <h3 className="font-bold text-white text-base leading-tight">
                    {product.name}
                  </h3>
                  <p className="text-xs text-[#A8988B] mt-2 line-clamp-2 leading-relaxed">
                    {product.description || product.shortDescription}
                  </p>

                  <div className="mt-3 flex items-center justify-between pt-2.5 border-t border-[#261E1A]">
                    <div className="flex items-baseline gap-2">
                      <span className="text-base font-bold text-white font-mono">
                        {formatINR(product.price)}
                      </span>
                      {product.mrp && product.mrp > product.price && (
                        <span className="text-xs line-through text-[#7A6B5F] font-mono">
                          {formatINR(product.mrp)}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-1">
                      {product.sizes.slice(0, 4).map((s) => (
                        <span
                          key={s}
                          className="px-1.5 py-0.5 rounded text-[10px] font-mono bg-[#241C17] text-[#C9B9AA] border border-[#352820]"
                        >
                          {s}
                        </span>
                      ))}
                      {product.sizes.length > 4 && (
                        <span className="text-[10px] font-mono text-[#7A6B5F]">
                          +{product.sizes.length - 4}
                        </span>
                      )}
                    </div>
                  </div>
                </div>

                <div className="mt-4 pt-3 border-t border-[#261E1A] flex items-center justify-between gap-1.5">
                  <a
                    href={`/product/${product.slug}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="p-2 rounded-xl bg-[#211B17] hover:bg-[#2B231E] text-[#8F7D70] hover:text-[#DCC9B0] border border-[#322720] transition-colors"
                    title="View on Live Store"
                  >
                    <ExternalLink className="h-4 w-4" />
                  </a>

                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => handleDuplicateProduct(product)}
                      className="p-2 rounded-xl bg-[#211B17] hover:bg-[#2B231E] text-[#8F7D70] hover:text-[#DCC9B0] border border-[#322720] transition-colors"
                      title="Duplicate Product"
                    >
                      <Copy className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => setDeleteTarget(product)}
                      className="p-2 rounded-xl bg-[#211B17] hover:bg-rose-950/40 text-[#8F7D70] hover:text-rose-400 border border-[#322720] transition-colors"
                      title="Delete Product"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        setEditingProduct(product);
                        setIsEditorOpen(true);
                      }}
                      className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-[#B84C2E] hover:bg-[#9A3B21] text-xs font-semibold text-white shadow-sm transition-all"
                    >
                      <Edit2 className="h-3.5 w-3.5" />
                      Edit Details
                    </button>
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Product Editor Modal */}
      <ProductEditorModal
        isOpen={isEditorOpen}
        product={editingProduct}
        onSave={handleSaveProduct}
        onClose={() => {
          setIsEditorOpen(false);
          setEditingProduct(null);
        }}
      />

      {/* Delete Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#1A1614] border border-[#3E3027] p-6 text-[#FAF6F0] shadow-2xl">
            <h3 className="text-lg font-bold text-white">Delete Product?</h3>
            <p className="mt-2 text-xs text-[#A8988B] leading-relaxed">
              Are you sure you want to remove{' '}
              <span className="font-semibold text-white">&ldquo;{deleteTarget.name}&rdquo;</span>{' '}
              from the store catalog? This takes effect immediately.
            </p>
            <div className="mt-6 flex items-center justify-end gap-2.5">
              <button
                type="button"
                onClick={() => setDeleteTarget(null)}
                className="px-4 py-2 rounded-xl border border-[#3A2E25] bg-[#161210] text-xs font-medium text-[#C9B9AA] hover:bg-[#251D18]"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleConfirmDelete}
                className="px-4 py-2 rounded-xl bg-rose-700 hover:bg-rose-600 text-xs font-semibold text-white"
              >
                Delete Product
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
