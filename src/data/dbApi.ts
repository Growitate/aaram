import type { Product } from './products';
import type { Order } from './orders';
import { clearAdminSession, getAdminToken } from './adminAuth';

export class UnauthorizedAdminError extends Error {
  constructor(message = 'Session expired. Please sign in again.') {
    super(message);
    this.name = 'UnauthorizedAdminError';
  }
}

function getAuthHeaders(includeJson = true): Record<string, string> {
  const headers: Record<string, string> = {};
  if (includeJson) {
    headers['Content-Type'] = 'application/json';
  }
  const token = getAdminToken();
  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }
  return headers;
}

function handleUnauthorized(res: Response) {
  if (res.status === 401) {
    clearAdminSession();
    throw new UnauthorizedAdminError();
  }
}

// 1. PRODUCTS FILE DATABASE API
export async function fetchProductsFromDb(): Promise<Product[] | null> {
  try {
    const res = await fetch('/api/products');
    if (!res.ok) throw new Error(`HTTP ${res.status}`);
    const data = await res.json();
    return Array.isArray(data) ? data : null;
  } catch (err) {
    console.warn('File database fetch failed, falling back to local storage', err);
    return null;
  }
}

export async function saveProductToDb(product: Product): Promise<boolean> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(product),
  });
  handleUnauthorized(res);
  return res.ok;
}

export async function saveAllProductsToDb(products: Product[]): Promise<boolean> {
  const res = await fetch('/api/products', {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify(products),
  });
  handleUnauthorized(res);
  return res.ok;
}

export async function deleteProductFromDb(id: string): Promise<boolean> {
  const res = await fetch(`/api/products/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(false),
  });
  handleUnauthorized(res);
  return res.ok;
}

export async function uploadProductImage(dataUrl: string, name: string): Promise<string> {
  if (!dataUrl.startsWith('data:image/')) {
    return dataUrl;
  }
  const res = await fetch('/api/upload-image', {
    method: 'POST',
    headers: getAuthHeaders(true),
    body: JSON.stringify({ dataUrl, name }),
  });
  handleUnauthorized(res);
  const data = await res.json().catch(() => ({}));
  if (!res.ok || !data?.url) {
    throw new Error(data?.error || 'Failed to upload image');
  }
  return data.url as string;
}

// 2. ORDERS FILE DATABASE API
export async function fetchOrdersFromDb(): Promise<Order[]> {
  const res = await fetch('/api/orders', {
    headers: getAuthHeaders(false),
  });
  handleUnauthorized(res);
  if (!res.ok) throw new Error(`HTTP ${res.status}`);
  const data = await res.json();
  return Array.isArray(data) ? data : [];
}

export async function saveOrderToDb(order: Order): Promise<boolean> {
  try {
    const res = await fetch('/api/orders', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(order),
    });
    return res.ok;
  } catch (err) {
    console.error('Failed to save order to file database', err);
    return false;
  }
}

export async function updateOrderInDb(id: string, updates: Partial<Order>): Promise<boolean> {
  const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    method: 'PUT',
    headers: getAuthHeaders(true),
    body: JSON.stringify(updates),
  });
  handleUnauthorized(res);
  return res.ok;
}

export async function deleteOrderFromDb(id: string): Promise<boolean> {
  const res = await fetch(`/api/orders/${encodeURIComponent(id)}`, {
    method: 'DELETE',
    headers: getAuthHeaders(false),
  });
  handleUnauthorized(res);
  return res.ok;
}
