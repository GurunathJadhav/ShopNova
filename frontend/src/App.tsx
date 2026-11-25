import { useCallback, useEffect, useState } from 'react';
import { Moon, RefreshCw, ShoppingBag, Sun } from 'lucide-react';

interface HealthResponse {
  status: string;
  service: string;
  database?: string;
}

type Theme = 'light' | 'dark';

function getInitialTheme(): Theme {
  if (typeof window === 'undefined') return 'light';
  const stored = window.localStorage.getItem('theme');
  if (stored === 'light' || stored === 'dark') return stored;
  return window.matchMedia?.('(prefers-color-scheme: dark)').matches ? 'dark' : 'light';
}

export default function App() {
  const [theme, setTheme] = useState<Theme>(getInitialTheme);
  const [health, setHealth] = useState<HealthResponse | null>(null);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
    window.localStorage.setItem('theme', theme);
  }, [theme]);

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

  const toggleTheme = () => {
    setTheme((prev) => (prev === 'light' ? 'dark' : 'light'));
  };

  return (
    <div className="app-shell">
      <header className="site-header">
        <div className="container header-inner">
          <a href="/" className="brand">
            ATELIER
          </a>
          <nav className="nav-links" aria-label="Primary navigation">
            <a href="#collections">Collections</a>
            <a href="#new-arrivals">New Arrivals</a>
            <a href="#about">About</a>
          </nav>
          <button
            type="button"
            className="icon-btn"
            onClick={toggleTheme}
            aria-label={theme === 'light' ? 'Switch to dark mode' : 'Switch to light mode'}
          >
            {theme === 'light' ? <Moon size={18} /> : <Sun size={18} />}
          </button>
        </div>
      </header>

      <main className="main-content">
        <div className="container">
          <section className="hero" aria-labelledby="hero-heading">
            <div>
              <span className="eyebrow">Autumn / Winter 2026</span>
              <h1 id="hero-heading" className="hero-title">
                Curated Essentials for Modern Living
              </h1>
              <p className="hero-subtitle">
                Minimalist silhouettes crafted with enduring materials. Your storefront skeleton is
                live and wired to the Spring Boot API.
              </p>
              <a href="#collections" className="btn-primary">
                <ShoppingBag size={18} />
                Explore Collection
              </a>
            </div>

            <aside className="status-card" aria-label="Backend API health status">
              <div className="status-header">
                <span className="status-label">API &amp; Database Health</span>
                {loading ? (
                  <span className="badge badge-warning">Checking...</span>
                ) : error ? (
                  <span className="badge badge-danger">Offline</span>
                ) : (
                  <span className="badge badge-success">{health?.status ?? 'UP'}</span>
                )}
              </div>

              {loading && (
                <p className="status-meta">Connecting to Spring Boot backend via /api/health...</p>
              )}

              {!loading && error && (
                <div>
                  <p className="status-meta">Backend unreachable ({error}).</p>
                  <button
                    type="button"
                    className="btn-secondary"
                    style={{ marginTop: '0.75rem' }}
                    onClick={() => void fetchHealth()}
                  >
                    <RefreshCw size={14} />
                    Retry Connection
                  </button>
                </div>
              )}

              {!loading && !error && health && (
                <div>
                  <p className="status-meta">Service: {health.service}</p>
                  <p className="status-meta">Database: {health.database ?? 'UP'}</p>
                </div>
              )}
            </aside>
          </section>

          <section id="collections" className="grid-3" aria-label="Platform capabilities">
            <article className="feature-card">
              <h2>Storefront &amp; Catalog</h2>
              <p>Responsive product browsing, rich variant selection, and instant search.</p>
            </article>
            <article className="feature-card">
              <h2>Cart &amp; Checkout</h2>
              <p>Persistent shopping bag, promo codes, and Stripe test-mode payments.</p>
            </article>
            <article className="feature-card">
              <h2>Admin &amp; Inventory</h2>
              <p>Real-time product CRUD, stock tracking, and order fulfillment workflows.</p>
            </article>
          </section>
        </div>
      </main>

      <footer className="site-footer">
        <div className="container">
          <span>© 2026 ATELIER — TEST-ADM-APP</span>
        </div>
      </footer>
    </div>
  );
}
