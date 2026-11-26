import React, { createContext, useCallback, useContext, useEffect, useMemo, useState } from 'react';
import type { Product } from '../data/products';

export interface CartItem {
  key: string;
  productId: string;
  slug: string;
  name: string;
  price: number;
  image: string;
  size: string;
  quantity: number;
}

interface CartContextValue {
  items: CartItem[];
  totalItems: number;
  subtotal: number;
  isCartOpen: boolean;
  isSearchOpen: boolean;
  openCart: () => void;
  closeCart: () => void;
  openSearch: () => void;
  closeSearch: () => void;
  addItem: (
    product: Product,
    options?: { size?: string; quantity?: number; openDrawer?: boolean }
  ) => void;
  updateQuantity: (key: string, quantity: number) => void;
  removeItem: (key: string) => void;
  clearCart: () => void;
}

const STORAGE_KEY = 'aaram_cart_v1';

const CartContext = createContext<CartContextValue | undefined>(undefined);

function readStoredCart(): CartItem[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    if (!Array.isArray(parsed)) return [];
    return parsed.map((item) => ({
      key: `${item.productId}__${item.size}`,
      productId: String(item.productId),
      slug: String(item.slug),
      name: String(item.name),
      price: Number(item.price),
      image: String(item.image),
      size: String(item.size),
      quantity: Math.max(1, Number(item.quantity) || 1),
    }));
  } catch {
    return [];
  }
}

export function CartProvider({ children }: { children: React.ReactNode }) {
  const [items, setItems] = useState<CartItem[]>(() => readStoredCart());
  const [isCartOpen, setIsCartOpen] = useState(false);
  const [isSearchOpen, setIsSearchOpen] = useState(false);

  useEffect(() => {
    try {
      window.localStorage.setItem(STORAGE_KEY, JSON.stringify(items));
    } catch {
      // Ignore storage quota or private mode issues
    }
  }, [items]);

  // Synchronize cart items with catalog updates (price changes, title edits, image updates)
  useEffect(() => {
    const handleSync = (e: any) => {
      const latestProducts: Product[] = e.detail && Array.isArray(e.detail) ? e.detail : null;
      if (!latestProducts) return;
      setItems((prevItems) => {
        let hasChanges = false;
        const updated = prevItems.map((item) => {
          const match = latestProducts.find((p) => p.id === item.productId || p.slug === item.slug);
          if (match) {
            if (
              match.price !== item.price ||
              match.name !== item.name ||
              match.image !== item.image ||
              match.slug !== item.slug
            ) {
              hasChanges = true;
              return {
                ...item,
                productId: match.id,
                slug: match.slug,
                name: match.name,
                price: match.price,
                image: match.image,
              };
            }
          }
          return item;
        });
        return hasChanges ? updated : prevItems;
      });
    };

    window.addEventListener('aaram_products_changed', handleSync);
    return () => window.removeEventListener('aaram_products_changed', handleSync);
  }, []);

  const openCart = useCallback(() => setIsCartOpen(true), []);
  const closeCart = useCallback(() => setIsCartOpen(false), []);
  const openSearch = useCallback(() => setIsSearchOpen(true), []);
  const closeSearch = useCallback(() => setIsSearchOpen(false), []);

  const addItem = useCallback(
    (
      product: Product,
      options?: { size?: string; quantity?: number; openDrawer?: boolean }
    ) => {
      const size = options?.size ?? (product.sizes?.includes('M') ? 'M' : product.sizes?.[0] || 'One Size');
      const quantityToAdd = Math.max(1, options?.quantity ?? 1);
      const key = `${product.id}__${size}`;

      setItems((prev) => {
        const existing = prev.find((item) => item.key === key);
        if (existing) {
          return prev.map((item) =>
            item.key === key ? { ...item, quantity: item.quantity + quantityToAdd } : item
          );
        }
        return [
          ...prev,
          {
            key,
            productId: product.id,
            slug: product.slug,
            name: product.name,
            price: product.price,
            image: product.image,
            size,
            quantity: quantityToAdd,
          },
        ];
      });

      if (options?.openDrawer !== false) {
        setIsCartOpen(true);
      }
    },
    []
  );

  const updateQuantity = useCallback((key: string, quantity: number) => {
    setItems((prev) => {
      if (quantity <= 0) {
        return prev.filter((item) => item.key !== key);
      }
      return prev.map((item) => (item.key === key ? { ...item, quantity } : item));
    });
  }, []);

  const removeItem = useCallback((key: string) => {
    setItems((prev) => prev.filter((item) => item.key !== key));
  }, []);

  const clearCart = useCallback(() => setItems([]), []);

  const totalItems = useMemo(
    () => items.reduce((sum, item) => sum + item.quantity, 0),
    [items]
  );

  const subtotal = useMemo(
    () => items.reduce((sum, item) => sum + item.price * item.quantity, 0),
    [items]
  );

  const value = useMemo(
    () => ({
      items,
      totalItems,
      subtotal,
      isCartOpen,
      isSearchOpen,
      openCart,
      closeCart,
      openSearch,
      closeSearch,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    }),
    [
      items,
      totalItems,
      subtotal,
      isCartOpen,
      isSearchOpen,
      openCart,
      closeCart,
      openSearch,
      closeSearch,
      addItem,
      updateQuantity,
      removeItem,
      clearCart,
    ]
  );

  return <CartContext.Provider value={value}>{children}</CartContext.Provider>;
}

export function useCart(): CartContextValue {
  const ctx = useContext(CartContext);
  if (!ctx) {
    throw new Error('useCart must be used within CartProvider');
  }
  return ctx;
}
