import { useCallback, useEffect, useState } from 'react';
import { Moon, ShoppingBag, Sun, User as UserIcon } from 'lucide-react';
import { AdminOrdersPage } from './components/AdminOrdersPage';
import { AdminProductsPage } from './components/AdminProductsPage';
import { AuthFormPage, ProfilePage } from './components/AuthPages';
import { CartDrawer } from './components/CartDrawer';
import { MultiStepCheckout } from './components/MultiStepCheckout';
import { OrderConfirmationPage } from './components/OrderConfirmationPage';
import { OrderHistoryPage } from './components/OrderHistoryPage';
import { ProductDetailPage } from './components/ProductDetailPage';
import { StorefrontHomepage, type HealthResponse } from './components/StorefrontHomepage';
import { type OrderConfirmationData } from './components/StripePaymentForm';
import { MOCK_PRODUCTS } from './data/mockProducts';
import { fetchCurrentUser } from './services/authService';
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
import { ThemeProvider, useTheme } from './theme/ThemeProvider';
import { getRouteSeo, updatePageSeo } from './utils/seo';
import type { AuthUser } from './types/auth';
import type { CartItem, Product } from './types/product';

function getSlugFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/products\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getCheckoutFromHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#/checkout';
}

function getOrderNumberFromHash(): string | null {
  if (typeof window === 'undefined') return null;
  const match = window.location.hash.match(/^#\/order-confirmation\/([^/]+)$/);
  return match ? decodeURIComponent(match[1]) : null;
}

function getAuthRouteFromHash(): 'login' | 'signup' | 'profile' | null {
  if (typeof window === 'undefined') return null;
  if (window.location.hash === '#/login') return 'login';
  if (window.location.hash === '#/signup') return 'signup';
  if (window.location.hash === '#/profile') return 'profile';
  return null;
}

function getOrdersFromHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#/orders';
}

function getAdminOrdersFromHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#/admin/orders';
}

function getAdminProductsFromHash(): boolean {
  if (typeof window === 'undefined') return false;
  return window.location.hash === '#/admin/products';
}

