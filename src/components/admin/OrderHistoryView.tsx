import { useState, useEffect, useMemo } from 'react';
import {
  Package,
  Truck,
  CheckCircle,
  Clock,
  XCircle,
  Eye,
  Printer,
  X,
  Phone,
  Mail,
  Trash2,
  Search,
  Lock,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import {
  Order,
  OrderStatus,
  PaymentStatus,
  getStoredOrders,
  saveStoredOrders,
  removeOrder,
  fetchOrdersFromDb,
  updateOrderInDb,
} from '../../data/orders';
import { UnauthorizedAdminError } from '../../data/dbApi';
import { formatINR } from '../../data/products';

type StatusFilter = 'All' | OrderStatus;

export function OrderHistoryView() {
  const [orders, setOrders] = useState<Order[]>(() => getStoredOrders());
  const [statusFilter, setStatusFilter] = useState<StatusFilter>('All');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeOrderModal, setActiveOrderModal] = useState<Order | null>(null);
  const [editStatus, setEditStatus] = useState<OrderStatus>('Processing');
  const [editPaymentStatus, setEditPaymentStatus] = useState<PaymentStatus>('Pending');
  const [editNotes, setEditNotes] = useState('');
  const [isUpdating, setIsUpdating] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState<Order | null>(null);
  const [toast, setToast] = useState<{ type: 'success' | 'error'; message: string } | null>(null);

  const showToast = (message: string, type: 'success' | 'error' = 'success') => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 3500);
  };

  useEffect(() => {
    let isMounted = true;

    const syncOrders = async () => {
      try {
        const dbOrders = await fetchOrdersFromDb();
        if (isMounted && Array.isArray(dbOrders)) {
          setOrders(dbOrders);
          saveStoredOrders(dbOrders);
        }
      } catch (err) {
        if (err instanceof UnauthorizedAdminError) return;
        console.warn('Sync orders failed', err);
      }
    };

    syncOrders();
    const interval = setInterval(syncOrders, 4000);
    window.addEventListener('focus', syncOrders);

    const handleOrdersChanged = (e: Event) => {
      const custom = e as CustomEvent<Order[]>;
      if (custom.detail && Array.isArray(custom.detail)) {
        setOrders(custom.detail);
      } else {
        setOrders(getStoredOrders());
      }
    };
    window.addEventListener('aaram_orders_changed', handleOrdersChanged);

    return () => {
      isMounted = false;
      clearInterval(interval);
      window.removeEventListener('focus', syncOrders);
      window.removeEventListener('aaram_orders_changed', handleOrdersChanged);
    };
  }, []);

  const openOrderDetail = (order: Order) => {
    setActiveOrderModal(order);
    setEditStatus(order.status);
    setEditPaymentStatus(order.paymentStatus);
    setEditNotes(order.notes || '');
  };

  const handleSaveOrderUpdates = async () => {
    if (!activeOrderModal) return;
    setIsUpdating(true);
    const updates: Partial<Order> = {
      status: editStatus,
      paymentStatus: editPaymentStatus,
      notes: editNotes.trim(),
    };
    try {
      const ok = await updateOrderInDb(activeOrderModal.id, updates);
      if (!ok) throw new Error('Failed to update order.');
      const nextOrders = orders.map((o) =>
        o.id === activeOrderModal.id ? { ...o, ...updates } : o
      );
      setOrders(nextOrders);
      saveStoredOrders(nextOrders);
      setActiveOrderModal({ ...activeOrderModal, ...updates });
      showToast(`Order ${activeOrderModal.id} updated.`);
    } catch (err: any) {
      if (err instanceof UnauthorizedAdminError) return;
      showToast(err?.message || 'Could not update order.', 'error');
    } finally {
      setIsUpdating(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget) return;
    const target = deleteTarget;
    setDeleteTarget(null);
    try {
      await removeOrder(target.id);
      setOrders((prev) => prev.filter((o) => o.id !== target.id));
      if (activeOrderModal?.id === target.id) {
        setActiveOrderModal(null);
      }
      showToast(`Order ${target.id} removed.`);
    } catch (err: any) {
      if (err instanceof UnauthorizedAdminError) return;
      showToast(err?.message || 'Failed to delete order.', 'error');
    }
  };

  const filteredOrders = useMemo(() => {
    const q = searchQuery.toLowerCase().trim();
    return orders.filter((order) => {
      const matchStatus = statusFilter === 'All' || order.status === statusFilter;
      const matchQuery =
        !q ||
        order.id.toLowerCase().includes(q) ||
        order.customer.name.toLowerCase().includes(q) ||
        order.customer.phone.toLowerCase().includes(q) ||
        order.customer.city.toLowerCase().includes(q) ||
        order.items.some((i) => i.name.toLowerCase().includes(q));
      return matchStatus && matchQuery;
    });
  }, [orders, statusFilter, searchQuery]);

  const statusCounts = useMemo(() => {
    return {
      All: orders.length,
      Processing: orders.filter((o) => o.status === 'Processing').length,
      Dispatched: orders.filter((o) => o.status === 'Dispatched').length,
      Delivered: orders.filter((o) => o.status === 'Delivered').length,
      Cancelled: orders.filter((o) => o.status === 'Cancelled').length,
    };
  }, [orders]);

  const getStatusBadge = (status: OrderStatus) => {
    switch (status) {
      case 'Processing':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-amber-500/15 text-amber-400 border border-amber-500/30">
            <Clock className="h-3 w-3" />
            Processing
          </span>
        );
      case 'Dispatched':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-blue-500/15 text-blue-400 border border-blue-500/30">
            <Truck className="h-3 w-3" />
            Dispatched
          </span>
        );
      case 'Delivered':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-emerald-500/15 text-emerald-400 border border-emerald-500/30">
            <CheckCircle className="h-3 w-3" />
            Delivered
          </span>
        );
      case 'Cancelled':
        return (
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full text-xs font-medium bg-rose-500/15 text-rose-400 border border-rose-500/30">
            <XCircle className="h-3 w-3" />
            Cancelled
          </span>
        );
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

      {/* Top Banner */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 bg-[#1B1614] border border-[#342921] rounded-2xl p-5">
        <div className="flex items-center gap-2.5">
          <span className="flex h-2.5 w-2.5 rounded-full bg-emerald-500 animate-pulse" />
          <div>
            <h2 className="text-xl font-bold text-white tracking-tight">Customer Orders</h2>
            <p className="text-xs text-[#9E8E81]">
              View incoming storefront orders, inspect delivery details, and update fulfillment status.
            </p>
          </div>
        </div>
        <div className="flex items-center gap-2 text-xs font-mono">
          <span className="px-3 py-1.5 rounded-xl bg-[#120F0E] border border-[#2F241E] text-[#DCC9B0]">
            Total Orders: <strong className="text-white">{orders.length}</strong>
          </span>
        </div>
      </div>

      {/* Search & Status Filters */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3 bg-[#161210] border border-[#2F241E] rounded-xl p-3">
        <div className="relative flex-1 max-w-md">
          <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-[#8F7D70]" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by Order ID, customer name, phone, city..."
            className="w-full pl-9 pr-4 py-2 rounded-lg bg-[#0E0C0A] border border-[#322720] text-xs text-white placeholder-[#685A4F] focus:border-[#B84C2E] focus:outline-none"
          />
        </div>

        <div className="flex items-center gap-1 overflow-x-auto">
          {(['All', 'Processing', 'Dispatched', 'Delivered', 'Cancelled'] as StatusFilter[]).map(
            (st) => {
              const active = statusFilter === st;
              return (
                <button
                  key={st}
                  type="button"
                  onClick={() => setStatusFilter(st)}
                  className={`flex-shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-lg text-xs font-medium transition-all ${
                    active
                      ? 'bg-[#B84C2E] text-white'
                      : 'text-[#9E8E81] hover:bg-[#251D18] hover:text-[#FAF6F0]'
                  }`}
                >
                  <span>{st}</span>
                  <span
                    className={`text-[10px] font-mono px-1.5 rounded-full ${
                      active ? 'bg-black/30 text-white' : 'bg-[#2A211B] text-[#8F7D70]'
                    }`}
                  >
                    {statusCounts[st]}
                  </span>
                </button>
              );
            }
          )}
        </div>
      </div>

      {/* Orders Table */}
      <div className="rounded-2xl border border-[#342921] bg-[#171311] overflow-hidden shadow-xl">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="bg-[#211A17] border-b border-[#30251E] text-[#9E8E81] uppercase font-mono tracking-wider">
              <tr>
                <th className="py-3 px-4">Order ID & Date</th>
                <th className="py-3 px-4">Customer</th>
                <th className="py-3 px-4">Items Summary</th>
                <th className="py-3 px-4">Total & Payment</th>
                <th className="py-3 px-4">Status</th>
                <th className="py-3 px-4 text-right">Actions</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#261E19]">
              {filteredOrders.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-20 text-center">
                    <div className="flex flex-col items-center justify-center gap-3">
                      <div className="flex h-12 w-12 items-center justify-center rounded-2xl bg-[#201915] text-[#8F7D70] border border-[#2D231C]">
                        <Package className="h-6 w-6 text-[#A8988B]" />
                      </div>
                      <div className="text-sm font-semibold text-white">
                        {orders.length === 0 ? 'No Orders Placed Yet' : 'No Matching Orders'}
                      </div>
                      <p className="text-xs text-[#7A6B5F] max-w-sm">
                        {orders.length === 0
                          ? 'Customer orders placed through the storefront bag will appear here automatically.'
                          : 'Try clearing your search or selecting a different order status filter.'}
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                filteredOrders.map((order) => (
                  <tr
                    key={order.id}
                    className="hover:bg-[#221B17] transition-colors group cursor-pointer"
                    onClick={() => openOrderDetail(order)}
                  >
                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-white text-sm">{order.id}</div>
                      <div className="text-[11px] text-[#8F7D70] mt-0.5">
                        {new Date(order.createdAt).toLocaleDateString('en-IN', {
                          day: '2-digit',
                          month: 'short',
                          year: 'numeric',
                        })}{' '}
                        •{' '}
                        {new Date(order.createdAt).toLocaleTimeString('en-IN', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-medium text-white">{order.customer.name}</div>
                      <div className="text-[11px] text-[#8F7D70]">
                        {order.customer.phone} • {order.customer.city}
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="flex items-center gap-2">
                        <div className="flex -space-x-2">
                          {order.items.slice(0, 3).map((item, idx) => (
                            <img
                              key={idx}
                              src={item.image}
                              alt={item.name}
                              className="h-8 w-8 rounded-lg object-cover border-2 border-[#171311]"
                            />
                          ))}
                        </div>
                        <div className="text-xs text-[#C9B9AA]">
                          <span className="font-medium">
                            {order.items[0]?.name} ({order.items[0]?.size}) × {order.items[0]?.quantity}
                          </span>
                          {order.items.length > 1 && (
                            <span className="text-[11px] text-[#8F7D70] block">
                              +{order.items.length - 1} additional item(s)
                            </span>
                          )}
                        </div>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">
                      <div className="font-mono font-bold text-white">
                        {formatINR(order.totalAmount)}
                      </div>
                      <div className="text-[10px] text-[#9E8E81] flex items-center gap-1.5 mt-0.5">
                        <span>{order.paymentMethod.split(' ')[0]}</span>
                        <span>•</span>
                        <span
                          className={
                            order.paymentStatus === 'Paid'
                              ? 'text-emerald-400'
                              : order.paymentStatus === 'Refunded'
                              ? 'text-rose-400'
                              : 'text-amber-400'
                          }
                        >
                          {order.paymentStatus}
                        </span>
                      </div>
                    </td>

                    <td className="py-3.5 px-4">{getStatusBadge(order.status)}</td>

                    <td className="py-3.5 px-4 text-right" onClick={(e) => e.stopPropagation()}>
                      <div className="flex items-center justify-end gap-2">
                        <button
                          type="button"
                          onClick={() => openOrderDetail(order)}
                          className="p-1.5 rounded-lg bg-[#271F1A] hover:bg-[#342922] text-[#C9B9AA] hover:text-white transition-colors"
                          title="View Order Details"
                        >
                          <Eye className="h-4 w-4" />
                        </button>
                        <button
                          type="button"
                          onClick={() => setDeleteTarget(order)}
                          className="p-1.5 rounded-lg bg-[#271F1A] hover:bg-rose-950/40 text-[#8F7D70] hover:text-rose-400 transition-colors"
                          title="Delete Order"
                        >
                          <Trash2 className="h-4 w-4" />
                        </button>
                      </div>
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Order Detail Modal */}
      {activeOrderModal && (
        <div
          className="fixed inset-0 z-[110] flex items-center justify-center bg-black/80 backdrop-blur-sm p-2 sm:p-4 overflow-hidden"
          data-lenis-prevent
        >
          <div className="relative w-full max-w-2xl rounded-2xl bg-[#1A1614] border border-[#3E3027] text-[#FAF6F0] shadow-2xl overflow-hidden max-h-[92dvh] flex flex-col">
            <div className="shrink-0 flex items-center justify-between border-b border-[#2C241F] px-6 py-4 bg-[#221B17]">
              <div>
                <div className="flex items-center gap-2">
                  <h3 className="text-lg font-bold text-white font-mono">
                    {activeOrderModal.id}
                  </h3>
                  {getStatusBadge(activeOrderModal.status)}
                </div>
                <p className="text-xs text-[#8F7D70] mt-0.5">
                  Placed on {new Date(activeOrderModal.createdAt).toLocaleString('en-IN')}
                </p>
              </div>
              <button
                type="button"
                onClick={() => setActiveOrderModal(null)}
                aria-label="Close order details"
                className="rounded-lg p-2 text-[#9E8E81] hover:bg-[#2C241F] hover:text-white transition-colors"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <div
              data-lenis-prevent
              className="admin-modal-scroll min-h-0 p-6 overflow-y-auto overscroll-contain flex-1 space-y-5 text-xs"
            >
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4 rounded-xl bg-[#13100E] border border-[#2D231C] p-4">
                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8F7D70] block mb-1">
                    Customer Information
                  </span>
                  <div className="font-semibold text-white text-sm">
                    {activeOrderModal.customer.name}
                  </div>
                  <div className="text-[#A8988B] mt-1 flex items-center gap-1.5">
                    <Mail className="h-3 w-3 text-[#B08968]" />
                    {activeOrderModal.customer.email}
                  </div>
                  <div className="text-[#A8988B] mt-0.5 flex items-center gap-1.5">
                    <Phone className="h-3 w-3 text-[#B08968]" />
                    {activeOrderModal.customer.phone}
                  </div>
                </div>

                <div>
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#8F7D70] block mb-1">
                    Shipping Address
                  </span>
                  <div className="text-[#DCC9B0] leading-relaxed">
                    {activeOrderModal.customer.address}
                    <br />
                    {activeOrderModal.customer.city}, {activeOrderModal.customer.state} -{' '}
                    <span className="font-mono">{activeOrderModal.customer.pincode}</span>
                  </div>
                </div>
              </div>

              <div>
                <span className="text-[10px] font-mono uppercase tracking-wider text-[#8F7D70] block mb-2">
                  Ordered Items
                </span>
                <div className="rounded-xl border border-[#2D231C] bg-[#14100E] divide-y divide-[#241C17] overflow-hidden">
                  {activeOrderModal.items.map((item, idx) => (
                    <div key={idx} className="flex items-center justify-between p-3">
                      <div className="flex items-center gap-3">
                        <img
                          src={item.image}
                          alt={item.name}
                          className="h-12 w-12 rounded-lg object-cover border border-[#30251E]"
                        />
                        <div>
                          <div className="font-semibold text-white text-sm">{item.name}</div>
                          <div className="text-[#8F7D70] text-[11px] mt-0.5">
                            Size: <span className="font-mono text-[#DCC9B0]">{item.size}</span> • Qty:{' '}
                            <span className="font-mono text-[#DCC9B0]">{item.quantity}</span>
                          </div>
                        </div>
                      </div>
                      <div className="text-right">
                        <div className="font-mono font-bold text-white">
                          {formatINR(item.totalPrice)}
                        </div>
                        <div className="text-[10px] text-[#8F7D70]">
                          {formatINR(item.unitPrice)} each
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div className="rounded-xl bg-[#14100E] border border-[#2D231C] p-4 space-y-2">
                <div className="flex justify-between text-[#A8988B]">
                  <span>Subtotal:</span>
                  <span className="font-mono text-white">
                    {formatINR(activeOrderModal.subtotal)}
                  </span>
                </div>
                <div className="flex justify-between text-[#A8988B]">
                  <span>Shipping:</span>
                  <span className="font-mono text-emerald-400">FREE</span>
                </div>
                <div className="flex justify-between text-[#A8988B]">
                  <span>Payment Method:</span>
                  <span className="font-mono text-white">
                    {activeOrderModal.paymentMethod} ({activeOrderModal.paymentStatus})
                  </span>
                </div>
                {activeOrderModal.razorpayPaymentId && (
                  <div className="flex justify-between text-[#A8988B]">
                    <span>Razorpay Payment ID:</span>
                    <span className="font-mono text-emerald-400">
                      {activeOrderModal.razorpayPaymentId}
                    </span>
                  </div>
                )}
                {activeOrderModal.razorpayOrderId && (
                  <div className="flex justify-between text-[#A8988B]">
                    <span>Razorpay Order ID:</span>
                    <span className="font-mono text-[#DCC9B0]">
                      {activeOrderModal.razorpayOrderId}
                    </span>
                  </div>
                )}
                <div className="border-t border-[#29201A] pt-2 flex justify-between text-sm font-bold text-white">
                  <span>Grand Total:</span>
                  <span className="font-mono text-[#D96E4E]">
                    {formatINR(activeOrderModal.totalAmount)}
                  </span>
                </div>
              </div>

              {/* Order Status & Notes Update Controls */}
              <div className="rounded-xl bg-[#13100E] border border-[#2D231C] p-4 space-y-3">
                <div className="flex items-center justify-between">
                  <span className="text-[10px] font-mono uppercase tracking-wider text-[#B08968]">
                    Update Order Record
                  </span>
                  <span className="inline-flex items-center gap-1 text-[10px] font-mono text-amber-400/90">
                    <Lock className="h-3 w-3" /> Courier API Locked (Delivery integration)
                  </span>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div>
                    <label className="block text-[11px] text-[#8F7D70] mb-1">
                      Fulfillment Status
                    </label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value as OrderStatus)}
                      className="w-full rounded-lg bg-[#0E0C0A] border border-[#322720] px-3 py-2 text-xs text-white focus:border-[#B84C2E] focus:outline-none"
                    >
                      <option value="Processing">Processing</option>
                      <option value="Dispatched">Dispatched</option>
                      <option value="Delivered">Delivered</option>
                      <option value="Cancelled">Cancelled</option>
                    </select>
                  </div>

                  <div>
                    <label className="block text-[11px] text-[#8F7D70] mb-1">
                      Payment Status
                    </label>
                    <select
                      value={editPaymentStatus}
                      onChange={(e) => setEditPaymentStatus(e.target.value as PaymentStatus)}
                      className="w-full rounded-lg bg-[#0E0C0A] border border-[#322720] px-3 py-2 text-xs text-white focus:border-[#B84C2E] focus:outline-none"
                    >
                      <option value="Pending">Pending</option>
                      <option value="Paid">Paid</option>
                      <option value="Refunded">Refunded</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label className="block text-[11px] text-[#8F7D70] mb-1">Order Notes</label>
                  <input
                    type="text"
                    value={editNotes}
                    onChange={(e) => setEditNotes(e.target.value)}
                    placeholder="Internal dispatch note or customer request..."
                    className="w-full rounded-lg bg-[#0E0C0A] border border-[#322720] px-3 py-2 text-xs text-white placeholder-[#5C4F44] focus:border-[#B84C2E] focus:outline-none"
                  />
                </div>
              </div>
            </div>

            <div className="flex items-center justify-between border-t border-[#2C241F] px-6 py-4 bg-[#211B17]">
              <button
                type="button"
                onClick={() => window.print()}
                className="flex items-center gap-1.5 text-xs text-[#A8988B] hover:text-white transition-colors"
              >
                <Printer className="h-3.5 w-3.5" />
                Print Slip
              </button>
              <div className="flex items-center gap-2.5">
                <button
                  type="button"
                  onClick={() => setActiveOrderModal(null)}
                  className="px-4 py-2 rounded-xl border border-[#3A2E25] bg-[#161210] text-xs font-medium text-[#C9B9AA] hover:bg-[#251D18]"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={handleSaveOrderUpdates}
                  disabled={isUpdating}
                  className="px-5 py-2 rounded-xl bg-[#B84C2E] hover:bg-[#9A3B21] disabled:opacity-60 text-xs font-semibold text-white transition-colors"
                >
                  {isUpdating ? 'Saving...' : 'Save Status'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Delete Order Confirmation Modal */}
      {deleteTarget && (
        <div className="fixed inset-0 z-[130] flex items-center justify-center bg-black/80 backdrop-blur-sm p-4">
          <div className="w-full max-w-md rounded-2xl bg-[#1A1614] border border-[#3E3027] p-6 text-[#FAF6F0] shadow-2xl">
            <h3 className="text-lg font-bold text-white">Delete Order?</h3>
            <p className="mt-2 text-xs text-[#A8988B] leading-relaxed">
              Are you sure you want to permanently remove order{' '}
              <span className="font-mono font-semibold text-white">{deleteTarget.id}</span>?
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
                Delete Order
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
