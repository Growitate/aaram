export type OrderStatus = 'Processing' | 'Dispatched' | 'Delivered' | 'Cancelled';
export type PaymentStatus = 'Paid' | 'Pending' | 'Refunded';
export type PaymentMethod =
  | 'Razorpay (UPI/Card/NetBanking)'
  | 'Cash on Delivery'
  | 'UPI'
  | 'Razorpay (Card/NetBanking)';

export interface OrderItem {
  id: string;
  name: string;
  image: string;
  size: string;
  quantity: number;
  unitPrice: number;
  totalPrice: number;
}

export interface CustomerDetails {
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  state: string;
  pincode: string;
}

export interface Order {
  id: string;
  createdAt: string;
  customer: CustomerDetails;
  items: OrderItem[];
  subtotal: number;
  shipping: number;
  totalAmount: number;
  paymentMethod: PaymentMethod;
  paymentStatus: PaymentStatus;
  status: OrderStatus;
  razorpayOrderId?: string;
  razorpayPaymentId?: string;
  trackingNumber?: string;
  courier?: string;
  notes?: string;
}

import { fetchOrdersFromDb, saveOrderToDb, updateOrderInDb, deleteOrderFromDb } from './dbApi';

const ORDERS_STORAGE_KEY = 'aaram_admin_orders_v2';

export const INITIAL_ORDERS: Order[] = [];

export function getStoredOrders(): Order[] {
  if (typeof window === 'undefined') return [];
  try {
    localStorage.removeItem('aaram_admin_orders_v1');
    const raw = localStorage.getItem(ORDERS_STORAGE_KEY);
    if (!raw) {
      localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([]));
      return [];
    }
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as Order[]) : [];
  } catch (e) {
    console.error('Failed to parse stored orders', e);
    return [];
  }
}

let ordersChannel: BroadcastChannel | null = null;
try {
  if (typeof window !== 'undefined' && 'BroadcastChannel' in window) {
    ordersChannel = new BroadcastChannel('aaram_orders_sync_v1');
  }
} catch {
  // Ignore
}

export function saveStoredOrders(orders: Order[]): void {
  if (typeof window === 'undefined') return;
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
  window.dispatchEvent(new CustomEvent('aaram_orders_changed', { detail: orders }));
  try {
    ordersChannel?.postMessage({ type: 'ORDERS_SYNC', orders });
  } catch {
    // Ignore
  }
}

export function recordLocalOrder(order: Order): void {
  const current = getStoredOrders();
  const exists = current.some((o) => o.id === order.id);
  const updated = exists
    ? current.map((o) => (o.id === order.id ? order : o))
    : [order, ...current];
  saveStoredOrders(updated);
}

export function updateOrderStatus(
  orderId: string,
  status: OrderStatus,
  trackingNumber?: string,
  notes?: string
): Order[] {
  const current = getStoredOrders();
  const updated = current.map((order) => {
    if (order.id === orderId) {
      return {
        ...order,
        status,
        ...(trackingNumber !== undefined ? { trackingNumber } : {}),
        ...(notes !== undefined ? { notes } : {}),
      };
    }
    return order;
  });
  saveStoredOrders(updated);
  return updated;
}

export async function createNewOrder(order: Order): Promise<boolean> {
  recordLocalOrder(order);
  return await saveOrderToDb(order);
}

export async function removeOrder(orderId: string): Promise<boolean> {
  const current = getStoredOrders();
  const updated = current.filter((o) => o.id !== orderId);
  saveStoredOrders(updated);
  return await deleteOrderFromDb(orderId);
}

export function resetStoredOrders(): void {
  localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify([]));
  window.dispatchEvent(new CustomEvent('aaram_orders_changed', { detail: [] }));
}

export { fetchOrdersFromDb, updateOrderInDb };
