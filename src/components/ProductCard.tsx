import { Check, Eye, Heart, ShoppingBag } from 'lucide-react';
import { useState } from 'react';
import { formatINR } from '../data/catalog.ts';
import type { Product } from '../types.ts';
import { ProductVisual } from './ProductVisual.tsx';

interface ProductCardProps {
  product: Product;
  isWishlisted: boolean;
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string) => void;
  onViewDetails: (product: Product) => void;
}

export function ProductCard({
  product,
  isWishlisted,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
}: ProductCardProps) {
  const [justAdded, setJustAdded] = useState(false);

  const handleAdd = () => {
    onAddToCart(product.id);
    setJustAdded(true);
    window.setTimeout(() => setJustAdded(false), 1400);
  };

  return (
    <article className="group bg-white border border-[#E6DCCB] rounded-lg overflow-hidden flex flex-col transition-all duration-200 hover:-translate-y-0.5 hover:shadow-md">
      {/* 4:3 Studio Visual Frame */}
      <div className="relative aspect-[4/3] w-full bg-[#F3EDE2] overflow-hidden">
        <ProductVisual
          imageUrl={product.imageUrl}
          svgMotif={product.svgMotif}
          name={product.name}
          category={product.category}
        />

        <button
          type="button"
          onClick={() => onToggleWishlist(product.id)}
          aria-label={isWishlisted ? `Remove ${product.name} from wishlist` : `Add ${product.name} to wishlist`}
          className={`absolute top-3 right-3 w-9 h-9 rounded-md flex items-center justify-center border transition-colors ${
            isWishlisted
              ? 'bg-[#5C1222] border-[#5C1222] text-[#FAF7F2]'
              : 'bg-white/95 border-[#E6DCCB] text-[#4A3B34] hover:text-[#5C1222]'
          }`}
        >
          <Heart className={`w-4 h-4 ${isWishlisted ? 'fill-current' : ''}`} />
        </button>
      </div>

      {/* Card Body */}
      <div className="p-5 flex-1 flex flex-col justify-between gap-4">
        <div>
          <p className="text-xs text-[#6B5A50] tracking-wide">
            {product.category} <span aria-hidden="true">·</span> {product.purity}{' '}
            <span aria-hidden="true">·</span>{' '}
            <span className="tabular-nums">{product.weightGrams}g</span>
          </p>

          <h3 className="mt-1.5 font-display text-xl font-semibold text-[#1E1612] leading-snug">
            {product.name}
          </h3>

          <p className="mt-2 text-sm text-[#5A4A42] leading-relaxed line-clamp-2">
            {product.description}
          </p>
        </div>

        <div className="pt-3 border-t border-[#F0E8DA] space-y-3">
          <div className="flex items-baseline justify-between gap-2">
            <span className="text-lg font-semibold text-[#1E1612] tabular-nums">
              {formatINR(product.price)}
            </span>
            <span className="text-xs text-[#6B5A50]">
              {product.inStock ? 'Hallmarked In Stock' : 'Made to Order'}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => onViewDetails(product)}
              className="inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium text-[#1E1612] bg-[#FAF7F2] border border-[#DFD3C0] rounded-md hover:bg-[#EFE8DC] transition-colors whitespace-nowrap"
            >
              <Eye className="w-3.5 h-3.5" />
              <span>View Details</span>
            </button>

            <button
              type="button"
              onClick={handleAdd}
              className={`inline-flex items-center justify-center gap-1.5 px-3 py-2 text-xs font-medium rounded-md transition-colors whitespace-nowrap ${
                justAdded
                  ? 'bg-[#1B5E3A] text-white'
                  : 'bg-[#5C1222] text-[#FAF7F2] hover:bg-[#460C18]'
              }`}
            >
              {justAdded ? (
                <>
                  <Check className="w-3.5 h-3.5" />
                  <span>Added</span>
                </>
              ) : (
                <>
                  <ShoppingBag className="w-3.5 h-3.5" />
                  <span>Add to Cart</span>
                </>
              )}
            </button>
          </div>
        </div>
      </div>
    </article>
  );
}
