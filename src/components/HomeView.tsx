import { ArrowRight, Award, Camera, Sparkles } from 'lucide-react';
import { useState } from 'react';
import type { JewelryCategory, Product } from '../types.ts';
import type { AppView } from './Header.tsx';
import { ProductCard } from './ProductCard.tsx';

interface HomeViewProps {
  products: Product[];
  wishlistIds: string[];
  onToggleWishlist: (productId: string) => void;
  onAddToCart: (productId: string) => void;
  onViewDetails: (product: Product) => void;
  onNavigate: (view: AppView, category?: JewelryCategory | 'All') => void;
}

type ShowcaseTab = 'featured' | 'trending' | 'newArrival';

export function HomeView({
  products,
  wishlistIds,
  onToggleWishlist,
  onAddToCart,
  onViewDetails,
  onNavigate,
}: HomeViewProps) {
  const [activeTab, setActiveTab] = useState<ShowcaseTab>('featured');

  const showcasedProducts = products
    .filter((p) => {
      if (activeTab === 'featured') return p.featured;
      if (activeTab === 'trending') return p.trending;
      return p.newArrival;
    })
    .slice(0, 6);

  return (
    <div className="space-y-20 pb-16">
      {/* 1. Luxury Storefront Hero Banner */}
      <section className="relative overflow-hidden bg-[#2B0911]">
        <div className="max-w-[1360px] mx-auto grid grid-cols-1 lg:grid-cols-12 items-stretch min-h-[540px]">
          <div className="lg:col-span-5 px-6 sm:px-10 lg:px-12 py-14 lg:py-20 flex flex-col justify-center z-10">
            <p className="text-xs tracking-[0.18em] uppercase text-[#E4BE67] font-medium">
              22K BIS 916 Hallmarked Temple Gold
            </p>
            <h1 className="mt-4 font-display text-4xl sm:text-5xl lg:text-[3.5rem] font-semibold text-[#FAF7F2] leading-[1.08]">
              Heirloom South Indian Bridal Jewelry
            </h1>
            <p className="mt-5 text-base text-[#EBDED5] leading-relaxed max-w-md">
              Hand-chiseled Lakshmi harams, antique Kemp jhumkas, and royal bridal vaddanams crafted
              by fourth-generation artisans in Madurai and Coimbatore.
            </p>

            <div className="mt-8 flex flex-wrap items-center gap-4">
              <button
                type="button"
                onClick={() => onNavigate('collections', 'All')}
                className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium bg-[#C99A3B] text-[#1E1612] rounded-md hover:bg-[#D8AD50] transition-colors whitespace-nowrap"
              >
                <span>Explore Collections</span>
                <ArrowRight className="w-4 h-4" />
              </button>

              <button
                type="button"
                onClick={() => onNavigate('ai-assistant')}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#FAF7F2] border border-[#FAF7F2]/30 rounded-md hover:bg-[#FAF7F2]/10 transition-colors whitespace-nowrap"
              >
                <Sparkles className="w-4 h-4 text-[#E4BE67]" />
                <span>AI Bridal Stylist</span>
              </button>
            </div>
          </div>

          <div className="lg:col-span-7 relative min-h-[320px] lg:min-h-full">
            <img
              src="/src/assets/images/hero_bridal_collection_1797610528588.jpg"
              alt="Sri Anandha Jewelers South Indian Bridal Temple Gold Collection on Maroon Kanjeevaram Silk"
              referrerPolicy="no-referrer"
              className="w-full h-full object-cover lg:absolute lg:inset-0"
            />
            <div
              className="absolute inset-0 bg-gradient-to-r from-[#2B0911] via-[#2B0911]/35 to-transparent lg:block hidden"
              aria-hidden="true"
            />
          </div>
        </div>
      </section>

      {/* 2. Featured, Trending & New Arrivals Showcase */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#E6DCCB] pb-6">
          <div>
            <p className="text-xs uppercase tracking-[0.16em] text-[#8B621B] font-medium">
              Curated Bridal Vault
            </p>
            <h2 className="mt-1.5 font-display text-3xl sm:text-4xl font-semibold text-[#1E1612]">
              Signature Muhurtham Creations
            </h2>
          </div>

          <div className="flex flex-wrap items-center gap-2" role="tablist" aria-label="Curated collections">
            {(
              [
                ['featured', 'Featured'],
                ['trending', 'Trending Now'],
                ['newArrival', 'New Arrivals'],
              ] as [ShowcaseTab, string][]
            ).map(([tab, label]) => (
              <button
                key={tab}
                type="button"
                role="tab"
                aria-selected={activeTab === tab}
                onClick={() => setActiveTab(tab)}
                className={`px-4 py-2 text-sm font-medium rounded-md transition-colors whitespace-nowrap ${
                  activeTab === tab
                    ? 'bg-[#5C1222] text-[#FAF7F2]'
                    : 'bg-[#F3EDE2] text-[#4A3B34] hover:bg-[#E7DEC9]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="mt-8 grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-7">
          {showcasedProducts.map((product) => (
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

        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={() => onNavigate('collections', 'All')}
            className="inline-flex items-center gap-2 px-6 py-3 text-sm font-medium text-[#5C1222] border border-[#5C1222] rounded-md hover:bg-[#5C1222] hover:text-[#FAF7F2] transition-colors"
          >
            <span>Browse All 9 Bridal Categories</span>
            <ArrowRight className="w-4 h-4" />
          </button>
        </div>
      </section>

      {/* 3. Interactive Bridal Services & Heritage Quiz */}
      <section className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-stretch">
          <div className="bg-[#F3EDE2] border border-[#E6DCCB] rounded-lg p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#5C1222]">
                <Award className="w-4 h-4 text-[#B5882B]" />
                <span>Heritage Quiz &amp; Bridal Privilege</span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[#1E1612]">
                Test Your South Indian Jewelry Knowledge for 10% Off
              </h2>
              <p className="mt-3 text-sm text-[#5A4A42] leading-relaxed">
                Answer 6 questions on temple Nakshi motifs, Kasu Mala coins, and Kemp stonework.
                Pass with 4 or more correct answers to unlock an instant 10% wedding coupon saved to
                your Sri Anandha profile.
              </p>
            </div>

            <div className="mt-8">
              <button
                type="button"
                onClick={() => onNavigate('quiz')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] transition-colors"
              >
                <span>Take the Jewelry Quiz</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="bg-white border border-[#E6DCCB] rounded-lg p-8 sm:p-10 flex flex-col justify-between">
            <div>
              <div className="inline-flex items-center gap-2 text-xs font-medium uppercase tracking-[0.14em] text-[#5C1222]">
                <Camera className="w-4 h-4 text-[#B5882B]" />
                <span>AI Stylist &amp; Visual Reference Search</span>
              </div>
              <h2 className="mt-3 font-display text-3xl font-semibold text-[#1E1612]">
                Upload a Reference Photo or Consult Our AI Concierge
              </h2>
              <p className="mt-3 text-sm text-[#5A4A42] leading-relaxed">
                Share a bridal inspiration photograph to identify its South Indian ornament style
                and discover matching 22K gold pieces in our vault, or chat for custom Kanjeevaram
                layering recommendations.
              </p>
            </div>

            <div className="mt-8 flex flex-wrap gap-3">
              <button
                type="button"
                onClick={() => onNavigate('ai-assistant')}
                className="inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1E1612] text-[#FAF7F2] rounded-md hover:bg-[#342720] transition-colors"
              >
                <span>Open AI Concierge &amp; Visual Search</span>
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>
        </div>
      </section>
    </div>
  );
}
