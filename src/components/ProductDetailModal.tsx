import { Check, Heart, ShieldCheck, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../data/catalog.ts';
import type { Product } from '../types.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductDetailModalProps {
  product: Product | null;
  isWishlisted: boolean;
  onClose: () => void;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string, quantity: number) => void;
}

export function ProductDetailModal({
  product,
  isWishlisted,
  onClose,
  onToggleWishlist,
  onAddToCart,
}: ProductDetailModalProps) {
  const [quantity, setQuantity] = useState(1);
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const handleAdd = () => {
    onAddToCart(product.id, quantity);
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1600);
  };

  return (
    <div
      className="fixed inset-0 z-50 bg-[#1E1612]/60 backdrop-blur-xs flex items-center justify-center p-4"
      role="dialog"
      aria-modal="true"
      aria-labelledby="pdp-title"
    >
      <div className="bg-[#FAF7F2] border border-[#E6DCCB] rounded-lg max-w-4xl w-full max-h-[90vh] overflow-y-auto shadow-xl">
        <div className="flex items-center justify-between px-6 py-4 border-b border-[#E6DCCB] bg-white">
          <p className="text-xs text-[#6B5A50]">
            {product.category} <span aria-hidden="true">·</span> {product.purity}
          </p>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-[#4A3B34] hover:text-[#1E1612] hover:bg-[#EFE8DC] rounded-md"
            aria-label="Close product details"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 p-6 sm:p-8 items-start">
          {/* Left Gallery Frame */}
          <div className="aspect-[4/3] w-full rounded-lg overflow-hidden border border-[#E6DCCB] bg-[#F3EDE2]">
            <ProductVisual
              imageUrl={product.imageUrl}
              svgMotif={product.svgMotif}
              name={product.name}
              category={product.category}
            />
          </div>

          {/* Right Contiguous Purchase Module */}
          <div className="space-y-5">
            <div>
              <h2 id="pdp-title" className="font-display text-3xl font-semibold text-[#1E1612]">
                {product.name}
              </h2>
              <p className="mt-2 text-2xl font-semibold text-[#5C1222] tabular-nums">
                {formatINR(product.price)}
              </p>
              <p className="text-xs text-[#6B5A50] mt-1">
                Inclusive of artisan making charges · 3% GST calculated at checkout
              </p>
            </div>

            <p className="text-sm text-[#4A3B34] leading-relaxed">{product.description}</p>

            <dl className="grid grid-cols-2 gap-x-4 gap-y-3 py-4 border-y border-[#E6DCCB] text-sm">
              <div>
                <dt className="text-xs text-[#6B5A50]">Gold Purity</dt>
                <dd className="font-medium text-[#1E1612]">{product.purity}</dd>
              </div>
              <div>
                <dt className="text-xs text-[#6B5A50]">Gross Weight</dt>
                <dd className="font-medium text-[#1E1612] tabular-nums">{product.weightGrams} g</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#6B5A50]">Gemstones &amp; Setting</dt>
                <dd className="font-medium text-[#1E1612]">{product.stones}</dd>
              </div>
              <div className="col-span-2">
                <dt className="text-xs text-[#6B5A50]">Recommended Occasion</dt>
                <dd className="font-medium text-[#1E1612]">{product.occasion}</dd>
              </div>
            </dl>

            <div>
              <h3 className="font-display text-lg font-semibold text-[#1E1612]">
                Artisan Craftsmanship
              </h3>
              <p className="mt-1 text-sm text-[#5A4A42] leading-relaxed">
                {product.craftsmanship}
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 pt-2">
              <div className="inline-flex items-center border border-[#DFD3C0] rounded-md bg-white">
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.max(1, q - 1))}
                  className="px-3 py-2 text-sm font-medium text-[#1E1612] hover:bg-[#FAF7F2]"
                  aria-label="Decrease quantity"
                >
                  -
                </button>
                <span className="px-3 py-2 text-sm font-medium tabular-nums">{quantity}</span>
                <button
                  type="button"
                  onClick={() => setQuantity((q) => Math.min(5, q + 1))}
                  className="px-3 py-2 text-sm font-medium text-[#1E1612] hover:bg-[#FAF7F2]"
                  aria-label="Increase quantity"
                >
                  +
                </button>
              </div>

              <button
                type="button"
                onClick={handleAdd}
                className={`flex-1 inline-flex items-center justify-center gap-2 px-5 py-2.5 text-sm font-medium rounded-md transition-colors ${
                  addedFeedback
                    ? 'bg-[#1B5E3A] text-white'
                    : 'bg-[#5C1222] text-[#FAF7F2] hover:bg-[#460C18]'
                }`}
              >
                {addedFeedback ? (
                  <>
                    <Check className="w-4 h-4" />
                    <span>Added to Bag</span>
                  </>
                ) : (
                  <>
                    <ShoppingBag className="w-4 h-4" />
                    <span>Add to Cart</span>
                  </>
                )}
              </button>

              <button
                type="button"
                onClick={() => onToggleWishlist(product.id)}
                className={`inline-flex items-center justify-center gap-2 px-4 py-2.5 text-sm font-medium rounded-md border transition-colors ${
                  isWishlisted
                    ? 'bg-[#5C1222]/10 border-[#5C1222] text-[#5C1222]'
                    : 'bg-white border-[#DFD3C0] text-[#1E1612] hover:bg-[#EFE8DC]'
                }`}
              >
                <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
                <span>{isWishlisted ? 'Saved' : 'Wishlist'}</span>
              </button>
            </div>

            <div className="flex items-center gap-2 text-xs text-[#6B5A50]">
              <ShieldCheck className="w-4 h-4 text-[#B5882B] shrink-0" />
              <span>
                BIS 916 HUID Hallmarked · Complimentary Insured Vault Delivery Across India
              </span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
