import { Menu, ShoppingBag, X } from 'lucide-react';
import { useState } from 'react';
import type { UserProfile } from '../types.ts';

export type AppView =
  | 'home'
  | 'collections'
  | 'ai-assistant'
  | 'quiz'
  | 'wishlist'
  | 'cart'
  | 'checkout'
  | 'login'
  | 'register'
  | 'dashboard';

interface HeaderProps {
  currentView: AppView;
  onNavigate: (view: AppView) => void;
  cartCount: number;
  wishlistCount: number;
  user: UserProfile | null;
}

export function Header({
  currentView,
  onNavigate,
  cartCount,
  wishlistCount,
  user,
}: HeaderProps) {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const handleNav = (view: AppView) => {
    onNavigate(view);
    setMobileMenuOpen(false);
  };

  const navLinkClass = (view: AppView) =>
    `text-sm font-medium transition-colors whitespace-nowrap shrink-0 pb-1 border-b-2 ${
      currentView === view
        ? 'text-[#5C1222] border-[#B5882B]'
        : 'text-[#4A3B34] border-transparent hover:text-[#5C1222] hover:border-[#B5882B]/40'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-[#FAF7F2]/95 backdrop-blur-md border-b border-[#E6DCCB]">
      <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-8">
        {/* Zone 1: Single-line Brand Wordmark */}
        <button
          type="button"
          onClick={() => handleNav('home')}
          className="flex items-center gap-2.5 text-left whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5882B] rounded"
        >
          <svg
            viewBox="0 0 32 32"
            className="w-6 h-6 shrink-0"
            aria-hidden="true"
          >
            <circle cx="16" cy="16" r="14" fill="#5C1222" />
            <path
              d="M16 6 C19 12, 24 14, 24 18 C24 22, 20.5 25, 16 25 C11.5 25, 8 22, 8 18 C8 14, 13 12, 16 6 Z"
              fill="#D4A64A"
            />
            <circle cx="16" cy="18" r="3" fill="#5C1222" />
          </svg>
          <span className="font-display text-xl sm:text-2xl font-semibold tracking-tight text-[#1E1612]">
            CS Jewellery Collections
          </span>
        </button>

        {/* Zone 2: Concise single-line navigation links */}
        <nav className="hidden lg:flex items-center gap-6" aria-label="Primary navigation">
          <button type="button" onClick={() => handleNav('home')} className={navLinkClass('home')}>
            Home
          </button>
          <button
            type="button"
            onClick={() => handleNav('collections')}
            className={navLinkClass('collections')}
          >
            Collections
          </button>
          <button
            type="button"
            onClick={() => handleNav('ai-assistant')}
            className={navLinkClass('ai-assistant')}
          >
            AI Assistant
          </button>
          <button
            type="button"
            onClick={() => handleNav('wishlist')}
            className={navLinkClass('wishlist')}
          >
            Wishlist{wishlistCount > 0 ? ` (${wishlistCount})` : ''}
          </button>
          {user ? (
            <button
              type="button"
              onClick={() => handleNav('dashboard')}
              className={navLinkClass('dashboard')}
            >
              Dashboard
            </button>
          ) : (
            <>
              <button
                type="button"
                onClick={() => handleNav('login')}
                className={navLinkClass('login')}
              >
                Login
              </button>
              <button
                type="button"
                onClick={() => handleNav('register')}
                className={navLinkClass('register')}
              >
                Register
              </button>
            </>
          )}
        </nav>

        {/* Zone 3: Single Primary Action + Mobile Menu Trigger */}
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() => handleNav('cart')}
            className="inline-flex items-center gap-2 px-4 py-2 text-sm font-medium bg-[#5C1222] text-[#FAF7F2] rounded-md hover:bg-[#460C18] transition-colors whitespace-nowrap shrink-0 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-[#B5882B]"
          >
            <ShoppingBag className="w-4 h-4" />
            <span>Cart</span>
            <span className="tabular-nums font-mono text-xs bg-[#FAF7F2]/15 px-1.5 py-0.5 rounded">
              {cartCount}
            </span>
          </button>

          <button
            type="button"
            onClick={() => setMobileMenuOpen((prev) => !prev)}
            className="lg:hidden p-2 text-[#1E1612] hover:bg-[#EFE8DC] rounded-md"
            aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {/* Mobile Navigation Drawer */}
      {mobileMenuOpen && (
        <div className="lg:hidden border-t border-[#E6DCCB] bg-[#FAF7F2] px-4 py-4 space-y-1">
          {(
            [
              ['home', 'Home'],
              ['collections', 'Collections'],
              ['ai-assistant', 'AI Assistant'],
              ['quiz', 'Jewelry Quiz (10% Off)'],
              ['wishlist', `Wishlist (${wishlistCount})`],
              ...(user
                ? ([['dashboard', 'User Dashboard']] as [AppView, string][])
                : ([
                    ['login', 'Login'],
                    ['register', 'Register'],
                  ] as [AppView, string][])),
            ] as [AppView, string][]
          ).map(([view, label]) => (
            <button
              key={view}
              type="button"
              onClick={() => handleNav(view)}
              className={`block w-full text-left px-3 py-2.5 rounded-md text-sm font-medium ${
                currentView === view
                  ? 'bg-[#5C1222]/10 text-[#5C1222]'
                  : 'text-[#1E1612] hover:bg-[#EFE8DC]'
              }`}
            >
              {label}
            </button>
          ))}
        </div>
      )}
    </header>
  );
}
