import { useCallback, useEffect, useState } from 'react';
import { Moon, ShoppingBag, Sun } from 'lucide-react';
import { CartDrawer } from './components/CartDrawer';
import { ProductDetailPage } from './components/ProductDetailPage';
import { StorefrontHomepage, type HealthResponse } from './components/StorefrontHomepage';
import { MOCK_PRODUCTS } from './data/mockProducts';
import {
  computeCartTotals,
  fetchServerCart,
  isAuthenticated,
  loadGuestCart,
  loadGuestPromo,
  saveGuestCart,
  saveGuestPromo,
  syncServerCart,
  validatePromoCode,
} from './services/cartStorage';
import type { CartItem, Product } from './types/product';

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

function getSlugFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/products\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(getSlugFromHash);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [pdpLoading, setPdpLoading] = useState<boolean>(false);
  const [pdpError, setPdpError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadGuestCart);
  const [promoCode, setPromoCode] = useState<string | null>(loadGuestPromo);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cartSyncing, setCartSyncing] = useState<boolean>(false);
  const [cartSyncError, setCartSyncError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('theme', theme);
  }, [theme]);

  useEffect(() => {
    saveGuestCart(cart);
  }, [cart]);

  useEffect(() => {
    saveGuestPromo(promoCode);
  }, [promoCode]);

  useEffect(() => {
    if (!isAuthenticated()) return;
    let cancelled = false;
    setCartSyncing(true);
    fetchServerCart()
      .then((serverCart) => {
        if (!cancelled && serverCart) {
          if (Array.isArray(serverCart.items) && serverCart.items.length > 0) {
            setCart(serverCart.items);
          }
          if (serverCart.promoCode !== undefined) {
            setPromoCode(serverCart.promoCode);
          }
          setCartSyncError(null);
        }
      })
      .catch(() => {
        if (!cancelled) {
          setCartSyncError('Unable to sync cart with server. Using saved local bag.');
        }
      })
      .finally(() => {
        if (!cancelled) setCartSyncing(false);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => setSelectedSlug(getSlugFromHash());
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const fetchHealth = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await fetch('/api/health');
      if (!response.ok) {
        throw new Error(`HTTP ${response.status}`);
      }
      const data = (await response.json()) as HealthResponse;
      setHealth(data);
    } catch (err) {
      setHealth(null);
      setError(err instanceof Error ? err.message : 'Unable to reach API');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchHealth();
  }, [fetchHealth]);

  useEffect(() => {
    let cancelled = false;
    fetch('/api/products')
      .then((res) => (res.ok ? (res.json() as Promise<Product[]>) : null))
      .then((data) => {
        if (!cancelled && Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      })
      .catch(() => {
        // Keep fallback catalog when backend is offline in unit tests
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const loadProductDetail = useCallback(
    async (slug: string) => {
      setPdpLoading(true);
      setPdpError(null);
      const fallback = products.find((p) => p.slug === slug) ?? null;
      try {
        const res = await fetch(`/api/products/${encodeURIComponent(slug)}`);
        if (res.ok) {
          const data = (await res.json()) as Product;
          setActiveProduct(data);
          return;
        }
        if (fallback) {
          setActiveProduct(fallback);
        } else {
          setPdpError('Product not found');
          setActiveProduct(null);
        }
      } catch {
        if (fallback) {
          setActiveProduct(fallback);
        } else {
          setPdpError('Unable to load product details');
          setActiveProduct(null);
        }
      } finally {
        setPdpLoading(false);
      }
    },
    [products]
  );

  useEffect(() => {
    if (selectedSlug) {
      void loadProductDetail(selectedSlug);
    } else {
      setActiveProduct(null);
      setPdpError(null);
    }
  }, [selectedSlug, loadProductDetail]);

  const openProduct = (slug: string) => {
    window.location.hash = `#/products/${encodeURIComponent(slug)}`;
    setSelectedSlug(slug);
  };

  const backToCatalog = () => {
    window.location.hash = '';
    setSelectedSlug(null);
  };

  const syncIfLoggedIn = (nextItems: CartItem[], nextPromo: string | null) => {
    if (!isAuthenticated()) return;
    setCartSyncing(true);
    syncServerCart({ items: nextItems, promoCode: nextPromo })
      .then(() => setCartSyncError(null))
      .catch(() => setCartSyncError('Changes saved locally; server sync will retry.'))
      .finally(() => setCartSyncing(false));
  };

  const handleAddToCart = (item: CartItem) => {
    setCart((prev) => {
      const existing = prev.find((i) => i.variantId === item.variantId);
      const next = existing
        ? prev.map((i) =>
            i.variantId === item.variantId ? { ...i, quantity: i.quantity + item.quantity } : i
          )
        : [...prev, item];
      syncIfLoggedIn(next, promoCode);
      return next;
    });
    setCartOpen(true);
  };

  const handleUpdateQuantity = (variantId: string, quantity: number) => {
    setCart((prev) => {
      const next =
        quantity <= 0
          ? prev.filter((item) => item.variantId !== variantId)
          : prev.map((item) => (item.variantId === variantId ? { ...item, quantity } : item));
      syncIfLoggedIn(next, promoCode);
      return next;
    });
  };

  const handleRemoveItem = (variantId: string) => {
    setCart((prev) => {
      const next = prev.filter((item) => item.variantId !== variantId);
      syncIfLoggedIn(next, promoCode);
      return next;
    });
  };

  const handleApplyPromo = (rawCode: string): { ok: boolean; error?: string } => {
    const { subtotal } = computeCartTotals(cart, null);
    const result = validatePromoCode(rawCode, subtotal);
    if (!result.ok) {
      return { ok: false, error: result.error };
    }
    setPromoCode(result.promo.code);
    syncIfLoggedIn(cart, result.promo.code);
    return { ok: true };
  };

  const handleRemovePromo = () => {
    setPromoCode(null);
    syncIfLoggedIn(cart, null);
  };

  const totalCartItems = cart.reduce((sum, item) => sum + item.quantity, 0);

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <a
            href="#/"
            className="brand"
            onClick={(e) => {
              e.preventDefault();
              backToCatalog();
            }}
          >
            ATELIER
          </a>
          <nav className="nav-links" aria-label="Primary navigation">
            <a
              href="#collections"
              onClick={(e) => {
                if (selectedSlug) {
                  e.preventDefault();
                  backToCatalog();
                }
              }}
            >
              Collections
            </a>
            <a href="#new-arrivals">New Arrivals</a>
            <a href="#about">About</a>
          </nav>
          <div className="header-actions">
            <button
              type="button"
              className="cart-pill"
              onClick={() => setCartOpen(true)}
              aria-label={`Shopping cart: ${totalCartItems} items`}
            >
              <ShoppingBag size={16} />
              <span>{totalCartItems}</span>
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={toggleTheme}
              aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
            >
              {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
            </button>
          </div>
        </div>
      </header>

      <main className="main-content">
        {selectedSlug ? (
          <ProductDetailPage
            product={activeProduct}
            loading={pdpLoading}
            error={pdpError}
            onRetry={() => void loadProductDetail(selectedSlug)}
            onBack={backToCatalog}
            onAddToCart={handleAddToCart}
          />
        ) : (
          <StorefrontHomepage
            products={products}
            health={health}
            healthLoading={loading}
            healthError={error}
            onRetryHealth={() => void fetchHealth()}
            onSelectProduct={openProduct}
          />
        )}
      </main>

      <footer className="site-footer">
        <div className="container">
          <span>© 2026 ATELIER — TEST-ADM-APP</span>
        </div>
      </footer>

      <CartDrawer
        isOpen={cartOpen}
        items={cart}
        promoCode={promoCode}
        syncing={cartSyncing}
        syncError={cartSyncError}
        onClose={() => setCartOpen(false)}
        onUpdateQuantity={handleUpdateQuantity}
        onRemoveItem={handleRemoveItem}
        onApplyPromo={handleApplyPromo}
        onRemovePromo={handleRemovePromo}
        onContinueShopping={backToCatalog}
      />
    </div>
  );
}
