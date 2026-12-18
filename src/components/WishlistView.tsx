import { ArrowRight, Heart, ShoppingBag, Trash2 } from 'lucide-react';
import { formatINR } from '../data/catalog.ts';
import type { Product } from '../types.ts';
import type { AppView } from './Header.tsx';
import { ProductVisual } from './ProductVisual.tsx';

interface WishlistViewProps {
  products: Product[];
  wishlistIds: string[];
  onRemoveFromWishlist: (productId: string) => void;
  onMoveToCart: (productId: string) => void;
  onViewDetails: (product: Product) => void;
  onNavigate: (view: AppView) => void;
}

export function WishlistView({
  products,
  wishlistIds,
  onRemoveFromWishlist,
  onMoveToCart,
  onViewDetails,
  onNavigate,
}: WishlistViewProps) {
  const savedProducts = products.filter((p) => wishlistIds.includes(p.id));

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DCCB] pb-6 flex flex-col sm:flex-row sm:items-end justify-between gap-4">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
            Saved Bridal Selections
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#1E1612]">
            Your Jewelry Wishlist
          </h1>
        </div>
        <p className="text-sm text-[#5A4A42] tabular-nums">
          {savedProducts.length} {savedProducts.length === 1 ? 'item' : 'items'} saved
        </p>
      </div>

      {savedProducts.length === 0 ? (
        <div className="bg-white border border-[#E6DCCB] rounded-lg p-12 text-center max-w-xl mx-auto">
          <Heart className="w-8 h-8 text-[#B5882B] mx-auto" />
          <h2 className="mt-4 font-display text-2xl font-semibold text-[#1E1612]">
            Your wishlist is currently empty
          </h2>
          <p className="mt-2 text-sm text-[#5A4A42]">
            Save temple harams, Kasu malas, jhumkas, or bridal sets while exploring our archive.
          </p>
          <button
            type="button"
            onClick={() => onNavigate('collections')}
            className="mt-6 inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] transition-colors"
          >
            <span>Explore Collections</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {savedProducts.map((product) => (
            <article
              key={product.id}
              className="bg-white border border-[#E6DCCB] rounded-lg overflow-hidden flex flex-col"
            >
              <button
                type="button"
                onClick={() => onViewDetails(product)}
                className="aspect-[4/3] w-full bg-[#F3EDE2] overflow-hidden text-left"
              >
                <ProductVisual
                  imageUrl={product.imageUrl}
                  svgMotif={product.svgMotif}
                  name={product.name}
                  category={product.category}
                />
              </button>

              <div className="p-5 flex-1 flex flex-col justify-between gap-4">
                <div>
                  <p className="text-xs text-[#6B5A50]">
                    {product.category} <span aria-hidden="true">·</span> {product.weightGrams}g
                  </p>
                  <h2 className="mt-1 font-display text-xl font-semibold text-[#1E1612]">
                    {product.name}
                  </h2>
                  <p className="mt-2 text-base font-semibold text-[#5C1222] tabular-nums">
                    {formatINR(product.price)}
                  </p>
                </div>

                <div className="flex items-center gap-2.5 pt-3 border-t border-[#F0E8DA]">
                  <button
                    type="button"
                    onClick={() => onMoveToCart(product.id)}
                    className="flex-1 inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] transition-colors"
                  >
                    <ShoppingBag className="w-3.5 h-3.5" />
                    <span>Move to Cart</span>
                  </button>
                  <button
                    type="button"
                    onClick={() => onRemoveFromWishlist(product.id)}
                    aria-label={`Remove ${product.name} from wishlist`}
                    className="p-2 text-[#6B5A50] border border-[#DFD3C0] rounded-md hover:text-[#5C1222] hover:bg-[#FAF7F2]"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            </article>
          ))}
        </div>
      )}
    </div>
  );
}
