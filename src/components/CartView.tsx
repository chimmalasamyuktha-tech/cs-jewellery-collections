import { ArrowRight, Minus, Plus, ShieldCheck, ShoppingBag, Trash2 } from 'lucide-react';
import { formatINR } from '../data/catalog.ts';
import type { CartItem, Product } from '../types.ts';
import type { AppView } from './Header.tsx';
import { ProductVisual } from './ProductVisual.tsx';

interface CartViewProps {
  products: Product[];
  cart: CartItem[];
  onUpdateQuantity: (productId: string, quantity: number) => void;
  onRemoveItem: (productId: string) => void;
  onNavigate: (view: AppView) => void;
}

export function CartView({
  products,
  cart,
  onUpdateQuantity,
  onRemoveItem,
  onNavigate,
}: CartViewProps) {
  const enriched = cart
    .map((item) => {
      const product = products.find((p) => p.id === item.productId);
      return product ? { ...item, product } : null;
    })
    .filter((entry): entry is CartItem & { product: Product } => entry !== null);

  const subtotal = enriched.reduce((sum, item) => sum + item.product.price * item.quantity, 0);
  const gstAmount = Math.round(subtotal * 0.03);
  const shippingFee = subtotal === 0 || subtotal >= 50000 ? 0 : 1200;
  const finalAmount = subtotal + gstAmount + shippingFee;

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DCCB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
            Insured Bridal Trousseau Bag
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#1E1612]">
            Shopping Cart
          </h1>
        </div>
        <p className="text-sm text-[#5A4A42] tabular-nums">
          {enriched.reduce((sum, i) => sum + i.quantity, 0)} piece(s) selected
        </p>
      </div>

      {enriched.length === 0 ? (
        <div className="bg-white border border-[#E6DCCB] rounded-lg p-12 text-center max-w-xl mx-auto">
          <ShoppingBag className="w-8 h-8 text-[#B5882B] mx-auto" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#1E1612]">
            Your shopping cart is empty
          </h2>
          <p className="mt-2 text-sm text-[#5A4A42]">
            Add handcrafted South Indian necklaces, bangles, or bridal sets to begin checkout.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] transition-colors"
          >
            <span>Browse Collections</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
          {/* Cart Items */}
          <div className="lg:col-span-8 space-y-4">
            {enriched.map(({ product, quantity }) => (
              <div
                key={product.id}
                className="bg-white border border-[#E6DCCB] rounded-lg p-4 sm:p-5 flex flex-col sm:flex-row gap-5 items-start sm:items-center"
              >
                <div className="w-full sm:w-32 aspect-[4/3] rounded-md overflow-hidden bg-[#F3EDE2] shrink-0">
                  <ProductVisual
                    imageUrl={product.imageUrl}
                    svgMotif={product.svgMotif}
                    name={product.name}
                    category={product.category}
                  />
                </div>

                <div className="flex-1 min-w-0">
                  <p className="text-xs text-[#6B5A50]">
                    {product.category} <span aria-hidden="true">·</span> {product.purity}{' '}
                    <span aria-hidden="true">·</span>{' '}
                    <span className="tabular-nums">{product.weightGrams}g</span>
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[#1E1612]">
                    {product.name}
                  </h2>
                  <p className="mt-1 text-sm text-[#5A4A42] tabular-nums">
                    Unit Price: {formatINR(product.price)}
                  </p>
                </div>

                <div className="flex items-center justify-between sm:justify-end gap-4 w-full sm:w-auto">
                  <div className="inline-flex items-center border border-[#DFD3C0] rounded-md bg-[#FAF7F2]">
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(product.id, quantity - 1)}
                      aria-label={`Decrease quantity of ${product.name}`}
                      className="p-2 text-[#1E1612] hover:bg-[#EFE8DC]"
                    >
                      <Minus className="w-3.5 h-3.5" />
                    </button>
                    <span className="px-3 text-sm font-medium tabular-nums">{quantity}</span>
                    <button
                      type="button"
                      onClick={() => onUpdateQuantity(product.id, quantity + 1)}
                      aria-label={`Increase quantity of ${product.name}`}
                      className="p-2 text-[#1E1612] hover:bg-[#EFE8DC]"
                    >
                      <Plus className="w-3.5 h-3.5" />
                    </button>
                  </div>

                  <div className="text-right min-w-[110px]">
                    <p className="text-base font-semibold text-[#1E1612] tabular-nums">
                      {formatINR(product.price * quantity)}
                    </p>
                  </div>

                  <button
                    type="button"
                    onClick={() => onRemoveItem(product.id)}
                    aria-label={`Remove ${product.name} from cart`}
                    className="p-2 text-[#6B5A50] hover:text-[#5C1222]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>

          {/* Order Summary */}
          <aside className="lg:col-span-4 bg-white border border-[#E6DCCB] rounded-lg p-6 space-y-5 lg:sticky lg:top-24">
            <h2 className="font-display text-2xl font-semibold text-[#1E1612]">
              Order Summary
            </h2>

            <dl className="space-y-3 text-sm border-y border-[#E6DCCB] py-4">
              <div className="flex justify-between">
                <dt className="text-[#5A4A42]">Subtotal</dt>
                <dd className="font-medium text-[#1E1612] tabular-nums">{formatINR(subtotal)}</dd>
              </div>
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
              <span className="text-base font-semibold text-[#1E1612]">Final Amount</span>
              <span className="text-2xl font-semibold text-[#5C1222] tabular-nums">
                {formatINR(finalAmount)}
              </span>
            </div>

            <button
              type="button"
              onClick={() => onNavigate('checkout')}
              className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] transition-colors"
            >
              <span>Proceed to Checkout</span>
              <ArrowRight className="w-4 h-4" />
            </button>

            <p className="text-xs text-[#6B5A50] flex items-start gap-2">
              <ShieldCheck className="w-4 h-4 text-[#B5882B] shrink-0 mt-0.5" />
              <span>
                Have a 10% Heritage Quiz coupon? Apply it directly on the next checkout step.
              </span>
            </p>
          </aside>
        </div>
      )}
    </div>
  );
}
