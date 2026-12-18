import { Award, Copy, Heart, LogOut, Package, ShoppingBag, Tag, User } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../data/catalog.ts';
import type {
  CartItem,
  Coupon,
  Order,
  Product,
  QuizResult,
  UserProfile,
} from '../types.ts';
import type { AppView } from './Header.tsx';
import { ProductVisual } from './ProductVisual.tsx';

interface DashboardViewProps {
  user: UserProfile;
  products: Product[];
  wishlistIds: string[];
  cart: CartItem[];
  orders: Order[];
  coupons: Coupon[];
  quizResults: QuizResult[];
  onLogout: () => void;
  onMoveToCart: (productId: string) => void;
  onRemoveWishlist: (productId: string) => void;
  onNavigate: (view: AppView) => void;
}

export function DashboardView({
  user,
  products,
  wishlistIds,
  cart,
  orders,
  coupons,
  quizResults,
  onLogout,
  onMoveToCart,
  onRemoveWishlist,
  onNavigate,
}: DashboardViewProps) {
  const [copiedCode, setCopiedCode] = useState<string | null>(null);

  const wishlistProducts = products.filter((p) => wishlistIds.includes(p.id));
  const cartProducts = cart
    .map((c) => {
      const p = products.find((prod) => prod.id === c.productId);
      return p ? { ...c, product: p } : null;
    })
    .filter((entry): entry is CartItem & { product: Product } => entry !== null);
  const cartSubtotal = cartProducts.reduce(
    (sum, item) => sum + item.product.price * item.quantity,
    0
  );

  const handleCopyCoupon = async (code: string) => {
    try {
      await navigator.clipboard.writeText(code);
      setCopiedCode(code);
      window.setTimeout(() => setCopiedCode(null), 1600);
    } catch {
      // Ignore clipboard failures
    }
  };

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-10">
      {/* Header & Logout */}
      <div className="border-b border-[#E6DCCB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
            Personal Bridal Dashboard
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#1E1612]">
            Welcome, {user.name}
          </h1>
          <p className="mt-1 text-sm text-[#5A4A42]">
            {user.email} <span aria-hidden="true">·</span> {user.city}
          </p>
        </div>

        <button
          type="button"
          onClick={onLogout}
          className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium border border-[#DFD3C0] bg-white text-[#5C1222] rounded-md hover:bg-[#FAF7F2] self-start sm:self-auto"
        >
          <LogOut className="w-4 h-4" />
          <span>Sign Out</span>
        </button>
      </div>

      {/* Top Grid: Profile + Coupons + Quiz Results */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Profile */}
        <section className="bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-4">
          <div className="flex items-center gap-2">
            <User className="w-5 h-5 text-[#B5882B]" />
            <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
              Profile Details
            </h2>
          </div>
          <dl className="space-y-2.5 text-sm">
            <div>
              <dt className="text-xs text-[#6B5A50]">Full Name</dt>
              <dd className="font-medium text-[#1E1612]">{user.name}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B5A50]">Email</dt>
              <dd className="font-medium text-[#1E1612]">{user.email}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B5A50]">Phone</dt>
              <dd className="font-medium text-[#1E1612] tabular-nums">{user.phone}</dd>
            </div>
            <div>
              <dt className="text-xs text-[#6B5A50]">Location</dt>
              <dd className="font-medium text-[#1E1612]">{user.city}</dd>
            </div>
          </dl>
        </section>

        {/* Discount Coupons */}
        <section className="bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Tag className="w-5 h-5 text-[#B5882B]" />
              <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
                Discount Coupons
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="text-xs font-medium text-[#5C1222] underline"
            >
              Earn More
            </button>
          </div>

          {coupons.length === 0 ? (
            <p className="text-sm text-[#5A4A42]">
              No coupons earned yet. Pass the South Indian Jewelry Quiz to unlock 10% off.
            </p>
          ) : (
            <div className="space-y-3">
              {coupons.map((coupon) => (
                <div
                  key={coupon.code}
                  className="p-3.5 bg-[#FAF7F2] border border-[#E6DCCB] rounded-md flex items-center justify-between gap-3"
                >
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#5C1222]">
                      {coupon.code}
                    </p>
                    <p className="text-xs text-[#6B5A50]">
                      {coupon.discountPercent}% off · {coupon.isUsed ? 'Redeemed' : 'Available'}
                    </p>
                  </div>
                  {!coupon.isUsed && (
                    <button
                      type="button"
                      onClick={() => void handleCopyCoupon(coupon.code)}
                      className="inline-flex items-center gap-1 px-2.5 py-1.5 text-xs font-medium bg-white border border-[#DFD3C0] rounded hover:bg-[#F3EDE2]"
                    >
                      <Copy className="w-3 h-3" />
                      <span>{copiedCode === coupon.code ? 'Copied' : 'Copy'}</span>
                    </button>
                  )}
                </div>
              ))}
            </div>
          )}
        </section>

        {/* Quiz Results */}
        <section className="bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              <Award className="w-5 h-5 text-[#B5882B]" />
              <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
                Quiz Results
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('quiz')}
              className="text-xs font-medium text-[#5C1222] underline"
            >
              Take Quiz
            </button>
          </div>

          {quizResults.length === 0 ? (
            <p className="text-sm text-[#5A4A42]">
              You have not taken the heritage jewelry quiz yet.
            </p>
          ) : (
            <div className="space-y-3">
              {quizResults.slice(0, 4).map((qr) => (
                <div
                  key={qr.id}
                  className="p-3.5 bg-[#FAF7F2] border border-[#E6DCCB] rounded-md flex items-center justify-between"
                >
                  <div>
                    <p className="text-sm font-medium text-[#1E1612] tabular-nums">
                      Score: {qr.score} / {qr.totalQuestions}
                    </p>
                    <p className="text-xs text-[#6B5A50]">
                      {new Date(qr.completedAt).toLocaleDateString('en-IN')}
                    </p>
                  </div>
                  <span
                    className={`text-xs font-medium ${
                      qr.passed ? 'text-[#1B5E3A]' : 'text-[#6B5A50]'
                    }`}
                  >
                    {qr.passed ? 'Passed · 10% Earned' : 'Did Not Pass'}
                  </span>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>

      {/* Wishlist & Active Cart Summary */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <section className="bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <Heart className="w-5 h-5 text-[#B5882B]" />
              <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
                Saved Wishlist ({wishlistProducts.length})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('wishlist')}
              className="text-xs font-medium text-[#5C1222] underline"
            >
              Open Full Wishlist
            </button>
          </div>

          {wishlistProducts.length === 0 ? (
            <p className="text-sm text-[#5A4A42]">No items saved in your wishlist yet.</p>
          ) : (
            <div className="space-y-3">
              {wishlistProducts.map((p) => (
                <div
                  key={p.id}
                  className="flex items-center gap-3 p-3 border border-[#F0E8DA] rounded-md"
                >
                  <div className="w-16 aspect-[4/3] rounded bg-[#F3EDE2] overflow-hidden shrink-0">
                    <ProductVisual
                      imageUrl={p.imageUrl}
                      svgMotif={p.svgMotif}
                      name={p.name}
                      category={p.category}
                    />
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium text-[#1E1612] truncate">{p.name}</p>
                    <p className="text-xs text-[#5C1222] tabular-nums">{formatINR(p.price)}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button
                      type="button"
                      onClick={() => onMoveToCart(p.id)}
                      className="px-2.5 py-1.5 text-xs font-medium bg-[#5C1222] text-white rounded"
                    >
                      Move to Cart
                    </button>
                    <button
                      type="button"
                      onClick={() => onRemoveWishlist(p.id)}
                      className="px-2 py-1.5 text-xs text-[#6B5A50] hover:text-[#5C1222]"
                    >
                      Remove
                    </button>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>

        <section className="bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-4">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <ShoppingBag className="w-5 h-5 text-[#B5882B]" />
              <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
                Shopping Cart ({cartProducts.reduce((s, i) => s + i.quantity, 0)})
              </h2>
            </div>
            <button
              type="button"
              onClick={() => onNavigate('cart')}
              className="text-xs font-medium text-[#5C1222] underline"
            >
              Manage Cart
            </button>
          </div>

          {cartProducts.length === 0 ? (
            <p className="text-sm text-[#5A4A42]">Your shopping cart is currently empty.</p>
          ) : (
            <div className="space-y-4">
              <div className="space-y-2.5">
                {cartProducts.map(({ product, quantity }) => (
                  <div
                    key={product.id}
                    className="flex justify-between text-sm border-b border-[#F0E8DA] pb-2"
                  >
                    <span className="text-[#1E1612]">
                      {product.name} × {quantity}
                    </span>
                    <span className="font-medium tabular-nums">
                      {formatINR(product.price * quantity)}
                    </span>
                  </div>
                ))}
              </div>
              <div className="flex items-center justify-between pt-1">
                <span className="text-sm font-medium text-[#5A4A42]">
                  Subtotal: <strong className="text-[#1E1612] tabular-nums">{formatINR(cartSubtotal)}</strong>
                </span>
                <button
                  type="button"
                  onClick={() => onNavigate('checkout')}
                  className="px-4 py-2 text-xs font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18]"
                >
                  Proceed to Checkout
                </button>
              </div>
            </div>
          )}
        </section>
      </div>

      {/* Previous Orders */}
      <section className="bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-5">
        <div className="flex items-center gap-2">
          <Package className="w-5 h-5 text-[#B5882B]" />
          <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
            Previous Orders
          </h2>
        </div>

        {orders.length === 0 ? (
          <p className="text-sm text-[#5A4A42]">You have not placed any orders yet.</p>
        ) : (
          <div className="space-y-4">
            {orders.map((order) => (
              <div
                key={order.orderId}
                className="border border-[#E6DCCB] rounded-md p-4 sm:p-5 bg-[#FAF7F2] space-y-3"
              >
                <div className="flex flex-wrap items-center justify-between gap-2 border-b border-[#E6DCCB] pb-3">
                  <div>
                    <p className="font-mono text-sm font-semibold text-[#1E1612]">
                      {order.orderId}
                    </p>
                    <p className="text-xs text-[#6B5A50]">
                      Placed {new Date(order.createdAt).toLocaleDateString('en-IN')} ·{' '}
                      {order.paymentMethod}
                    </p>
                  </div>
                  <div className="text-right">
                    <p className="text-base font-semibold text-[#5C1222] tabular-nums">
                      {formatINR(order.totalAmount)}
                    </p>
                    <p className="text-xs font-medium text-[#1B5E3A]">{order.status}</p>
                  </div>
                </div>

                <div className="text-sm text-[#4A3B34] space-y-1">
                  {order.items.map((item) => (
                    <div key={item.productId} className="flex justify-between">
                      <span>
                        {item.name} × {item.quantity}
                      </span>
                      <span className="tabular-nums">{formatINR(item.price * item.quantity)}</span>
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
