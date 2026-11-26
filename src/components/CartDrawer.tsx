import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AnimatePresence, motion } from 'framer-motion';
import {
  CheckCircle2,
  CreditCard,
  Lock,
  Minus,
  Plus,
  ShoppingBag,
  Trash2,
  Truck,
  X,
} from 'lucide-react';
import { useCart } from '../context/CartContext';
import { buildWhatsAppUrl, formatINR } from '../data/products';
import { Order, recordLocalOrder } from '../data/orders';
import {
  createRazorpayOrder,
  loadRazorpayCheckout,
  verifyRazorpayPayment,
} from '../data/razorpay';
import { EDITORIAL_EASE, useReducedMotionConfig } from '../hooks/useReducedMotionConfig';
import { Button } from './Button';

type CheckoutMode = 'razorpay' | 'cod';

export function CartDrawer() {
  const {
    items,
    totalItems,
    subtotal,
    isCartOpen,
    closeCart,
    updateQuantity,
    removeItem,
    clearCart,
  } = useCart();
  const prefersReduced = useReducedMotionConfig();

  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState('');
  const [customerPhone, setCustomerPhone] = useState('');
  const [customerEmail, setCustomerEmail] = useState('');
  const [customerAddress, setCustomerAddress] = useState('');
  const [customerCity, setCustomerCity] = useState('');
  const [customerState, setCustomerState] = useState('');
  const [customerPincode, setCustomerPincode] = useState('');
  const [paymentMode, setPaymentMode] = useState<CheckoutMode>('razorpay');
  const [isProcessing, setIsProcessing] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [lastConfirmedOrder, setLastConfirmedOrder] = useState<{
    order: Order;
    whatsappMessage: string;
  } | null>(null);

  useEffect(() => {
    if (!isCartOpen) {
      if (step === 'confirmed') {
        setStep('bag');
        setLastConfirmedOrder(null);
      }
      setFormError(null);
      setIsProcessing(false);
      return;
    }
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && !isProcessing) closeCart();
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isCartOpen, closeCart, step, isProcessing]);

  const buildOrderMessage = (order: Order) => {
    const lines = order.items.map(
      (item, idx) =>
        `${idx + 1}. ${item.name} (${item.size}) x ${item.quantity} — ${formatINR(
          item.totalPrice
        )}`
    );
    const paymentLine = order.razorpayPaymentId
      ? `Payment: Paid via Razorpay (${order.razorpayPaymentId})`
      : `Payment: ${order.paymentMethod} (${order.paymentStatus})`;

    return `Hello AARAM, order ${order.id} confirmed:\n\n${lines.join(
      '\n'
    )}\n\nTotal: ${formatINR(order.totalAmount)}\n${paymentLine}\n\nCustomer: ${
      order.customer.name
    }\nPhone: ${order.customer.phone}\nAddress: ${order.customer.address}, ${
      order.customer.city
    }, ${order.customer.state} - ${order.customer.pincode}`;
  };

  const handleConfirmOrder = async (e: React.FormEvent) => {
    e.preventDefault();
    if (items.length === 0 || isProcessing) return;

    if (customerName.trim().length < 2) {
      setFormError('Please enter your full name.');
      return;
    }
    if (customerPhone.trim().length < 8) {
      setFormError('Please enter a valid phone / WhatsApp number.');
      return;
    }
    if (customerAddress.trim().length < 5 || !customerCity.trim() || !customerPincode.trim()) {
      setFormError('Please enter your delivery address, city, and pincode.');
      return;
    }

    const customerPayload = {
      name: customerName.trim(),
      email: customerEmail.trim() || 'not-provided@aaram.in',
      phone: customerPhone.trim(),
      address: customerAddress.trim(),
      city: customerCity.trim(),
      state: customerState.trim() || 'India',
      pincode: customerPincode.trim(),
    };

    const itemPayload = items.map((item) => ({
      productId: item.productId,
      size: item.size,
      quantity: item.quantity,
    }));

    setFormError(null);
    setIsProcessing(true);

    try {
      if (paymentMode === 'cod') {
        const res = await fetch('/api/orders', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customer: customerPayload,
            items: itemPayload,
          }),
        });
        const data = await res.json().catch(() => ({}));
        if (!res.ok || !data?.order) {
          throw new Error(data?.error || 'Could not place Cash on Delivery order.');
        }

        const confirmed = data.order as Order;
        recordLocalOrder(confirmed);
        setLastConfirmedOrder({
          order: confirmed,
          whatsappMessage: buildOrderMessage(confirmed),
        });
        clearCart();
        setStep('confirmed');
        setIsProcessing(false);
        return;
      }

      // 1. Load Razorpay Checkout script + create authoritative server order
      const [, created] = await Promise.all([
        loadRazorpayCheckout(),
        createRazorpayOrder({
          items: itemPayload,
          customer: customerPayload,
        }),
      ]);

      if (!window.Razorpay) {
        throw new Error('Razorpay Checkout failed to initialize.');
      }

      const rzp = new window.Razorpay({
        key: created.keyId,
        amount: created.amountPaise,
        currency: created.currency,
        name: 'AARAM',
        description: `Order ${created.orderId}`,
        image: '/favicon.png',
        order_id: created.razorpayOrderId,
        prefill: {
          name: customerPayload.name,
          email: customerEmail.trim() || undefined,
          contact: customerPayload.phone,
        },
        notes: {
          orderId: created.orderId,
        },
        theme: {
          color: '#B84C2E',
        },
        modal: {
          ondismiss: () => {
            setIsProcessing(false);
          },
        },
        handler: async (response) => {
          try {
            const verifiedOrder = await verifyRazorpayPayment({
              orderId: created.orderId,
              razorpay_order_id: response.razorpay_order_id,
              razorpay_payment_id: response.razorpay_payment_id,
              razorpay_signature: response.razorpay_signature,
            });
            recordLocalOrder(verifiedOrder);
            setLastConfirmedOrder({
              order: verifiedOrder,
              whatsappMessage: buildOrderMessage(verifiedOrder),
            });
            clearCart();
            setStep('confirmed');
          } catch (err: any) {
            setFormError(
              err?.message ||
                'Payment received, but verification failed. Please contact support with your payment ID.'
            );
          } finally {
            setIsProcessing(false);
          }
        },
      });

      rzp.on('payment.failed', (resp: any) => {
        setFormError(
          resp?.error?.description || 'Payment failed or was declined. Please try again.'
        );
        setIsProcessing(false);
      });

      rzp.open();
    } catch (err: any) {
      setFormError(err?.message || 'Checkout failed. Please try again.');
      setIsProcessing(false);
    }
  };

  return (
    <AnimatePresence>
      {isCartOpen ? (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Shopping bag"
        >
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.25 }}
            onClick={() => {
              if (!isProcessing) closeCart();
            }}
            className="fixed inset-0 bg-brown-900/50 backdrop-blur-[2px]"
          />

          <motion.aside
            initial={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            animate={prefersReduced ? { opacity: 1 } : { x: 0 }}
            exit={prefersReduced ? { opacity: 0 } : { x: '100%' }}
            transition={{ duration: prefersReduced ? 0.15 : 0.4, ease: EDITORIAL_EASE }}
            className="relative z-10 flex h-full w-full max-w-[420px] flex-col border-l border-sand-300 bg-cream-white text-brown-900"
          >
            {/* Header */}
            <div className="flex h-20 items-center justify-between border-b border-sand-300 bg-sand-50 px-6">
              <div className="flex items-center gap-2.5">
                <span className="inline-flex h-9 w-9 items-center justify-center rounded-[10px] bg-teal-600 text-cream-white">
                  <ShoppingBag className="h-4 w-4" strokeWidth={1.75} aria-hidden="true" />
                </span>
                <h2 className="font-display text-base font-bold uppercase tracking-tight">
                  {step === 'checkout'
                    ? 'Checkout & Payment'
                    : step === 'confirmed'
                    ? 'Order Confirmed'
                    : `Your Bag (${totalItems})`}
                </h2>
              </div>
              <button
                type="button"
                onClick={() => {
                  if (!isProcessing) closeCart();
                }}
                aria-label="Close shopping bag"
                className="inline-flex h-11 w-11 items-center justify-center rounded-[10px] border border-sand-300 bg-cream-white text-brown-900 transition-colors hover:border-terracotta-500 hover:bg-terracotta-500 hover:text-cream-white"
              >
                <X className="h-5 w-5" strokeWidth={1.5} aria-hidden="true" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto px-6 py-6">
              {step === 'confirmed' && lastConfirmedOrder ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <span className="inline-flex h-14 w-14 items-center justify-center rounded-full bg-olive-600/15 text-olive-600">
                    <CheckCircle2 className="h-8 w-8" />
                  </span>
                  <p className="mt-4 font-display text-xl font-bold text-brown-900">
                    Order Confirmed ({lastConfirmedOrder.order.id})
                  </p>
                  <p className="mt-2 max-w-[290px] text-sm text-brown-700">
                    {lastConfirmedOrder.order.paymentStatus === 'Paid'
                      ? 'Your Razorpay payment has been verified and your order is now queued for dispatch.'
                      : 'Your Cash on Delivery order has been logged with our studio desk.'}
                  </p>
                  {lastConfirmedOrder.order.razorpayPaymentId && (
                    <div className="mt-3 rounded-lg border border-sand-300 bg-sand-50 px-3 py-1.5 text-xs text-brown-700">
                      Payment ID:{' '}
                      <span className="font-mono font-semibold text-brown-900">
                        {lastConfirmedOrder.order.razorpayPaymentId}
                      </span>
                    </div>
                  )}
                  <div className="mt-6 flex w-full flex-col gap-2.5">
                    <Button
                      href={buildWhatsAppUrl(lastConfirmedOrder.whatsappMessage)}
                      target="_blank"
                      variant="terracotta"
                      fullWidth
                    >
                      Share Order on WhatsApp
                    </Button>
                    <Button
                      variant="light"
                      size="compact"
                      fullWidth
                      onClick={() => {
                        setStep('bag');
                        closeCart();
                      }}
                      className="border border-sand-300"
                    >
                      Continue Shopping
                    </Button>
                  </div>
                </div>
              ) : items.length === 0 ? (
                <div className="flex h-full flex-col items-center justify-center text-center">
                  <p className="font-display text-xl font-semibold text-brown-900">
                    Your bag is empty.
                  </p>
                  <p className="mt-2 max-w-[260px] text-sm text-brown-700">
                    Explore everyday T-shirts and caps crafted for comfort.
                  </p>
                  <div className="mt-6">
                    <Button to="/shop" variant="terracotta" size="compact" onClick={closeCart}>
                      Shop Collection
                    </Button>
                  </div>
                </div>
              ) : step === 'checkout' ? (
                <form
                  id="aaram-cart-checkout-form"
                  onSubmit={handleConfirmOrder}
                  className="space-y-3.5 text-sm"
                >
                  {formError && (
                    <div className="rounded-xl border border-terracotta-500/40 bg-terracotta-100 p-3 text-xs text-terracotta-600">
                      {formError}
                    </div>
                  )}
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brown-700">
                      Full Name *
                    </label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your name"
                      className="w-full rounded-[8px] border border-sand-300 bg-sand-50 px-3 py-2 text-sm text-brown-900 focus:border-terracotta-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-2 gap-2.5">
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brown-700">
                        Phone / WhatsApp *
                      </label>
                      <input
                        type="tel"
                        required
                        value={customerPhone}
                        onChange={(e) => setCustomerPhone(e.target.value)}
                        placeholder="+91 98..."
                        className="w-full rounded-[8px] border border-sand-300 bg-sand-50 px-3 py-2 text-sm text-brown-900 focus:border-terracotta-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brown-700">
                        Email
                      </label>
                      <input
                        type="email"
                        value={customerEmail}
                        onChange={(e) => setCustomerEmail(e.target.value)}
                        placeholder="Optional"
                        className="w-full rounded-[8px] border border-sand-300 bg-sand-50 px-3 py-2 text-sm text-brown-900 focus:border-terracotta-500 focus:outline-none"
                      />
                    </div>
                  </div>
                  <div>
                    <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brown-700">
                      Delivery Address *
                    </label>
                    <textarea
                      rows={2}
                      required
                      value={customerAddress}
                      onChange={(e) => setCustomerAddress(e.target.value)}
                      placeholder="House / Street / Landmark"
                      className="w-full rounded-[8px] border border-sand-300 bg-sand-50 px-3 py-2 text-sm text-brown-900 focus:border-terracotta-500 focus:outline-none"
                    />
                  </div>
                  <div className="grid grid-cols-3 gap-2">
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brown-700">
                        City *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerCity}
                        onChange={(e) => setCustomerCity(e.target.value)}
                        placeholder="City"
                        className="w-full rounded-[8px] border border-sand-300 bg-sand-50 px-3 py-2 text-sm text-brown-900 focus:border-terracotta-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brown-700">
                        State
                      </label>
                      <input
                        type="text"
                        value={customerState}
                        onChange={(e) => setCustomerState(e.target.value)}
                        placeholder="State"
                        className="w-full rounded-[8px] border border-sand-300 bg-sand-50 px-3 py-2 text-sm text-brown-900 focus:border-terracotta-500 focus:outline-none"
                      />
                    </div>
                    <div>
                      <label className="mb-1 block text-xs font-semibold uppercase tracking-wider text-brown-700">
                        Pincode *
                      </label>
                      <input
                        type="text"
                        required
                        value={customerPincode}
                        onChange={(e) => setCustomerPincode(e.target.value)}
                        placeholder="560001"
                        className="w-full rounded-[8px] border border-sand-300 bg-sand-50 px-3 py-2 text-sm text-brown-900 focus:border-terracotta-500 focus:outline-none"
                      />
                    </div>
                  </div>

                  {/* Payment Method Selection */}
                  <div className="pt-1">
                    <span className="mb-2 block text-xs font-semibold uppercase tracking-wider text-brown-700">
                      Payment Method
                    </span>
                    <div className="space-y-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMode('razorpay')}
                        className={`flex w-full items-center justify-between rounded-[10px] border px-3.5 py-2.5 text-left transition-colors ${
                          paymentMode === 'razorpay'
                            ? 'border-terracotta-500 bg-terracotta-100/60 text-brown-900'
                            : 'border-sand-300 bg-sand-50 text-brown-700 hover:border-camel-500'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <CreditCard className="h-4 w-4 text-terracotta-500 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-brown-900">
                              Pay Online via Razorpay
                            </div>
                            <div className="text-[11px] text-brown-700">
                              UPI, Debit/Credit Cards, NetBanking &amp; Wallets
                            </div>
                          </div>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            paymentMode === 'razorpay'
                              ? 'border-terracotta-500 bg-terracotta-500'
                              : 'border-sand-300'
                          }`}
                        />
                      </button>

                      <button
                        type="button"
                        onClick={() => setPaymentMode('cod')}
                        className={`flex w-full items-center justify-between rounded-[10px] border px-3.5 py-2.5 text-left transition-colors ${
                          paymentMode === 'cod'
                            ? 'border-terracotta-500 bg-terracotta-100/60 text-brown-900'
                            : 'border-sand-300 bg-sand-50 text-brown-700 hover:border-camel-500'
                        }`}
                      >
                        <div className="flex items-center gap-2.5">
                          <Truck className="h-4 w-4 text-teal-600 shrink-0" />
                          <div>
                            <div className="text-xs font-bold text-brown-900">
                              Cash on Delivery (COD)
                            </div>
                            <div className="text-[11px] text-brown-700">
                              Pay when your order arrives
                            </div>
                          </div>
                        </div>
                        <span
                          className={`h-4 w-4 rounded-full border-2 ${
                            paymentMode === 'cod'
                              ? 'border-terracotta-500 bg-terracotta-500'
                              : 'border-sand-300'
                          }`}
                        />
                      </button>
                    </div>
                  </div>
                </form>
              ) : (
                <ul className="divide-y divide-sand-300">
                  {items.map((item) => (
                    <li key={item.key} className="flex gap-4 py-4 first:pt-0">
                      <Link
                        to={`/product/${item.slug}`}
                        onClick={closeCart}
                        className="h-24 w-20 shrink-0 overflow-hidden rounded-xl border border-sand-300/70 bg-sand-100 p-2"
                      >
                        <img
                          src={item.image}
                          alt={item.name}
                          width={80}
                          height={96}
                          className="h-full w-full object-contain"
                        />
                      </Link>

                      <div className="flex flex-1 flex-col justify-between">
                        <div className="flex items-start justify-between gap-2">
                          <div>
                            <Link
                              to={`/product/${item.slug}`}
                              onClick={closeCart}
                              className="font-display text-sm font-semibold text-brown-900 hover:text-terracotta-500"
                            >
                              {item.name}
                            </Link>
                            <p className="mt-1 text-xs text-brown-700">
                              Size: <span className="font-semibold text-brown-900">{item.size}</span>
                            </p>
                          </div>
                          <span className="text-sm font-semibold tabular-nums text-brown-900">
                            {formatINR(item.price * item.quantity)}
                          </span>
                        </div>

                        <div className="mt-3 flex items-center justify-between">
                          <div className="inline-flex h-9 items-center rounded-[8px] border border-sand-300 bg-sand-50">
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity - 1)}
                              aria-label={`Decrease quantity of ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-l-[8px] text-brown-900 hover:bg-sand-100"
                            >
                              <Minus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                            <span className="min-w-[26px] text-center text-xs font-semibold tabular-nums">
                              {item.quantity}
                            </span>
                            <button
                              type="button"
                              onClick={() => updateQuantity(item.key, item.quantity + 1)}
                              aria-label={`Increase quantity of ${item.name}`}
                              className="inline-flex h-9 w-9 items-center justify-center rounded-r-[8px] text-brown-900 hover:bg-sand-100"
                            >
                              <Plus className="h-3.5 w-3.5" strokeWidth={1.75} aria-hidden="true" />
                            </button>
                          </div>

                          <button
                            type="button"
                            onClick={() => removeItem(item.key)}
                            aria-label={`Remove ${item.name}`}
                            className="inline-flex h-9 w-9 items-center justify-center rounded-[8px] text-brown-700 transition-colors hover:bg-terracotta-100 hover:text-terracotta-600"
                          >
                            <Trash2 className="h-4 w-4" strokeWidth={1.5} aria-hidden="true" />
                          </button>
                        </div>
                      </div>
                    </li>
                  ))}
                </ul>
              )}
            </div>

            {/* Footer */}
            {items.length > 0 && step !== 'confirmed' ? (
              <div className="border-t border-sand-300 bg-sand-50 p-6">
                <div className="mb-1 flex items-center justify-between text-base font-bold text-brown-900">
                  <span>Subtotal</span>
                  <span className="tabular-nums">{formatINR(subtotal)}</span>
                </div>
                <p className="mb-4 flex items-center gap-1.5 text-xs text-brown-700">
                  <Lock className="h-3 w-3 text-teal-600 shrink-0" />
                  Inclusive of all taxes. Free shipping across India.
                </p>

                {step === 'bag' ? (
                  <Button
                    type="button"
                    onClick={() => setStep('checkout')}
                    variant="terracotta"
                    fullWidth
                  >
                    Proceed to Checkout
                  </Button>
                ) : (
                  <div className="flex gap-2.5">
                    <Button
                      type="button"
                      variant="light"
                      disabled={isProcessing}
                      onClick={() => setStep('bag')}
                      className="border border-sand-300"
                    >
                      Back
                    </Button>
                    <button
                      type="submit"
                      form="aaram-cart-checkout-form"
                      disabled={isProcessing}
                      className="flex-1 inline-flex h-14 items-center justify-center rounded-[8px] bg-terracotta-500 px-5 text-sm font-semibold uppercase tracking-[0.1em] text-cream-white transition-colors hover:bg-terracotta-600 disabled:opacity-60"
                    >
                      {isProcessing
                        ? 'Processing...'
                        : paymentMode === 'razorpay'
                        ? `Pay ${formatINR(subtotal)}`
                        : 'Place COD Order'}
                    </button>
                  </div>
                )}
              </div>
            ) : null}
          </motion.aside>
        </div>
      ) : null}
    </AnimatePresence>
  );
}
