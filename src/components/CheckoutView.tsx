import { CheckCircle2, CreditCard, Lock, ShieldCheck, Tag, Truck } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { formatINR } from '../data/catalog.ts';
import type { CartItem, Coupon, Order, Product, UserProfile } from '../types.ts';
import type { AppView } from './Header.tsx';
import { ProductVisual } from './ProductVisual.tsx';

interface CheckoutViewProps {
  products: Product[];
  cart: CartItem[];
  user: UserProfile | null;
  authToken: string | null;
  availableCoupons: Coupon[];
  onOrderCompleted: (order: Order) => void;
  onNavigate: (view: AppView) => void;
}

export function CheckoutView({
  products,
  cart,
  user,
  authToken,
  availableCoupons,
  onOrderCompleted,
  onNavigate,
}: CheckoutViewProps) {
  const [fullName, setFullName] = useState(user?.name || '');
  const [phone, setPhone] = useState(user?.phone || '');
  const [street, setStreet] = useState('');
  const [city, setCity] = useState(user?.city?.split(',')[0]?.trim() || 'Chennai');
  const [stateName, setStateName] = useState('Tamil Nadu');
  const [postalCode, setPostalCode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'Card' | 'UPI' | 'Cash on Delivery'>('UPI');

  const [couponInput, setCouponInput] = useState('');
  const [appliedCoupon, setAppliedCoupon] = useState<Coupon | null>(null);
  const [couponMessage, setCouponMessage] = useState<{ type: 'ok' | 'err'; text: string } | null>(null);

  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [confirmedOrder, setConfirmedOrder] = useState<Order | null>(null);

  const enriched = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is CartItem & { product: Product } => entry !== null);

  const subtotal = enriched.reduce((sum, i) => sum + i.product.price * i.quantity, 0);
  const discountAmount = appliedCoupon
    ? Math.round(subtotal * (appliedCoupon.discountPercent / 100))
    : 0;
  const discountedSubtotal = Math.max(0, subtotal - discountAmount);
  const gstAmount = Math.round(discountedSubtotal * 0.03);
  const shippingFee = discountedSubtotal === 0 || discountedSubtotal >= 50000 ? 0 : 1200;
  const finalTotal = discountedSubtotal + gstAmount + shippingFee;

  const unusedCoupons = availableCoupons.filter((c) => !c.isUsed);

  const handleApplyCoupon = async (codeToValidate?: string) => {
    const code = (codeToValidate ?? couponInput).trim().toUpperCase();
    if (!code) return;
    setCouponMessage(null);
    try {
      const res = await fetch('/api/coupons/validate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({ code }),
      });
      const data = await res.json();
      if (!res.ok) {
        setCouponMessage({ type: 'err', text: data.error || 'Coupon could not be applied.' });
        return;
      }
      setAppliedCoupon(data.coupon);
      setCouponInput(data.coupon.code);
      setCouponMessage({
        type: 'ok',
        text: `${data.coupon.code} applied (${data.coupon.discountPercent}% bridal privilege).`,
      });
    } catch {
      setCouponMessage({ type: 'err', text: 'Unable to validate coupon right now.' });
    }
  };

  const handlePlaceOrder = async (e: FormEvent) => {
    e.preventDefault();
    setError(null);
    setSubmitting(true);

    try {
      const res = await fetch('/api/orders', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(authToken ? { Authorization: `Bearer ${authToken}` } : {}),
        },
        body: JSON.stringify({
          items: enriched.map((i) => ({ productId: i.product.id, quantity: i.quantity })),
          couponCode: appliedCoupon?.code,
          paymentMethod,
          shippingAddress: {
            fullName,
            phone,
            street,
            city,
            state: stateName,
            postalCode,
          },
        }),
      });
      const data = await res.json();
      if (!res.ok) {
        setError(data.error || 'Could not complete checkout.');
        setSubmitting(false);
        return;
      }
      setConfirmedOrder(data.order);
      onOrderCompleted(data.order);
    } catch {
      setError('Network error while placing your order.');
    } finally {
      setSubmitting(false);
    }
  };

  if (confirmedOrder) {
    return (
      <div className="max-w-3xl mx-auto px-4 sm:px-6 py-12">
        <div className="bg-white border border-[#E6DCCB] rounded-lg p-8 sm:p-10 space-y-6">
          <div className="flex items-start gap-4">
            <CheckCircle2 className="w-9 h-9 text-[#1B5E3A] shrink-0 mt-1" />
            <div>
              <p className="text-xs uppercase tracking-[0.16em] text-[#1B5E3A] font-medium">
                Order Confirmed · Insured Vault Dispatch
              </p>
              <h1 className="mt-1 font-display text-3xl sm:text-4xl font-semibold text-[#1E1612]">
                Thank You, {confirmedOrder.shippingAddress.fullName}
              </h1>
              <p className="mt-2 text-sm text-[#5A4A42]">
                Order Reference{' '}
                <span className="font-mono font-medium text-[#1E1612]">
                  {confirmedOrder.orderId}
                </span>{' '}
                has been verified and queued for BIS hallmark certification &amp; insured shipping.
              </p>
            </div>
          </div>

          <div className="border-y border-[#E6DCCB] py-5 space-y-3">
            <h2 className="font-display text-xl font-semibold text-[#1E1612]">
              Itemized Receipt
            </h2>
            {confirmedOrder.items.map((item) => (
              <div key={item.productId} className="flex justify-between text-sm">
                <span className="text-[#4A3B34]">
                  {item.name} × {item.quantity}
                </span>
                <span className="font-medium text-[#1E1612] tabular-nums">
                  {formatINR(item.price * item.quantity)}
                </span>
              </div>
            ))}
            {confirmedOrder.discountAmount > 0 && (
              <div className="flex justify-between text-sm text-[#1B5E3A]">
                <span>Coupon Discount ({confirmedOrder.couponCode})</span>
                <span className="tabular-nums">-{formatINR(confirmedOrder.discountAmount)}</span>
              </div>
            )}
            <div className="flex justify-between text-sm text-[#5A4A42]">
              <span>GST (3%)</span>
              <span className="tabular-nums">{formatINR(confirmedOrder.gstAmount)}</span>
            </div>
            <div className="flex justify-between text-base font-semibold text-[#1E1612] pt-2 border-t border-[#F0E8DA]">
              <span>Total Paid ({confirmedOrder.paymentMethod})</span>
              <span className="text-[#5C1222] tabular-nums">
                {formatINR(confirmedOrder.totalAmount)}
              </span>
            </div>
          </div>

          <div className="text-sm text-[#5A4A42]">
            <p className="font-medium text-[#1E1612]">Delivery Destination</p>
            <p className="mt-1">
              {confirmedOrder.shippingAddress.street}, {confirmedOrder.shippingAddress.city},{' '}
              {confirmedOrder.shippingAddress.state} - {confirmedOrder.shippingAddress.postalCode}
            </p>
            <p>Contact: {confirmedOrder.shippingAddress.phone}</p>
          </div>

          <div className="flex flex-wrap gap-3 pt-2">
            {user && (
              <button
                type="button"
                onClick={() => onNavigate('dashboard')}
                className="px-5 py-2.5 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18]"
              >
                View Order in Dashboard
              </button>
            )}
            <button
              type="button"
              onClick={() => onNavigate('collections')}
              className="px-5 py-2.5 text-sm font-medium border border-[#DFD3C0] text-[#1E1612] rounded-md hover:bg-[#F3EDE2]"
            >
              Continue Browsing Collections
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (enriched.length === 0) {
    return (
      <div className="max-w-xl mx-auto px-4 py-16 text-center">
        <div className="bg-white border border-[#E6DCCB] rounded-lg p-10">
          <h1 className="font-display text-3xl font-semibold text-[#1E1612]">
            No items ready for checkout
          </h1>
          <p className="mt-2 text-sm text-[#5A4A42]">
            Your cart is currently empty. Add jewelry pieces before proceeding to checkout.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="mt-6 px-5 py-2.5 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md"
          >
            Browse Collections
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DCCB] pb-6">
        <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
          Insured Bridal Checkout
        </p>
        <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#1E1612]">
          Shipping, Privilege Coupon &amp; Payment
        </h1>
      </div>

      <form onSubmit={handlePlaceOrder} className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        {/* Left: Shipping & Payment */}
        <div className="lg:col-span-7 space-y-8">
          <section className="bg-white border border-[#E6DCCB] rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center gap-2">
              <Truck className="w-5 h-5 text-[#B5882B]" />
              <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
                Customer Shipping Details
              </h2>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
                  Full Name
                </label>
                <input
                  type="text"
                  required
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Ananya Sundaram"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
                  Mobile Number (For Vault Delivery OTP)
                </label>
                <input
                  type="tel"
                  required
                  value={phone}
                  onChange={(e) => setPhone(e.target.value)}
                  placeholder="+91 98401 22489"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                />
              </div>

              <div className="sm:col-span-2">
                <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
                  Street Address &amp; Landmark
                </label>
                <input
                  type="text"
                  required
                  value={street}
                  onChange={(e) => setStreet(e.target.value)}
                  placeholder="14 Cathedral Road, Gopalapuram"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">City</label>
                <input
                  type="text"
                  required
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">State</label>
                <input
                  type="text"
                  required
                  value={stateName}
                  onChange={(e) => setStateName(e.target.value)}
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                />
              </div>

              <div>
                <label className="block text-xs font-medium text-[#4A3B34] mb-1.5">
                  PIN / Postal Code
                </label>
                <input
                  type="text"
                  required
                  value={postalCode}
                  onChange={(e) => setPostalCode(e.target.value)}
                  placeholder="600086"
                  className="w-full px-3.5 py-2.5 text-sm bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
                />
              </div>
            </div>
          </section>

          <section className="bg-white border border-[#E6DCCB] rounded-lg p-6 sm:p-8 space-y-5">
            <div className="flex items-center justify-between gap-4">
              <div className="flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-[#B5882B]" />
                <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
                  Payment Method
                </h2>
              </div>
              <span className="text-xs text-[#6B5A50]">Demo Payment Integration</span>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
              {(['UPI', 'Card', 'Cash on Delivery'] as const).map((method) => (
                <button
                  key={method}
                  type="button"
                  onClick={() => setPaymentMethod(method)}
                  className={`px-4 py-3 text-sm font-medium rounded-md border text-left transition-colors ${
                    paymentMethod === method
                      ? 'bg-[#5C1222] border-[#5C1222] text-[#FAF7F2]'
                      : 'bg-[#FAF7F2] border-[#DFD3C0] text-[#1E1612] hover:bg-[#EFE8DC]'
                  }`}
                >
                  {method}
                </button>
              ))}
            </div>

            <p className="text-xs text-[#6B5A50] leading-relaxed">
              {paymentMethod === 'UPI' &&
                'Instant UPI verification (GPay / PhonePe / BHIM) simulated safely for order testing.'}
              {paymentMethod === 'Card' &&
                '256-bit tokenized Visa/Mastercard/RuPay gateway ready for live merchant credentials.'}
              {paymentMethod === 'Cash on Delivery' &&
                'Available with recipient photo-ID and OTP verification upon armored courier arrival.'}
            </p>
          </section>
        </div>

        {/* Right: Order Summary & Coupon */}
        <aside className="lg:col-span-5 bg-white border border-[#E6DCCB] rounded-lg p-6 sm:p-8 space-y-6 lg:sticky lg:top-24">
          <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
            Order Summary
          </h2>

          <div className="space-y-3 max-h-64 overflow-y-auto pr-1">
            {enriched.map(({ product, quantity }) => (
              <div key={product.id} className="flex items-center gap-3">
                <div className="w-16 aspect-[4/3] rounded overflow-hidden bg-[#F3EDE2] shrink-0">
                  <ProductVisual
                    imageUrl={product.imageUrl}
                    svgMotif={product.svgMotif}
                    name={product.name}
                    category={product.category}
                  />
                </div>
                <div className="flex-1 min-w-0">
                  <p className="text-sm font-medium text-[#1E1612] truncate">{product.name}</p>
                  <p className="text-xs text-[#6B5A50] tabular-nums">Qty {quantity}</p>
                </div>
                <span className="text-sm font-medium text-[#1E1612] tabular-nums">
                  {formatINR(product.price * quantity)}
                </span>
              </div>
            ))}
          </div>

          {/* Discount Coupon Box */}
          <div className="pt-4 border-t border-[#E6DCCB] space-y-3">
            <label className="flex items-center gap-1.5 text-xs font-medium text-[#4A3B34]">
              <Tag className="w-3.5 h-3.5 text-[#B5882B]" />
              <span>Bridal Privilege Coupon</span>
            </label>
            <div className="flex gap-2">
              <input
                type="text"
                value={couponInput}
                onChange={(e) => setCouponInput(e.target.value)}
                placeholder="e.g. ANANDHA10-HERITAGE"
                className="flex-1 px-3 py-2 text-xs font-mono uppercase bg-[#FAF7F2] border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
              />
              <button
                type="button"
                onClick={() => handleApplyCoupon()}
                className="px-4 py-2 text-xs font-medium bg-[#1E1612] text-[#FAF7F2] rounded-md hover:bg-[#342720]"
              >
                Apply
              </button>
            </div>

            {unusedCoupons.length > 0 && !appliedCoupon && (
              <div className="space-y-1.5">
                <p className="text-xs text-[#6B5A50]">Saved in your account:</p>
                <div className="flex flex-wrap gap-2">
                  {unusedCoupons.map((c) => (
                    <button
                      key={c.code}
                      type="button"
                      onClick={() => handleApplyCoupon(c.code)}
                      className="text-xs font-mono px-2.5 py-1 bg-[#F3EDE2] border border-[#DFD3C0] rounded text-[#5C1222] hover:bg-[#E7DEC9]"
                    >
                      Use {c.code} ({c.discountPercent}% off)
                    </button>
                  ))}
                </div>
              </div>
            )}

            {couponMessage && (
              <p
                className={`text-xs ${
                  couponMessage.type === 'ok' ? 'text-[#1B5E3A]' : 'text-[#9B1C2E]'
                }`}
              >
                {couponMessage.text}
              </p>
            )}
          </div>

          <dl className="space-y-2.5 text-sm border-y border-[#E6DCCB] py-4">
            <div className="flex justify-between">
              <dt className="text-[#5A4A42]">Subtotal</dt>
              <dd className="font-medium text-[#1E1612] tabular-nums">{formatINR(subtotal)}</dd>
            </div>
            {discountAmount > 0 && (
              <div className="flex justify-between text-[#1B5E3A]">
                <dt>Quiz Privilege Discount ({appliedCoupon?.discountPercent}%)</dt>
                <dd className="font-medium tabular-nums">-{formatINR(discountAmount)}</dd>
              </div>
            )}
            <div className="flex justify-between">
              <dt className="text-[#5A4A42]">Gold Jewelry GST (3%)</dt>
              <dd className="font-medium text-[#1E1612] tabular-nums">{formatINR(gstAmount)}</dd>
            </div>
            <div className="flex justify-between">
              <dt className="text-[#5A4A42]">Insured Vault Delivery</dt>
              <dd className="font-medium text-[#1B5E3A] tabular-nums">
                {shippingFee === 0 ? 'Complimentary' : formatINR(shippingFee)}
              </dd>
            </div>
          </dl>

          <div className="flex justify-between items-baseline">
            <span className="text-base font-semibold text-[#1E1612]">Total Payable</span>
            <span className="text-2xl font-semibold text-[#5C1222] tabular-nums">
              {formatINR(finalTotal)}
            </span>
          </div>

          {error && (
            <p className="text-xs text-[#9B1C2E] bg-[#FDF2F3] border border-[#F5C6CB] rounded p-3">
              {error}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] disabled:opacity-60 transition-colors"
          >
            <Lock className="w-4 h-4" />
            <span>{submitting ? 'Confirming Order...' : 'Place Insured Order'}</span>
          </button>

          <p className="text-xs text-[#6B5A50] flex items-center gap-1.5">
            <ShieldCheck className="w-4 h-4 text-[#B5882B] shrink-0" />
            <span>BIS 916 certificate &amp; transit insurance included with every shipment.</span>
          </p>
        </aside>
      </form>
    </div>
  );
}
