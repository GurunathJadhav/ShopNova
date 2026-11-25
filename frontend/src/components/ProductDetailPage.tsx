import { useEffect, useMemo, useState } from 'react';
import { ArrowLeft, Check, Minus, Plus, RefreshCw, ShoppingBag, Star } from 'lucide-react';
import type { CartItem, Product, ProductVariant } from '../types/product';
import { ProductGallery } from './ProductGallery';

interface ProductDetailPageProps {
  product: Product | null;
  loading?: boolean;
  error?: string | null;
  onRetry?: () => void;
  onBack: () => void;
  onAddToCart: (item: CartItem) => void;
}

function getStockLabel(stock: number): { text: string; tone: 'success' | 'warning' | 'danger' } {
  if (stock <= 0) return { text: 'Out of Stock', tone: 'danger' };
  if (stock <= 3) return { text: `Low Stock (${stock} left)`, tone: 'warning' };
  return { text: 'In Stock', tone: 'success' };
}

export function ProductDetailPage({
  product,
  loading = false,
  error = null,
  onRetry,
  onBack,
  onAddToCart,
}: ProductDetailPageProps) {
  const [selectedColor, setSelectedColor] = useState<string>('');
  const [selectedSize, setSelectedSize] = useState<string>('');
  const [activeImage, setActiveImage] = useState<string>('');
  const [quantity, setQuantity] = useState<number>(1);
  const [showAllReviews, setShowAllReviews] = useState<boolean>(false);
  const [addedFeedback, setAddedFeedback] = useState<boolean>(false);

  useEffect(() => {
    if (!product) return;
    const firstVariant = product.variants[0];
    setSelectedColor(firstVariant?.color ?? '');
    setSelectedSize(firstVariant?.size ?? '');
    setActiveImage(firstVariant?.imageUrl ?? product.images[0] ?? '');
    setQuantity(1);
    setShowAllReviews(false);
    setAddedFeedback(false);
  }, [product]);

  const colors = useMemo(() => {
    if (!product) return [];
    const seen = new Map<string, string>();
    for (const v of product.variants) {
      if (!seen.has(v.color)) seen.set(v.color, v.colorHex);
    }
    return Array.from(seen.entries()).map(([name, hex]) => ({ name, hex }));
  }, [product]);

  const sizes = useMemo(() => {
    if (!product) return [];
    return Array.from(new Set(product.variants.map((v) => v.size)));
  }, [product]);

  const activeVariant: ProductVariant | undefined = useMemo(() => {
    if (!product) return undefined;
    return (
      product.variants.find((v) => v.color === selectedColor && v.size === selectedSize) ??
      product.variants.find((v) => v.color === selectedColor) ??
      product.variants[0]
    );
  }, [product, selectedColor, selectedSize]);

  const handleSelectColor = (color: string) => {
    setSelectedColor(color);
    if (!product) return;
    const match =
      product.variants.find((v) => v.color === color && v.size === selectedSize) ??
      product.variants.find((v) => v.color === color);
    if (match) {
      setSelectedSize(match.size);
      setActiveImage(match.imageUrl);
      setQuantity(1);
    }
  };

  const handleSelectSize = (size: string) => {
    setSelectedSize(size);
    if (!product) return;
    const match =
      product.variants.find((v) => v.color === selectedColor && v.size === size) ??
      product.variants.find((v) => v.size === size);
    if (match) {
      setSelectedColor(match.color);
      setActiveImage(match.imageUrl);
      setQuantity(1);
    }
  };

  if (loading) {
    return (
      <section className="container pdp-state-card" aria-busy="true" aria-label="Loading product">
        <div className="pdp-skeleton-grid">
          <div className="skeleton-box skeleton-tall" />
          <div className="skeleton-col">
            <div className="skeleton-box skeleton-line-lg" />
            <div className="skeleton-box skeleton-line-md" />
            <div className="skeleton-box skeleton-line-sm" />
          </div>
        </div>
      </section>
    );
  }

  if (error || !product) {
    return (
      <section className="container pdp-state-card" role="alert">
        <h2>Unable to load product</h2>
        <p className="status-meta">{error ?? 'The requested product could not be found.'}</p>
        <div className="pdp-state-actions">
          <button type="button" className="btn-secondary" onClick={onBack}>
            <ArrowLeft size={16} />
            Back to Storefront
          </button>
          {onRetry && (
            <button type="button" className="btn-primary" onClick={onRetry}>
              <RefreshCw size={16} />
              Retry
            </button>
          )}
        </div>
      </section>
    );
  }

  const displayPrice = activeVariant?.price ?? product.basePrice;
  const stockCount = activeVariant?.stock ?? 0;
  const stockBadge = getStockLabel(stockCount);
  const allImages = activeVariant?.imageUrl
    ? [activeVariant.imageUrl, ...product.images]
    : product.images;

  const sortedReviews = [...product.reviews].sort((a, b) => b.date.localeCompare(a.date));
  const avgRating =
    sortedReviews.length > 0
      ? sortedReviews.reduce((sum, r) => sum + r.rating, 0) / sortedReviews.length
      : 0;
  const visibleReviews = showAllReviews ? sortedReviews : sortedReviews.slice(0, 3);

  const handleAdd = () => {
    if (!activeVariant || stockCount <= 0) return;
    onAddToCart({
      productId: product.id,
      slug: product.slug,
      name: product.name,
      variantId: activeVariant.id,
      size: activeVariant.size,
      color: activeVariant.color,
      price: displayPrice,
      quantity,
      imageUrl: activeImage || activeVariant.imageUrl,
    });
    setAddedFeedback(true);
    window.setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="container pdp-page">
      <nav className="pdp-breadcrumb" aria-label="Breadcrumb">
        <button type="button" className="btn-link" onClick={onBack}>
          <ArrowLeft size={16} />
          Back to Catalog
        </button>
        <span aria-hidden="true">/</span>
        <span>{product.category}</span>
        <span aria-hidden="true">/</span>
        <span className="breadcrumb-current">{product.name}</span>
      </nav>

      <div className="pdp-layout">
        <ProductGallery
          productName={product.name}
          images={allImages}
          activeImage={activeImage}
          onSelectImage={setActiveImage}
        />

        <div className="pdp-info">
          <div className="pdp-header-row">
            <span className="eyebrow">{product.category}</span>
            <span className={`badge badge-${stockBadge.tone}`} data-testid="stock-badge">
              {stockBadge.text}
            </span>
          </div>

          <h1 className="pdp-title">{product.name}</h1>

          <div className="pdp-price-rating">
            <span className="pdp-price" data-testid="pdp-price">
              ${displayPrice.toFixed(2)}
            </span>
            {sortedReviews.length > 0 && (
              <a href="#reviews-section" className="pdp-rating-pill">
                <Star size={15} fill="currentColor" aria-hidden="true" />
                <span>{avgRating.toFixed(1)}</span>
                <span className="text-muted">({sortedReviews.length} reviews)</span>
              </a>
            )}
          </div>

          <p className="pdp-description">{product.description}</p>

          {colors.length > 0 && (
            <div className="pdp-option-group">
              <div className="pdp-option-label">
                Color: <strong>{selectedColor}</strong>
              </div>
              <div className="pdp-swatch-row" role="radiogroup" aria-label="Color">
                {colors.map((c) => {
                  const isSelected = c.name === selectedColor;
                  return (
                    <button
                      key={c.name}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      aria-label={`Color ${c.name}`}
                      className={`pdp-color-btn${isSelected ? ' is-selected' : ''}`}
                      onClick={() => handleSelectColor(c.name)}
                    >
                      <span
                        className="pdp-color-dot"
                        style={{ backgroundColor: c.hex }}
                        aria-hidden="true"
                      />
                      <span>{c.name}</span>
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          {sizes.length > 0 && (
            <div className="pdp-option-group">
              <div className="pdp-option-label">
                Size: <strong>{selectedSize}</strong>
              </div>
              <div className="pdp-size-row" role="radiogroup" aria-label="Size">
                {sizes.map((size) => {
                  const isSelected = size === selectedSize;
                  const variantForSize = product.variants.find(
                    (v) => v.color === selectedColor && v.size === size
                  );
                  const unavailable = !variantForSize || variantForSize.stock <= 0;
                  return (
                    <button
                      key={size}
                      type="button"
                      role="radio"
                      aria-checked={isSelected}
                      className={`pdp-size-btn${isSelected ? ' is-selected' : ''}${
                        unavailable ? ' is-oos' : ''
                      }`}
                      onClick={() => handleSelectSize(size)}
                    >
                      {size}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <div className="pdp-purchase-row">
            <div className="qty-stepper" aria-label="Quantity">
              <button
                type="button"
                className="qty-btn"
                aria-label="Decrease quantity"
                disabled={quantity <= 1 || stockCount <= 0}
                onClick={() => setQuantity((q) => Math.max(1, q - 1))}
              >
                <Minus size={15} />
              </button>
              <span className="qty-value" data-testid="pdp-quantity">
                {quantity}
              </span>
              <button
                type="button"
                className="qty-btn"
                aria-label="Increase quantity"
                disabled={stockCount <= 0 || quantity >= stockCount}
                onClick={() => setQuantity((q) => Math.min(stockCount, q + 1))}
              >
                <Plus size={15} />
              </button>
            </div>

            <button
              type="button"
              className="btn-primary pdp-add-btn"
              disabled={stockCount <= 0}
              onClick={handleAdd}
            >
              {addedFeedback ? (
                <>
                  <Check size={18} />
                  Added to Cart
                </>
              ) : (
                <>
                  <ShoppingBag size={18} />
                  {stockCount <= 0 ? 'Out of Stock' : 'Add to Cart'}
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      <section id="reviews-section" className="pdp-reviews" aria-labelledby="reviews-heading">
        <div className="pdp-reviews-header">
          <div>
            <h2 id="reviews-heading">Customer Reviews</h2>
            {sortedReviews.length > 0 ? (
              <p className="status-meta" data-testid="reviews-summary">
                <strong>{avgRating.toFixed(1)}</strong> out of 5 · {sortedReviews.length} reviews
              </p>
            ) : (
              <p className="status-meta">No reviews yet for this item.</p>
            )}
          </div>

          {sortedReviews.length > 3 && (
            <button
              type="button"
              className="btn-secondary"
              onClick={() => setShowAllReviews((prev) => !prev)}
            >
              {showAllReviews ? 'Show Less' : `View All (${sortedReviews.length})`}
            </button>
          )}
        </div>

        {visibleReviews.length > 0 && (
          <div className="pdp-reviews-grid">
            {visibleReviews.map((review) => (
              <article key={review.id} className="review-card">
                <div className="review-card-top">
                  <span className="review-stars" aria-label={`${review.rating} out of 5 stars`}>
                    {'★'.repeat(review.rating)}
                    {'☆'.repeat(5 - review.rating)}
                  </span>
                  <span className="review-date">{review.date}</span>
                </div>
                <h3>{review.title}</h3>
                <p>{review.comment}</p>
                <div className="review-author">
                  <span>{review.author}</span>
                  {review.verifiedPurchase && <span className="verified-tag">Verified</span>}
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
