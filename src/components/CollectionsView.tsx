import { Search, X } from 'lucide-react';
import { useMemo, useState } from 'react';
import { JEWELRY_CATEGORIES } from '../data/catalog.ts';
import type { JewelryCategory, Product } from '../types.ts';
import { ProductCard } from './ProductCard.tsx';

interface CollectionsViewProps {
  products: Product[];
  selectedCategory: JewelryCategory | 'All';
  onSelectCategory: (cat: JewelryCategory | 'All') => void;
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string) => void;
  onViewDetails: (product: Product) => void;
}

type SortOption = 'featured' | 'price-asc' | 'price-desc' | 'weight-desc';

export function CollectionsView({
  products,
  selectedCategory,
  onSelectCategory,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
}: CollectionsViewProps) {
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  const filteredProducts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = products.filter((p) => {
      const catMatch = selectedCategory === 'All' || p.category === selectedCategory;
      if (!catMatch) return false;
      if (!q) return true;
      return (
        p.name.toLowerCase().includes(q) ||
        p.category.toLowerCase().includes(q) ||
        p.description.toLowerCase().includes(q) ||
        p.stones.toLowerCase().includes(q)
      );
    });

    if (sortBy === 'price-asc') return [...list].sort((a, b) => a.price - b.price);
    if (sortBy === 'price-desc') return [...list].sort((a, b) => b.price - a.price);
    if (sortBy === 'weight-desc') return [...list].sort((a, b) => b.weightGrams - a.weightGrams);
    return list;
  }, [products, selectedCategory, searchQuery, sortBy]);

  return (
    <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 space-y-8">
      <div className="border-b border-[#E6DCCB] pb-6 flex flex-col lg:flex-row lg:items-end justify-between gap-6">
        <div>
          <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
            22K BIS 916 Gold Archive
          </p>
          <h1 className="mt-1.5 font-display text-4xl font-semibold text-[#1E1612]">
            South Indian Bridal Collections
          </h1>
          <p className="mt-2 text-sm text-[#5A4A42] max-w-2xl">
            Explore handcrafted temple harams, coin malas, antique Kemp ornaments, bangles,
            vaddanams, and complete Muhurtham bridal suites.
          </p>
        </div>

        <div className="flex flex-col sm:flex-row items-stretch sm:items-center gap-3">
          <div className="relative">
            <Search className="w-4 h-4 text-[#6B5A50] absolute left-3 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="Search haram, kemp, kasu..."
              aria-label="Search jewelry catalog"
              className="pl-9 pr-8 py-2 text-sm bg-white border border-[#DFD3C0] rounded-md w-full sm:w-64 focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
            />
            {searchQuery && (
              <button
                type="button"
                onClick={() => setSearchQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-[#6B5A50] hover:text-[#1E1612]"
                aria-label="Clear search"
              >
                <X className="w-3.5 h-3.5" />
              </button>
            )}
          </div>

          <select
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value as SortOption)}
            aria-label="Sort jewelry"
            className="px-3 py-2 text-sm bg-white border border-[#DFD3C0] rounded-md focus:outline-none focus:ring-2 focus:ring-[#B5882B]"
          >
            <option value="featured">Sort: Curated Order</option>
            <option value="price-asc">Price: Low to High</option>
            <option value="price-desc">Price: High to Low</option>
            <option value="weight-desc">Gold Weight: Heaviest First</option>
          </select>
        </div>
      </div>

      {/* Category Filter Bar */}
      <div className="flex flex-wrap gap-2" role="group" aria-label="Jewelry categories">
        {(['All', ...JEWELRY_CATEGORIES] as const).map((cat) => (
          <button
            key={cat}
            type="button"
            onClick={() => onSelectCategory(cat)}
            className={`px-3.5 py-2 text-xs sm:text-sm font-medium rounded-md border transition-colors whitespace-nowrap ${
              selectedCategory === cat
                ? 'bg-[#5C1222] border-[#5C1222] text-[#FAF7F2]'
                : 'bg-white border-[#DFD3C0] text-[#4A3B34] hover:bg-[#F3EDE2]'
            }`}
          >
            {cat}
          </button>
        ))}
      </div>

      <p className="text-xs text-[#6B5A50]">
        Showing <span className="font-medium text-[#1E1612] tabular-nums">{filteredProducts.length}</span>{' '}
        {filteredProducts.length === 1 ? 'creation' : 'creations'}
        {selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}
      </p>

      {filteredProducts.length === 0 ? (
        <div className="bg-white border border-[#E6DCCB] rounded-lg p-12 text-center">
          <p className="font-display text-2xl font-semibold text-[#1E1612]">
            No matching pieces found
          </p>
          <p className="mt-2 text-sm text-[#5A4A42]">
            Try clearing your search filter or switching to All categories.
          </p>
          <button
            type="button"
            onClick={() => {
              setSearchQuery('');
              onSelectCategory('All');
            }}
            className="mt-5 px-4 py-2 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md"
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {filteredProducts.map((product) => (
            <ProductCard
              key={product.id}
              product={product}
              isWishlisted={wishlistIds.includes(product.id)}
              onToggleWishlist={onToggleWishlist}
              onAddToCart={onAddToCart}
              onViewDetails={onViewDetails}
            />
          ))}
        </div>
      )}
    </div>
  );
}
