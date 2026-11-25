import { useMemo, useState } from 'react';
import { ArrowRight, RefreshCw, ShoppingBag } from 'lucide-react';
import type { Product } from '../types/product';

export interface HealthResponse {
  status: string;
  service: string;
  database?: string;
}

interface FeaturedCollection {
  id: string;
  title: string;
  subtitle: string;
  category: string;
  accentLabel: string;
}

const FEATURED_COLLECTIONS: FeaturedCollection[] = [
  {
    id: 'col-outerwear',
    title: 'Outerwear Edit',
    subtitle: 'Double-faced Italian wool coats built for crisp mornings.',
    category: 'Outerwear',
    accentLabel: 'Winter Capsule',
  },
  {
    id: 'col-shirts',
    title: 'Tailored & Linen',
    subtitle: 'Breathable European flax overshirts for effortless layering.',
    category: 'Shirts',
    accentLabel: 'Core Staples',
  },
  {
    id: 'col-trousers',
    title: 'Architectural Trousers',
    subtitle: 'High-waisted pleated silhouettes in worsted wool.',
    category: 'Trousers',
    accentLabel: 'Studio Tailoring',
  },
];

interface StorefrontHomepageProps {
  products: Product[];
  health: HealthResponse | null;
  healthLoading: boolean;
  healthError: string | null;
  onRetryHealth: () => void;
  onSelectProduct: (slug: string) => void;
}

export function StorefrontHomepage({
  products,
  health,
  healthLoading,
  healthError,
  onRetryHealth,
  onSelectProduct,
}: StorefrontHomepageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');

  const categories = useMemo(() => {
    const counts = new Map<string, number>();
    for (const product of products) {
      counts.set(product.category, (counts.get(product.category) ?? 0) + 1);
    }
    return [
      { name: 'All', count: products.length },
      ...Array.from(counts.entries()).map(([name, count]) => ({ name, count })),
    ];
  }, [products]);

  const filteredProducts = useMemo(() => {
    if (selectedCategory === 'All') return products;
    return products.filter((product) => product.category === selectedCategory);
  }, [products, selectedCategory]);

  const handleSelectCollection = (category: string) => {
    setSelectedCategory(category);
    const el = document.getElementById('collections');
    if (el && typeof el.scrollIntoView === 'function') {
      el.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

  return (
    <div className="container homepage-stack">
      <section className="hero" aria-labelledby="hero-heading">
        <div>
          <span className="eyebrow">Autumn / Winter 2026</span>
          <h1 id="hero-heading" className="hero-title">
            Curated Essentials for Modern Living
          </h1>
          <p className="hero-subtitle">
            Minimalist silhouettes crafted with enduring materials. Explore our latest capsule
            below.
          </p>
          <div className="hero-cta-row">
            <a href="#collections" className="btn-primary">
              <ShoppingBag size={18} />
              Explore Collection
            </a>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => handleSelectCollection('Outerwear')}
            >
              Shop Outerwear
              <ArrowRight size={15} />
            </button>
          </div>
        </div>

        <aside className="status-card" aria-label="Backend API health status">
          <div className="status-header">
            <span className="status-label">API &amp; Database Health</span>
            {healthLoading ? (
              <span className="badge badge-warning">Checking...</span>
            ) : healthError ? (
              <span className="badge badge-danger">Offline</span>
            ) : (
              <span className="badge badge-success">{health?.status ?? 'UP'}</span>
            )}
          </div>

          {healthLoading && (
            <p className="status-meta">Connecting to Spring Boot backend via /api/health...</p>
          )}

          {!healthLoading && healthError && (
            <div>
              <p className="status-meta">Backend unreachable ({healthError}).</p>
              <button
                type="button"
                className="btn-secondary"
                style={{ marginTop: '0.75rem' }}
                onClick={onRetryHealth}
              >
                <RefreshCw size={14} />
                Retry Connection
              </button>
            </div>
          )}

          {!healthLoading && !healthError && health && (
            <div>
              <p className="status-meta">Service: {health.service}</p>
              <p className="status-meta">Database: {health.database ?? 'UP'}</p>
            </div>
          )}
        </aside>
      </section>

      <section className="collections-section" aria-labelledby="featured-collections-heading">
        <div className="catalog-header">
          <h2 id="featured-collections-heading">Featured Collections</h2>
          <span className="status-meta">{FEATURED_COLLECTIONS.length} curated edits</span>
        </div>
        <div className="collections-grid">
          {FEATURED_COLLECTIONS.map((collection) => {
            const previewProduct = products.find((p) => p.category === collection.category);
            return (
              <button
                key={collection.id}
                type="button"
                className="collection-card"
                onClick={() => handleSelectCollection(collection.category)}
                data-testid={`collection-card-${collection.category.toLowerCase()}`}
              >
                {previewProduct?.images[0] && (
                  <div className="collection-card-media">
                    <img src={previewProduct.images[0]} alt={collection.title} />
                  </div>
                )}
                <div className="collection-card-body">
                  <span className="eyebrow">{collection.accentLabel}</span>
                  <h3>{collection.title}</h3>
                  <p>{collection.subtitle}</p>
                  <span className="collection-card-link">
                    Shop {collection.category} <ArrowRight size={14} />
                  </span>
                </div>
              </button>
            );
          })}
        </div>
      </section>

      <section id="collections" className="catalog-section" aria-labelledby="catalog-heading">
        <div className="catalog-header">
          <h2 id="catalog-heading">Featured Pieces</h2>
          <span className="status-meta" data-testid="catalog-count">
            {filteredProducts.length} {filteredProducts.length === 1 ? 'item' : 'items'}
          </span>
        </div>

        <nav className="category-nav" aria-label="Product categories">
          {categories.map((cat) => {
            const isActive = selectedCategory === cat.name;
            return (
              <button
                key={cat.name}
                type="button"
                className={`category-pill ${isActive ? 'is-active' : ''}`}
                aria-pressed={isActive}
                onClick={() => setSelectedCategory(cat.name)}
              >
                <span>{cat.name}</span>
                <span className="category-pill-count">{cat.count}</span>
              </button>
            );
          })}
        </nav>

        {filteredProducts.length === 0 ? (
          <div className="catalog-empty" data-testid="catalog-empty">
            <p className="status-meta">No pieces found in {selectedCategory}.</p>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setSelectedCategory('All')}
            >
              Show All Pieces
            </button>
          </div>
        ) : (
          <div className="grid-3">
            {filteredProducts.map((product) => (
              <button
                key={product.id}
                type="button"
                className="product-card"
                onClick={() => onSelectProduct(product.slug)}
              >
                <div className="product-card-img">
                  <img src={product.images[0]} alt={product.name} />
                </div>
                <div className="product-card-body">
                  <span className="eyebrow">{product.category}</span>
                  <h3>{product.name}</h3>
                  <span className="product-card-price">${product.basePrice.toFixed(2)}</span>
                </div>
              </button>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