function AppContent() {
  const { theme, toggleTheme } = useTheme();
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  const [products, setProducts] = useState<Product[]>(MOCK_PRODUCTS);
  const [productsLoading, setProductsLoading] = useState<boolean>(false);
  const [productsError, setProductsError] = useState<string | null>(null);
  const [selectedSlug, setSelectedSlug] = useState<string | null>(getSlugFromHash);
  const [isCheckout, setIsCheckout] = useState<boolean>(getCheckoutFromHash);
  const [confirmationOrderNumber, setConfirmationOrderNumber] = useState<string | null>(
    getOrderNumberFromHash
  );
  const [confirmedOrder, setConfirmedOrder] = useState<OrderConfirmationData | null>(null);
  const [confirmationLoading, setConfirmationLoading] = useState<boolean>(false);
  const [confirmationError, setConfirmationError] = useState<string | null>(null);
  const [activeProduct, setActiveProduct] = useState<Product | null>(null);
  const [pdpLoading, setPdpLoading] = useState<boolean>(false);
  const [pdpError, setPdpError] = useState<string | null>(null);
  const [cart, setCart] = useState<CartItem[]>(loadGuestCart);
  const [promoCode, setPromoCode] = useState<string | null>(loadGuestPromo);
  const [cartOpen, setCartOpen] = useState<boolean>(false);
  const [cartSyncing, setCartSyncing] = useState<boolean>(false);
  const [cartSyncError, setCartSyncError] = useState<string | null>(null);
  const [currentUser, setCurrentUser] = useState<AuthUser | null>(null);
  const [postAuthRedirectCheckout, setPostAuthRedirectCheckout] = useState<boolean>(false);
  const [authRoute, setAuthRoute] = useState<'login' | 'signup' | 'profile' | null>(
    getAuthRouteFromHash
  );
  const [isOrdersRoute, setIsOrdersRoute] = useState<boolean>(getOrdersFromHash);
  const [isAdminOrdersRoute, setIsAdminOrdersRoute] = useState<boolean>(getAdminOrdersFromHash);
  const [isAdminProductsRoute, setIsAdminProductsRoute] = useState<boolean>(
    getAdminProductsFromHash
  );

  useEffect(() => {
    saveGuestCart(cart);
  }, [cart]);

  useEffect(() => {
    saveGuestPromo(promoCode);
  }, [promoCode]);

  useEffect(() => {
    updatePageSeo(
      getRouteSeo({
        authRoute,
        isAdminProductsRoute,
        isAdminOrdersRoute,
        isOrdersRoute,
        confirmationOrderNumber,
        isCheckout,
        selectedSlug,
        activeProduct,
      })
    );
  }, [
    authRoute,
    isAdminProductsRoute,
    isAdminOrdersRoute,
    isOrdersRoute,
    confirmationOrderNumber,
    isCheckout,
    selectedSlug,
    activeProduct,
  ]);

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
    let cancelled = false;
    fetchCurrentUser()
      .then((user) => {
        if (!cancelled) setCurrentUser(user);
      })
      .catch(() => {
        if (!cancelled) setCurrentUser(null);
      });
    return () => {
      cancelled = true;
    };
  }, []);

  useEffect(() => {
    const onHashChange = () => {
      setSelectedSlug(getSlugFromHash());
      setIsCheckout(getCheckoutFromHash());
      setConfirmationOrderNumber(getOrderNumberFromHash());
      setAuthRoute(getAuthRouteFromHash());
      setIsOrdersRoute(getOrdersFromHash());
      setIsAdminOrdersRoute(getAdminOrdersFromHash());
      setIsAdminProductsRoute(getAdminProductsFromHash());
    };
    window.addEventListener('hashchange', onHashChange);
    return () => window.removeEventListener('hashchange', onHashChange);
  }, []);

  const fetchConfirmation = useCallback(async (orderNumber: string) => {
    setConfirmationLoading(true);
    setConfirmationError(null);
    try {
      const res = await fetch(`/api/orders/${encodeURIComponent(orderNumber)}`);
      if (!res.ok) throw new Error('Order confirmation not found');
      const data = (await res.json()) as OrderConfirmationData;
      setConfirmedOrder(data);
    } catch (err) {
      setConfirmationError(err instanceof Error ? err.message : 'Unable to load order');
    } finally {
      setConfirmationLoading(false);
    }
  }, []);

  useEffect(() => {
    if (!confirmationOrderNumber) return;
    if (confirmedOrder && confirmedOrder.orderNumber === confirmationOrderNumber) return;
    void fetchConfirmation(confirmationOrderNumber);
  }, [confirmationOrderNumber, confirmedOrder, fetchConfirmation]);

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

  const fetchProducts = useCallback(async () => {
    setProductsLoading(true);
    setProductsError(null);
    try {
      const res = await fetch('/api/products');
      if (res.ok) {
        const data = (await res.json()) as Product[];
        if (Array.isArray(data) && data.length > 0) {
          setProducts(data);
        }
      }
    } catch {
      // Keep fallback catalog when backend is offline in unit tests
    } finally {
      setProductsLoading(false);
    }
  }, []);

  useEffect(() => {
    void fetchProducts();
  }, [fetchProducts]);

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
    setIsCheckout(false);
    setConfirmationOrderNumber(null);
  };

  const openCheckout = () => {
    setCartOpen(false);
    if (!currentUser) {
      setPostAuthRedirectCheckout(true);
      navigateAuth('login');
      return;
    }
    window.location.hash = '#/checkout';
    setIsCheckout(true);
    setSelectedSlug(null);
    setConfirmationOrderNumber(null);
  };

  const handlePaymentSuccess = useCallback((order: OrderConfirmationData) => {
    setConfirmedOrder(order);
    setCart([]);
    setPromoCode(null);
    syncIfLoggedIn([], null);
    window.location.hash = `#/order-confirmation/${encodeURIComponent(order.orderNumber)}`;
    setIsCheckout(false);
    setConfirmationOrderNumber(order.orderNumber);
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    const params = new URLSearchParams(window.location.search);
    const checkoutStatus = params.get('checkout');
    const sessionId = params.get('session_id');
    const orderNumber = params.get('order_number');
    if (checkoutStatus === 'success' && sessionId && orderNumber) {
      let cancelled = false;
      setConfirmationLoading(true);
      setConfirmationError(null);
      fetch(
        `/api/payments/verify-session?sessionId=${encodeURIComponent(sessionId)}&orderNumber=${encodeURIComponent(orderNumber)}`
      )
        .then(async (res) => {
          if (!res.ok) {
            throw new Error('Unable to verify Stripe payment session.');
          }
          return (await res.json()) as OrderConfirmationData;
        })
        .then((order) => {
          if (!cancelled) {
            window.history.replaceState({}, '', `${window.location.pathname}#/order-confirmation/${encodeURIComponent(order.orderNumber)}`);
            handlePaymentSuccess(order);
          }
        })
        .catch((err) => {
          if (!cancelled) {
            setConfirmationError(
              err instanceof Error ? err.message : 'Unable to verify payment.'
            );
          }
        })
        .finally(() => {
          if (!cancelled) setConfirmationLoading(false);
        });
      return () => {
        cancelled = true;
      };
    }
  }, [handlePaymentSuccess]);

  const backToCatalog = () => {
    window.location.hash = '';
    setSelectedSlug(null);
    setIsCheckout(false);
    setConfirmationOrderNumber(null);
    setAuthRoute(null);
    setIsOrdersRoute(false);
    setIsAdminOrdersRoute(false);
    setIsAdminProductsRoute(false);
  };

  const navigateAuth = (route: 'login' | 'signup' | 'profile') => {
    window.location.hash = `#/${route}`;
    setSelectedSlug(null);
    setIsCheckout(false);
    setConfirmationOrderNumber(null);
    setIsOrdersRoute(false);
    setIsAdminOrdersRoute(false);
    setIsAdminProductsRoute(false);
    setAuthRoute(route);
  };

  const navigateOrders = () => {
    window.location.hash = '#/orders';
    setSelectedSlug(null);
    setIsCheckout(false);
    setConfirmationOrderNumber(null);
    setAuthRoute(null);
    setIsAdminOrdersRoute(false);
    setIsAdminProductsRoute(false);
    setIsOrdersRoute(true);
  };

  const navigateAdminOrders = () => {
    window.location.hash = '#/admin/orders';
    setSelectedSlug(null);
    setIsCheckout(false);
    setConfirmationOrderNumber(null);
    setAuthRoute(null);
    setIsOrdersRoute(false);
    setIsAdminProductsRoute(false);
    setIsAdminOrdersRoute(true);
  };

  const navigateAdminProducts = () => {
    window.location.hash = '#/admin/products';
    setSelectedSlug(null);
    setIsCheckout(false);
    setConfirmationOrderNumber(null);
    setAuthRoute(null);
    setIsOrdersRoute(false);
    setIsAdminOrdersRoute(false);
    setIsAdminProductsRoute(true);
  };

  const handleAuthSuccess = (user: AuthUser) => {
    setCurrentUser(user);
    if (postAuthRedirectCheckout) {
      setPostAuthRedirectCheckout(false);
      window.location.hash = '#/checkout';
      setAuthRoute(null);
      setSelectedSlug(null);
      setConfirmationOrderNumber(null);
      setIsOrdersRoute(false);
      setIsAdminOrdersRoute(false);
      setIsAdminProductsRoute(false);
      setIsCheckout(true);
      return;
    }
    backToCatalog();
  };

  const handleLoggedOut = () => {
    setCurrentUser(null);
    backToCatalog();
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

  return (
    <div className="app-shell">
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>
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
            {(
              [
                ['collections', 'Collections'],
                ['new-arrivals', 'New Arrivals'],
                ['about', 'About'],
              ] as const
            ).map(([sectionId, label]) => (
              <a
                key={sectionId}
                href={`#${sectionId}`}
                onClick={(e) => {
                  e.preventDefault();
                  backToCatalog();
                  window.requestAnimationFrame(() => {
                    document
                      .getElementById(sectionId)
                      ?.scrollIntoView({ behavior: 'smooth' });
                  });
                }}
              >
                {label}
              </a>
            ))}
          </nav>
          <div className="header-actions">
            {currentUser ? (
              <div className="header-auth-links">
                {currentUser.role?.toUpperCase() === 'ADMIN' && (
                  <>
                    <button
                      type="button"
                      className="btn-link"
                      aria-current={isAdminProductsRoute ? 'page' : undefined}
                      onClick={navigateAdminProducts}
                    >
                      Admin Products
                    </button>
                    <button
                      type="button"
                      className="btn-link"
                      aria-current={isAdminOrdersRoute ? 'page' : undefined}
                      onClick={navigateAdminOrders}
                    >
                      Admin Orders
                    </button>
                  </>
                )}
                <button
                  type="button"
                  className="btn-link"
                  aria-current={isOrdersRoute ? 'page' : undefined}
                  onClick={navigateOrders}
                >
                  My Orders
                </button>
                <button
                  type="button"
                  className="header-user-btn"
                  data-testid="header-user-name"
                  onClick={() => navigateAuth('profile')}
                >
                  <UserIcon size={15} />
                  <span>{currentUser.fullName}</span>
                </button>
              </div>
            ) : (
              <div className="header-auth-links">
                <button
                  type="button"
                  className="btn-link"
                  onClick={() => navigateAuth('login')}
                >
                  Sign In
                </button>
                <button
                  type="button"
                  className="btn-secondary header-signup-btn"
                  onClick={() => navigateAuth('signup')}
                >
                  Sign Up
                </button>
              </div>
            )}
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

      <main id="main-content" tabIndex={-1} className="main-content">
        {authRoute === 'login' || authRoute === 'signup' ? (
          <AuthFormPage
            mode={authRoute}
            onSuccess={handleAuthSuccess}
            onSwitchMode={(nextMode) => navigateAuth(nextMode)}
            onBackToShop={backToCatalog}
          />
        ) : authRoute === 'profile' ? (
          <ProfilePage
            user={currentUser}
            onUserUpdated={setCurrentUser}
            onLoggedOut={handleLoggedOut}
            onNavigateAuth={(nextMode) => navigateAuth(nextMode)}
            onViewOrders={navigateOrders}
            onBackToShop={backToCatalog}
          />
        ) : isAdminProductsRoute ? (
          <AdminProductsPage
            user={currentUser}
            onNavigateAuth={(nextMode) => navigateAuth(nextMode)}
            onBackToShop={backToCatalog}
            onProductsChanged={() => void fetchProducts()}
          />
        ) : isAdminOrdersRoute ? (
          <AdminOrdersPage
            user={currentUser}
            onNavigateAuth={(nextMode) => navigateAuth(nextMode)}
            onBackToShop={backToCatalog}
          />
        ) : isOrdersRoute ? (
          <OrderHistoryPage
            user={currentUser}
            onNavigateAuth={(nextMode) => navigateAuth(nextMode)}
            onShopNow={backToCatalog}
          />
        ) : confirmationOrderNumber ? (
          <OrderConfirmationPage
            order={confirmedOrder}
            loading={confirmationLoading}
            error={confirmationError}
            onRetry={() => void fetchConfirmation(confirmationOrderNumber)}
            onContinueShopping={backToCatalog}
          />
        ) : isCheckout ? (
          currentUser ? (
            <MultiStepCheckout
              items={cart}
              promoCode={promoCode}
              onPaymentSuccess={handlePaymentSuccess}
              onBackToShop={backToCatalog}
            />
          ) : (
            <div className="container checkout-page">
              <div className="catalog-empty" data-testid="checkout-auth-required">
                <p className="catalog-empty-title">Sign in required to place an order</p>
                <p className="catalog-empty-hint">
                  Please sign in or create an account so your order is saved to your Order History.
                </p>
                <div style={{ display: 'flex', gap: '0.75rem', justifyContent: 'center' }}>
                  <button
                    type="button"
                    className="btn-primary"
                    onClick={() => {
                      setPostAuthRedirectCheckout(true);
                      navigateAuth('login');
                    }}
                  >
                    Sign In
                  </button>
                  <button
                    type="button"
                    className="btn-secondary"
                    onClick={() => {
                      setPostAuthRedirectCheckout(true);
                      navigateAuth('signup');
                    }}
                  >
                    Create Account
                  </button>
                </div>
              </div>
            </div>
          )
        ) : selectedSlug ? (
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
            productsLoading={productsLoading}
            productsError={productsError}
            onRetryProducts={() => void fetchProducts()}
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
        onProceedToCheckout={openCheckout}
      />
    </div>
  );
}

export default function App() {
  return (
    <ThemeProvider>
      <AppContent />
    </ThemeProvider>
  );
}
