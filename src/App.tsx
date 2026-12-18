import { useCallback, useEffect, useState } from 'react';
import { AiAssistantView } from './components/AiAssistantView.tsx';
import { AuthView } from './components/AuthView.tsx';
import { CartView } from './components/CartView.tsx';
import { CheckoutView } from './components/CheckoutView.tsx';
import { CollectionsView } from './components/CollectionsView.tsx';
import { DashboardView } from './components/DashboardView.tsx';
import { Header, type AppView } from './components/Header.tsx';
import { HomeView } from './components/HomeView.tsx';
import { ProductDetailModal } from './components/ProductDetailModal.tsx';
import { QuizView } from './components/QuizView.tsx';
import { WishlistView } from './components/WishlistView.tsx';
import { JEWELRY_CATEGORIES, PRODUCTS } from './data/catalog.ts';
import type {
  CartItem,
  Coupon,
  JewelryCategory,
  Order,
  Product,
  QuizResult,
  SystemStatus,
  UserProfile,
} from './types.ts';

export default function App() {
  const [currentView, setCurrentView] = useState<AppView>('home');
  const [selectedCategory, setSelectedCategory] = useState<JewelryCategory | 'All'>('All');
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);

  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [systemStatus, setSystemStatus] = useState<SystemStatus>({
    storageMode: 'demo-local',
    geminiConfigured: true,
    tables: [],
  });

  // Session state kept strictly in memory
  const [authToken, setAuthToken] = useState<string | null>(null);
  const [user, setUser] = useState<UserProfile | null>(null);

  // User / Guest Storefront state
  const [wishlistIds, setWishlistIds] = useState<string[]>([]);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [coupons, setCoupons] = useState<Coupon[]>([]);
  const [quizResults, setQuizResults] = useState<QuizResult[]>([]);

  useEffect(() => {
    fetch('/api/health')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data) {
          setSystemStatus({
            storageMode: data.storageMode,
            geminiConfigured: Boolean(data.geminiConfigured),
            tables: Array.isArray(data.tables) ? data.tables : [],
          });
        }
      })
      .catch(() => {});

    fetch('/api/products')
      .then((res) => (res.ok ? res.json() : null))
      .then((data) => {
        if (data?.products && Array.isArray(data.products) && data.products.length > 0) {
          setProducts(data.products);
        }
      })
      .catch(() => {});
  }, []);

  const loadDashboardData = useCallback(async (token: string) => {
    try {
      const res = await fetch('/api/dashboard', {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (!res.ok) return;
      const data = await res.json();
      setUser(data.user);
      setWishlistIds(data.wishlistIds || []);
      setCart(data.cart || []);
      setOrders(data.orders || []);
      setCoupons(data.coupons || []);
      setQuizResults(data.quizResults || []);
    } catch {
      // Ignore transient dashboard sync failure
    }
  }, []);

  const handleNavigate = (view: AppView, category?: JewelryCategory | 'All') => {
    if (category !== undefined) {
      setSelectedCategory(category);
    }
    setCurrentView(view);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleAuthSuccess = async (token: string, authenticatedUser: UserProfile) => {
    setAuthToken(token);
    setUser(authenticatedUser);

    // Sync any guest cart or wishlist selections to the signed-in account
    for (const prodId of wishlistIds) {
      await fetch('/api/wishlist', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: prodId }),
      }).catch(() => {});
    }

    for (const item of cart) {
      await fetch('/api/cart', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ productId: item.productId, quantity: item.quantity }),
      }).catch(() => {});
    }

    await loadDashboardData(token);
    handleNavigate('dashboard');
  };

  const handleLogout = () => {
    setAuthToken(null);
    setUser(null);
    setWishlistIds([]);
    setCart([]);
    setOrders([]);
    setCoupons([]);
    setQuizResults([]);
    handleNavigate('home');
  };

  const handleToggleWishlist = async (productId: string) => {
    const exists = wishlistIds.includes(productId);
    if (authToken) {
      try {
        const res = await fetch(
          exists ? `/api/wishlist/${productId}` : '/api/wishlist',
          {
            method: exists ? 'DELETE' : 'POST',
            headers: {
              'Content-Type': 'application/json',
              Authorization: `Bearer ${authToken}`,
            },
            ...(exists ? {} : { body: JSON.stringify({ productId }) }),
          }
        );
        const data = await res.json();
        if (res.ok && Array.isArray(data.wishlistIds)) {
          setWishlistIds(data.wishlistIds);
          return;
        }
      } catch {
        // Fallback to optimistic update below
      }
    }

    setWishlistIds((prev) =>
      exists ? prev.filter((id) => id !== productId) : [...prev, productId]
    );
  };

  const handleAddToCart = async (productId: string, quantity = 1) => {
    if (authToken) {
      try {
        const res = await fetch('/api/cart', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ productId, quantity }),
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.cart)) {
          setCart(data.cart);
          return;
        }
      } catch {
        // Fallback to local update
      }
    }

    setCart((prev) => {
      const existing = prev.find((i) => i.productId === productId);
      if (existing) {
        return prev.map((i) =>
          i.productId === productId
            ? { ...i, quantity: Math.min(10, i.quantity + quantity) }
            : i
        );
      }
      return [...prev, { productId, quantity, addedAt: new Date().toISOString() }];
    });
  };

  const handleUpdateCartQuantity = async (productId: string, quantity: number) => {
    if (quantity <= 0) {
      await handleRemoveFromCart(productId);
      return;
    }

    if (authToken) {
      try {
        const res = await fetch(`/api/cart/${productId}`, {
          method: 'PATCH',
          headers: {
            'Content-Type': 'application/json',
            Authorization: `Bearer ${authToken}`,
          },
          body: JSON.stringify({ quantity }),
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.cart)) {
          setCart(data.cart);
          return;
        }
      } catch {
        // Fallback
      }
    }

    setCart((prev) =>
      prev.map((i) =>
        i.productId === productId ? { ...i, quantity: Math.min(10, quantity) } : i
      )
    );
  };

  const handleRemoveFromCart = async (productId: string) => {
    if (authToken) {
      try {
        const res = await fetch(`/api/cart/${productId}`, {
          method: 'DELETE',
          headers: { Authorization: `Bearer ${authToken}` },
        });
        const data = await res.json();
        if (res.ok && Array.isArray(data.cart)) {
          setCart(data.cart);
          return;
        }
      } catch {
        // Fallback
      }
    }

    setCart((prev) => prev.filter((i) => i.productId !== productId));
  };

  const handleMoveWishlistToCart = async (productId: string) => {
    await handleAddToCart(productId, 1);
    await handleToggleWishlist(productId);
  };

  const handleQuizCompleted = (result: QuizResult, coupon: Coupon | null) => {
    setQuizResults((prev) => [result, ...prev]);
    if (coupon) {
      setCoupons((prev) => [coupon, ...prev]);
    }
  };

  const handleOrderCompleted = (order: Order) => {
    setCart([]);
    setOrders((prev) => [order, ...prev]);
    if (order.couponCode) {
      setCoupons((prev) =>
        prev.map((c) => (c.code === order.couponCode ? { ...c, isUsed: true } : c))
      );
    }
  };

  const cartCount = cart.reduce((sum, item) => sum + item.quantity, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#FAF7F2] text-[#1E1612]">
      {/* Slim Hallmarking & Demo Mode Banner */}
      <div className="bg-[#1E1612] text-[#EBDED5] text-xs py-1.5 px-4 text-center">
        <span>
          BIS 916 Hallmarked 22K Bridal Gold · Complimentary Insured Shipping Over ₹50,000 ·{' '}
          {systemStatus.storageMode === 'dynamodb'
            ? 'Connected to Amazon DynamoDB'
            : 'Local Demo Mode Active (Persistent Local Store)'}
        </span>
      </div>

      <Header
        currentView={currentView}
        onNavigate={(view) => handleNavigate(view)}
        cartCount={cartCount}
        wishlistCount={wishlistIds.length}
        user={user}
      />

      <main className="flex-1">
        {currentView === 'home' && (
          <HomeView
            products={products}
            wishlistIds={wishlistIds}
            onToggleWishlist={(id) => void handleToggleWishlist(id)}
            onAddToCart={(id) => void handleAddToCart(id, 1)}
            onViewDetails={(prod) => setSelectedProduct(prod)}
            onNavigate={handleNavigate}
          />
        )}

        {currentView === 'collections' && (
          <CollectionsView
            products={products}
            selectedCategory={selectedCategory}
            onSelectCategory={setSelectedCategory}
            wishlistIds={wishlistIds}
            onToggleWishlist={(id) => void handleToggleWishlist(id)}
            onAddToCart={(id) => void handleAddToCart(id, 1)}
            onViewDetails={(prod) => setSelectedProduct(prod)}
          />
        )}

        {currentView === 'ai-assistant' && (
          <AiAssistantView
            geminiConfigured={systemStatus.geminiConfigured}
            onAddToCart={(id) => void handleAddToCart(id, 1)}
            onViewDetails={(prod) => setSelectedProduct(prod)}
          />
        )}

        {currentView === 'quiz' && (
          <QuizView
            user={user}
            authToken={authToken}
            onQuizCompleted={handleQuizCompleted}
            onNavigate={(view) => handleNavigate(view)}
          />
        )}

        {currentView === 'wishlist' && (
          <WishlistView
            products={products}
            wishlistIds={wishlistIds}
            onRemoveFromWishlist={(id) => void handleToggleWishlist(id)}
            onMoveToCart={(id) => void handleMoveWishlistToCart(id)}
            onViewDetails={(prod) => setSelectedProduct(prod)}
            onNavigate={(view) => handleNavigate(view)}
          />
        )}

        {currentView === 'cart' && (
          <CartView
            products={products}
            cart={cart}
            onUpdateQuantity={(id, qty) => void handleUpdateCartQuantity(id, qty)}
            onRemoveItem={(id) => void handleRemoveFromCart(id)}
            onNavigate={(view) => handleNavigate(view)}
          />
        )}

        {currentView === 'checkout' && (
          <CheckoutView
            products={products}
            cart={cart}
            user={user}
            authToken={authToken}
            availableCoupons={coupons}
            onOrderCompleted={handleOrderCompleted}
            onNavigate={(view) => handleNavigate(view)}
          />
        )}

        {(currentView === 'login' || currentView === 'register') && (
          <AuthView
            mode={currentView}
            onAuthSuccess={(token, u) => void handleAuthSuccess(token, u)}
            onSwitchMode={(view) => handleNavigate(view)}
          />
        )}

        {currentView === 'dashboard' &&
          (user ? (
            <DashboardView
              user={user}
              products={products}
              wishlistIds={wishlistIds}
              cart={cart}
              orders={orders}
              coupons={coupons}
              quizResults={quizResults}
              onLogout={handleLogout}
              onMoveToCart={(id) => void handleMoveWishlistToCart(id)}
              onRemoveWishlist={(id) => void handleToggleWishlist(id)}
              onNavigate={(view) => handleNavigate(view)}
            />
          ) : (
            <AuthView
              mode="login"
              onAuthSuccess={(token, u) => void handleAuthSuccess(token, u)}
              onSwitchMode={(view) => handleNavigate(view)}
            />
          ))}
      </main>

      <footer className="border-t border-[#E6DCCB] bg-[#F3EDE2] mt-12">
        <div className="max-w-[1360px] mx-auto px-4 sm:px-6 lg:px-8 py-12 grid grid-cols-1 md:grid-cols-3 gap-8 text-sm">
          <div>
            <p className="font-display text-2xl font-semibold text-[#1E1612]">
              CS Jewellery Collections
            </p>
            <p className="mt-2 text-xs text-[#5A4A42] leading-relaxed max-w-xs">
              Traditional South Indian 22K BIS-hallmarked wedding jewelry crafted in Madurai and
              Coimbatore.
            </p>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B621B]">
              Collections
            </p>
            <div className="mt-3 grid grid-cols-2 gap-x-4 gap-y-2 text-xs text-[#4A3B34]">
              {JEWELRY_CATEGORIES.slice(0, 6).map((cat) => (
                <button
                  key={cat}
                  type="button"
                  onClick={() => handleNavigate('collections', cat)}
                  className="text-left hover:text-[#5C1222]"
                >
                  {cat}
                </button>
              ))}
            </div>
          </div>

          <div>
            <p className="text-xs font-semibold uppercase tracking-[0.14em] text-[#8B621B]">
              Bridal Concierge
            </p>
            <div className="mt-3 space-y-2 text-xs text-[#4A3B34]">
              <button
                type="button"
                onClick={() => handleNavigate('ai-assistant')}
                className="block hover:text-[#5C1222]"
              >
                AI Jewelry Assistant &amp; Visual Search
              </button>
              <button
                type="button"
                onClick={() => handleNavigate('quiz')}
                className="block hover:text-[#5C1222]"
              >
                South Indian Heritage Quiz (Earn 10% Off)
              </button>
              <button
                type="button"
                onClick={() => handleNavigate(user ? 'dashboard' : 'login')}
                className="block hover:text-[#5C1222]"
              >
                {user ? 'Personal User Dashboard' : 'Client Login & Registration'}
              </button>
            </div>
          </div>
        </div>

        <div className="border-t border-[#E6DCCB] py-4 px-4 sm:px-6 lg:px-8 max-w-[1360px] mx-auto flex flex-col sm:flex-row justify-between items-center gap-2 text-xs text-[#6B5A50]">
          <span>© {new Date().getFullYear()} CS Jewellery Collections. All rights reserved.</span>
          <span>Chennai · Madurai · Coimbatore · Hyderabad</span>
        </div>
      </footer>

      <ProductDetailModal
        product={selectedProduct}
        isWishlisted={selectedProduct ? wishlistIds.includes(selectedProduct.id) : false}
        onClose={() => setSelectedProduct(null)}
        onToggleWishlist={(id) => void handleToggleWishlist(id)}
        onAddToCart={(id, qty) => void handleAddToCart(id, qty)}
      />
    </div>
  );
}
