import { useEffect, useMemo, useState } from 'react';
import { ArrowRight, ArrowUpDown, RefreshCw, Search, SearchX, ShoppingBag, X } from 'lucide-react';
import type { Product } from '../types/product';
import { CatalogSkeletonGrid, EmptyState, ErrorState } from './ui/StateFeedback';

export type SortOption = 'featured' | 'newest' | 'price-asc' | 'price-desc';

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
  productsLoading?: boolean;
  productsError?: string | null;
  onRetryProducts?: () => void;
  health: HealthResponse | null;
  healthLoading: boolean;
  healthError: string | null;
  onRetryHealth: () => void;
  onSelectProduct: (slug: string) => void;
}

export function StorefrontHomepage({
  products,
  productsLoading = false,
  productsError = null,
  onRetryProducts,
  health,
  healthLoading,
  healthError,
  onRetryHealth,
  onSelectProduct,
}: StorefrontHomepageProps) {
  const [selectedCategory, setSelectedCategory] = useState<string>('All');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [debouncedQuery, setDebouncedQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<SortOption>('featured');

  useEffect(() => {
    const timer = window.setTimeout(() => {
      setDebouncedQuery(searchQuery.trim());
    }, 300);
    return () => window.clearTimeout(timer);
  }, [searchQuery]);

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
    const normalizedQuery = debouncedQuery.toLowerCase();
    const filtered = products.filter((product) => {
      const matchesCategory =
        selectedCategory === 'All' || product.category === selectedCategory;
      if (!matchesCategory) return false;
      if (!normalizedQuery) return true;
      return (
        product.name.toLowerCase().includes(normalizedQuery) ||
        product.description.toLowerCase().includes(normalizedQuery)
      );
    });

    if (sortBy === 'price-asc') {
      return [...filtered].sort((a, b) => a.basePrice - b.basePrice);
    }
    if (sortBy === 'price-desc') {
      return [...filtered].sort((a, b) => b.basePrice - a.basePrice);
    }
    if (sortBy === 'newest') {
      return [...filtered].reverse();
    }
    return filtered;
  }, [products, selectedCategory, debouncedQuery, sortBy]);

  const handleClearFilters = () => {
    setSearchQuery('');
    setDebouncedQuery('');
    setSelectedCategory('All');
    setSortBy('featured');
  };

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

      <section
        id="new-arrivals"
        className="collections-section"
        aria-labelledby="featured-collections-heading"
      >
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

        <div className="catalog-controls">
          <div className="catalog-search">
            <Search size={16} className="catalog-search-icon" aria-hidden="true" />
            <input
              type="search"
              className="catalog-search-input"
              aria-label="Search products"
              placeholder="Search products by name or description..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searchQuery && (
              <button
                type="button"
                className="catalog-search-clear"
                aria-label="Clear search"
                onClick={() => {
                  setSearchQuery('');
                  setDebouncedQuery('');
                }}
              >
                <X size={14} />
              </button>
            )}
          </div>

          <div className="catalog-sort">
            <ArrowUpDown size={15} className="catalog-sort-icon" aria-hidden="true" />
            <select
              className="catalog-sort-select"
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as SortOption)}
            >
              <option value="featured">Featured</option>
              <option value="newest">Newest</option>
              <option value="price-asc">Price: Low to High</option>
              <option value="price-desc">Price: High to Low</option>
            </select>
          </div>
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

        {productsLoading ? (
          <CatalogSkeletonGrid count={3} />
        ) : productsError && products.length === 0 ? (
          <ErrorState
            title="Couldn't load products"
            message={productsError}
            onRetry={onRetryProducts}
            testId="catalog-error"
          />
        ) : filteredProducts.length === 0 ? (
          <EmptyState
            icon={<SearchX size={24} />}
            title={
              debouncedQuery
                ? `No products match "${debouncedQuery}"${selectedCategory !== 'All' ? ` in ${selectedCategory}` : ''}.`
                : `No pieces found in ${selectedCategory}.`
            }
            description="Try adjusting your search or clearing filters to explore all pieces."
            actionLabel="Clear Filters"
            onAction={handleClearFilters}
            testId="catalog-empty"
          />
        ) : (
          <div className="grid-3">
            {filteredProducts.map((product) => (
              <article key={product.id} style={{ display: 'contents' }}>
                <button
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
                    <span className="product-card-price">₹{product.basePrice.toFixed(2)}</span>
                  </div>
                </button>
              </article>
            ))}
          </div>
        )}
      </section>

      <section id="about" className="collections-section" aria-labelledby="about-heading">
        <div className="catalog-header">
          <h2 id="about-heading">About ATELIER</h2>
          <span className="status-meta">Modern wardrobe essentials</span>
        </div>
        <div className="checkout-card">
          <p className="status-meta">
            ATELIER designs small-batch outerwear, tailored trousers, fine knitwear, and
            everyday leather goods crafted from European flax linen, Italian merino wool, and
            vegetable-tanned hides. Every piece is made for longevity, clean proportions, and
            effortless layering across seasons.
          </p>
        </div>
      </section>
    </div>
  );
}
