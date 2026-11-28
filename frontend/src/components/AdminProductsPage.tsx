import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  Check,
  ChevronLeft,
  ChevronRight,
  Edit3,
  PackagePlus,
  Plus,
  RefreshCw,
  Search,
  ShieldAlert,
  Trash2,
  X,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { Product } from '../types/product';
import { Modal } from './ui/Modal';

interface AdminProductsPageProps {
  user: AuthUser | null;
  onNavigateAuth: (mode: 'login' | 'signup') => void;
  onBackToShop: () => void;
  onProductsChanged?: () => void;
}

interface AdminProductsPageResponse {
  content: Product[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

interface VariantDraft {
  id?: string;
  size: string;
  color: string;
  colorHex: string;
  price: string;
  stock: string;
  imageUrl: string;
}

interface ProductFormDraft {
  name: string;
  category: string;
  basePrice: string;
  description: string;
  imagesText: string;
  variants: VariantDraft[];
}

const SORT_OPTIONS = [
  { value: 'name_asc', label: 'Name (A–Z)' },
  { value: 'name_desc', label: 'Name (Z–A)' },
  { value: 'price_asc', label: 'Price: Low to High' },
  { value: 'price_desc', label: 'Price: High to Low' },
  { value: 'stock_asc', label: 'Stock: Low to High' },
  { value: 'newest', label: 'Newest First' },
] as const;

function createEmptyVariant(basePrice = '120'): VariantDraft {
  return {
    size: 'M',
    color: 'Black',
    colorHex: '#111827',
    price: basePrice,
    stock: '10',
    imageUrl: '',
  };
}

function createEmptyForm(): ProductFormDraft {
  return {
    name: '',
    category: 'Outerwear',
    basePrice: '120',
    description: '',
    imagesText: '',
    variants: [createEmptyVariant('120')],
  };
}

function productToForm(product: Product): ProductFormDraft {
  return {
    name: product.name,
    category: product.category,
    basePrice: String(product.basePrice),
    description: product.description || '',
    imagesText: product.images.join('\n'),
    variants:
      product.variants.length > 0
        ? product.variants.map((v) => ({
            id: v.id,
            size: v.size,
            color: v.color,
            colorHex: v.colorHex || '#111827',
            price: String(v.price),
            stock: String(v.stock),
            imageUrl: v.imageUrl || '',
          }))
        : [createEmptyVariant(String(product.basePrice))],
  };
}

function getStockBadgeClass(totalStock: number): string {
  if (totalStock <= 0) return 'badge badge-danger';
  if (totalStock <= 5) return 'badge badge-warning';
  return 'badge badge-success';
}

export function AdminProductsPage({
  user,
  onNavigateAuth,
  onBackToShop,
  onProductsChanged,
}: AdminProductsPageProps) {
  const [products, setProducts] = useState<Product[]>([]);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [sortBy, setSortBy] = useState<string>('name_asc');
  const [page, setPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [formOpen, setFormOpen] = useState<boolean>(false);
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [formDraft, setFormDraft] = useState<ProductFormDraft>(createEmptyForm);
  const [formError, setFormError] = useState<string | null>(null);
  const [savingForm, setSavingForm] = useState<boolean>(false);

  const [deleteTarget, setDeleteTarget] = useState<Product | null>(null);
  const [deleting, setDeleting] = useState<boolean>(false);

  const [editingStockKey, setEditingStockKey] = useState<string | null>(null);
  const [stockDraftValue, setStockDraftValue] = useState<string>('0');
  const [savingStock, setSavingStock] = useState<boolean>(false);
  const [feedbackBanner, setFeedbackBanner] = useState<string | null>(null);

  const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

  const fetchAdminProducts = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        sort: sortBy,
        page: String(page),
        size: '10',
      });
      if (searchQuery.trim()) {
        params.set('q', searchQuery.trim());
      }
      const res = await fetch(`/api/admin/products?${params.toString()}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Unable to load products.');
      }
      const data = (await res.json()) as AdminProductsPageResponse;
      setProducts(Array.isArray(data.content) ? data.content : []);
      setTotalPages(Math.max(1, data.totalPages || 1));
      setTotalElements(data.totalElements ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load products.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page, searchQuery, sortBy]);

  useEffect(() => {
    void fetchAdminProducts();
  }, [fetchAdminProducts]);

  const openCreateModal = () => {
    setEditingProduct(null);
    setFormDraft(createEmptyForm());
    setFormError(null);
    setFormOpen(true);
  };

  const openEditModal = (product: Product) => {
    setEditingProduct(product);
    setFormDraft(productToForm(product));
    setFormError(null);
    setFormOpen(true);
  };

  const handleVariantChange = (index: number, field: keyof VariantDraft, value: string) => {
    setFormDraft((prev) => ({
      ...prev,
      variants: prev.variants.map((v, i) => (i === index ? { ...v, [field]: value } : v)),
    }));
  };

  const handleAddVariant = () => {
    setFormDraft((prev) => ({
      ...prev,
      variants: [...prev.variants, createEmptyVariant(prev.basePrice || '120')],
    }));
  };

  const handleRemoveVariant = (index: number) => {
    setFormDraft((prev) => ({
      ...prev,
      variants: prev.variants.filter((_, i) => i !== index),
    }));
  };

  const handleSaveProduct = async (e: React.FormEvent) => {
    e.preventDefault();
    if (savingForm) return;

    const name = formDraft.name.trim();
    const category = formDraft.category.trim();
    const basePrice = Number(formDraft.basePrice);

    if (!name) {
      setFormError('Product name is required.');
      return;
    }
    if (!category) {
      setFormError('Category is required.');
      return;
    }
    if (!Number.isFinite(basePrice) || basePrice < 0) {
      setFormError('Base price must be zero or greater.');
      return;
    }
    if (formDraft.variants.length === 0) {
      setFormError('At least one variant is required.');
      return;
    }

    const parsedVariants = [];
    for (const v of formDraft.variants) {
      if (!v.size.trim() || !v.color.trim()) {
        setFormError('Each variant must have a size and color.');
        return;
      }
      const vPrice = Number(v.price);
      const vStock = Number(v.stock);
      if (!Number.isFinite(vPrice) || vPrice < 0) {
        setFormError('Variant price must be zero or greater.');
        return;
      }
      if (!Number.isInteger(vStock) || vStock < 0) {
        setFormError('Variant stock must be a non-negative whole number.');
        return;
      }
      parsedVariants.push({
        id: v.id,
        size: v.size.trim(),
        color: v.color.trim(),
        colorHex: v.colorHex.trim() || '#111827',
        price: vPrice,
        stock: vStock,
        imageUrl: v.imageUrl.trim(),
      });
    }

    const images = formDraft.imagesText
      .split(/[\n,]+/)
      .map((s) => s.trim())
      .filter(Boolean);

    setSavingForm(true);
    setFormError(null);
    try {
      const url = editingProduct
        ? `/api/admin/products/${encodeURIComponent(editingProduct.id)}`
        : '/api/admin/products';
      const method = editingProduct ? 'PUT' : 'POST';

      const res = await fetch(url, {
        method,
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          name,
          category,
          basePrice,
          description: formDraft.description.trim(),
          images,
          variants: parsedVariants,
        }),
      });

      if (!res.ok) {
        const errBody = (await res.json().catch(() => null)) as { message?: string } | null;
        throw new Error(errBody?.message || 'Failed to save product.');
      }

      const saved = (await res.json()) as Product;
      setFormOpen(false);
      setFeedbackBanner(
        editingProduct ? `Updated "${saved.name}".` : `Created "${saved.name}".`
      );
      await fetchAdminProducts();
      onProductsChanged?.();
    } catch (err) {
      setFormError(err instanceof Error ? err.message : 'Failed to save product.');
    } finally {
      setSavingForm(false);
    }
  };

  const handleSaveStock = async (productId: string, variantId: string) => {
    const parsedStock = Number(stockDraftValue);
    if (!Number.isInteger(parsedStock) || parsedStock < 0) {
      setError('Stock must be a non-negative whole number.');
      return;
    }

    setSavingStock(true);
    setError(null);
    try {
      const res = await fetch(
        `/api/admin/products/${encodeURIComponent(productId)}/variants/${encodeURIComponent(variantId)}/stock`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ stock: parsedStock }),
        }
      );
      if (!res.ok) {
        throw new Error('Failed to update variant stock.');
      }
      const updated = (await res.json()) as Product;
      setProducts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      setEditingStockKey(null);
      setFeedbackBanner(`Updated inventory for "${updated.name}".`);
      onProductsChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to update variant stock.');
    } finally {
      setSavingStock(false);
    }
  };

  const handleConfirmDelete = async () => {
    if (!deleteTarget || deleting) return;
    setDeleting(true);
    setError(null);
    try {
      const res = await fetch(`/api/admin/products/${encodeURIComponent(deleteTarget.id)}`, {
        method: 'DELETE',
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Failed to delete product.');
      }
      const deletedName = deleteTarget.name;
      setDeleteTarget(null);
      setFeedbackBanner(`Deleted "${deletedName}".`);
      await fetchAdminProducts();
      onProductsChanged?.();
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Failed to delete product.');
    } finally {
      setDeleting(false);
    }
  };

  if (!user) {
    return (
      <div className="container orders-page">
        <div className="catalog-empty" data-testid="admin-products-unauthenticated">
          <p className="catalog-empty-title">Admin sign in required</p>
          <p className="catalog-empty-hint">
            Sign in with an administrator account to manage products and inventory.
          </p>
          <div className="auth-empty-actions">
            <button type="button" className="btn-primary" onClick={() => onNavigateAuth('login')}>
              Sign In
            </button>
            <button type="button" className="btn-secondary" onClick={onBackToShop}>
              Back to Storefront
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (!isAdmin) {
    return (
      <div className="container orders-page">
        <div className="catalog-empty" data-testid="admin-products-forbidden">
          <div className="cart-empty-icon">
            <ShieldAlert size={26} />
          </div>
          <p className="catalog-empty-title">Admin access required</p>
          <p className="catalog-empty-hint">
            Your account does not have permission to view the admin product catalog.
          </p>
          <button type="button" className="btn-primary" onClick={onBackToShop}>
            Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container orders-page" data-testid="admin-products-page">
      <button type="button" className="btn-link checkout-back-btn" onClick={onBackToShop}>
        <ArrowLeft size={16} />
        Back to Storefront
      </button>

      <div className="orders-header-row">
        <div>
          <span className="eyebrow">Admin Dashboard</span>
          <h1 className="checkout-title">Product &amp; Inventory Management</h1>
        </div>
        <div className="admin-header-actions">
          <span className="orders-meta-text">{totalElements} total products</span>
          <button
            type="button"
            className="btn-primary"
            data-testid="admin-create-product-btn"
            onClick={openCreateModal}
          >
            <PackagePlus size={16} />
            Create Product
          </button>
        </div>
      </div>

      {feedbackBanner && (
        <div className="auth-success-banner admin-feedback-banner" role="status">
          <span>{feedbackBanner}</span>
          <button
            type="button"
            className="btn-link"
            aria-label="Dismiss notification"
            onClick={() => setFeedbackBanner(null)}
          >
            <X size={14} />
          </button>
        </div>
      )}

      <div className="admin-toolbar">
        <div className="admin-toolbar-row">
          <div className="admin-search-box admin-search-grow">
            <Search size={16} className="admin-search-icon" aria-hidden="true" />
            <input
              type="search"
              aria-label="Search products"
              placeholder="Search by product name, slug, or category..."
              value={searchQuery}
              onChange={(e) => {
                setSearchQuery(e.target.value);
                setPage(0);
              }}
            />
          </div>

          <label className="admin-sort-field">
            <span className="sr-only">Sort products</span>
            <select
              aria-label="Sort products"
              value={sortBy}
              onChange={(e) => {
                setSortBy(e.target.value);
                setPage(0);
              }}
            >
              {SORT_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value}>
                  {opt.label}
                </option>
              ))}
            </select>
          </label>
        </div>
      </div>

      {loading ? (
        <div className="orders-skeleton-list" aria-busy="true" aria-label="Loading products">
          <div className="skeleton-box orders-skeleton-card" />
          <div className="skeleton-box orders-skeleton-card" />
        </div>
      ) : error ? (
        <div className="catalog-empty" role="alert" data-testid="admin-products-error">
          <p className="catalog-empty-title">Couldn&apos;t load products</p>
          <p className="catalog-empty-hint">{error}</p>
          <button type="button" className="btn-primary" onClick={() => void fetchAdminProducts()}>
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : products.length === 0 ? (
        <div className="catalog-empty" data-testid="admin-products-empty">
          <p className="catalog-empty-title">No matching products</p>
          <p className="catalog-empty-hint">
            Try clearing your search or create a new product for your catalog.
          </p>
          <div className="auth-empty-actions">
            {searchQuery && (
              <button
                type="button"
                className="btn-secondary"
                onClick={() => {
                  setSearchQuery('');
                  setPage(0);
                }}
              >
                Reset Search
              </button>
            )}
            <button type="button" className="btn-primary" onClick={openCreateModal}>
              <PackagePlus size={16} />
              Create Product
            </button>
          </div>
        </div>
      ) : (
        <>
          <div className="admin-products-table-wrap" data-testid="admin-products-table">
            <table className="admin-products-table">
              <thead>
                <tr>
                  <th scope="col">Product</th>
                  <th scope="col">Category</th>
                  <th scope="col">Base Price</th>
                  <th scope="col">Inventory &amp; Variants</th>
                  <th scope="col" className="admin-col-actions">
                    Actions
                  </th>
                </tr>
              </thead>
              <tbody>
                {products.map((product) => {
                  const totalStock = product.variants.reduce((sum, v) => sum + v.stock, 0);
                  const thumb = product.images[0] || product.variants[0]?.imageUrl || '';
                  return (
                    <tr key={product.id} data-testid={`admin-product-row-${product.id}`}>
                      <td>
                        <div className="admin-product-cell">
                          {thumb ? (
                            <img
                              src={thumb}
                              alt={product.name}
                              className="admin-product-thumb"
                            />
                          ) : (
                            <div className="admin-product-thumb admin-product-thumb-empty" aria-hidden="true">
                              {product.name.slice(0, 1).toUpperCase()}
                            </div>
                          )}
                          <div>
                            <p className="admin-product-name">{product.name}</p>
                            <p className="orders-meta-text">{product.slug}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className="badge">{product.category}</span>
                      </td>
                      <td className="admin-price-cell">${product.basePrice.toFixed(2)}</td>
                      <td>
                        <div className="admin-inventory-cell">
                          <span className={getStockBadgeClass(totalStock)}>
                            {totalStock} in stock
                          </span>
                          <div className="admin-variant-chips">
                            {product.variants.map((variant) => {
                              const key = `${product.id}:${variant.id}`;
                              const isEditingStock = editingStockKey === key;
                              return (
                                <div key={variant.id} className="admin-variant-chip">
                                  <span>
                                    {variant.size} / {variant.color}:
                                  </span>
                                  {isEditingStock ? (
                                    <span className="admin-stock-inline">
                                      <input
                                        type="number"
                                        min={0}
                                        aria-label={`Stock for ${product.name} ${variant.size} ${variant.color}`}
                                        value={stockDraftValue}
                                        onChange={(e) => setStockDraftValue(e.target.value)}
                                      />
                                      <button
                                        type="button"
                                        className="admin-icon-action is-save"
                                        aria-label="Save stock"
                                        disabled={savingStock}
                                        onClick={() => void handleSaveStock(product.id, variant.id)}
                                      >
                                        <Check size={13} />
                                      </button>
                                      <button
                                        type="button"
                                        className="admin-icon-action"
                                        aria-label="Cancel stock edit"
                                        onClick={() => setEditingStockKey(null)}
                                      >
                                        <X size={13} />
                                      </button>
                                    </span>
                                  ) : (
                                    <button
                                      type="button"
                                      className="admin-stock-trigger"
                                      data-testid={`edit-stock-${variant.id}`}
                                      title="Click to edit stock"
                                      onClick={() => {
                                        setEditingStockKey(key);
                                        setStockDraftValue(String(variant.stock));
                                      }}
                                    >
                                      <strong>{variant.stock}</strong>
                                      <Edit3 size={11} />
                                    </button>
                                  )}
                                </div>
                              );
                            })}
                          </div>
                        </div>
                      </td>
                      <td className="admin-col-actions">
                        <div className="admin-row-actions">
                          <button
                            type="button"
                            className="btn-secondary admin-btn-sm"
                            data-testid={`edit-product-${product.id}`}
                            onClick={() => openEditModal(product)}
                          >
                            <Edit3 size={14} />
                            Edit
                          </button>
                          <button
                            type="button"
                            className="btn-secondary admin-btn-sm admin-btn-danger"
                            data-testid={`delete-product-${product.id}`}
                            onClick={() => setDeleteTarget(product)}
                          >
                            <Trash2 size={14} />
                            Delete
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>

          <div className="admin-pagination">
            <button
              type="button"
              className="btn-secondary"
              disabled={page <= 0}
              onClick={() => setPage((p) => Math.max(0, p - 1))}
            >
              <ChevronLeft size={16} />
              Previous
            </button>
            <span className="orders-meta-text">
              Page {page + 1} of {totalPages}
            </span>
            <button
              type="button"
              className="btn-secondary"
              disabled={page + 1 >= totalPages}
              onClick={() => setPage((p) => p + 1)}
            >
              Next
              <ChevronRight size={16} />
            </button>
          </div>
        </>
      )}

      <Modal
        open={formOpen}
        onClose={() => !savingForm && setFormOpen(false)}
        title={editingProduct ? `Edit Product — ${editingProduct.name}` : 'Create Product'}
      >
        <form onSubmit={(e) => void handleSaveProduct(e)} className="admin-product-form">
          {formError && (
            <div className="checkout-error" role="alert">
              {formError}
            </div>
          )}

          <div className="admin-form-grid">
            <label className="checkout-field">
              <span>Product Name</span>
              <input
                type="text"
                required
                value={formDraft.name}
                onChange={(e) => setFormDraft((p) => ({ ...p, name: e.target.value }))}
                placeholder="e.g. Merino Wool Overcoat"
              />
            </label>

            <label className="checkout-field">
              <span>Category</span>
              <input
                type="text"
                required
                value={formDraft.category}
                onChange={(e) => setFormDraft((p) => ({ ...p, category: e.target.value }))}
                placeholder="e.g. Outerwear"
              />
            </label>

            <label className="checkout-field">
              <span>Base Price ($)</span>
              <input
                type="number"
                step="0.01"
                min="0"
                required
                value={formDraft.basePrice}
                onChange={(e) => setFormDraft((p) => ({ ...p, basePrice: e.target.value }))}
              />
            </label>
          </div>

          <label className="checkout-field">
            <span>Description</span>
            <textarea
              rows={3}
              value={formDraft.description}
              onChange={(e) => setFormDraft((p) => ({ ...p, description: e.target.value }))}
              placeholder="Describe materials, fit, and care details..."
            />
          </label>

          <label className="checkout-field">
            <span>Image URLs (one per line or comma-separated)</span>
            <textarea
              rows={2}
              value={formDraft.imagesText}
              onChange={(e) => setFormDraft((p) => ({ ...p, imagesText: e.target.value }))}
              placeholder="https://images.unsplash.com/..."
            />
          </label>

          <div className="admin-variants-section">
            <div className="admin-variants-header">
              <span className="admin-variants-title">Variants ({formDraft.variants.length})</span>
              <button
                type="button"
                className="btn-secondary admin-btn-sm"
                onClick={handleAddVariant}
              >
                <Plus size={14} />
                Add Variant
              </button>
            </div>

            <div className="admin-variants-list">
              {formDraft.variants.map((variant, idx) => (
                <div key={variant.id || `new-${idx}`} className="admin-variant-editor-row">
                  <label className="checkout-field">
                    <span>Size</span>
                    <input
                      type="text"
                      required
                      value={variant.size}
                      onChange={(e) => handleVariantChange(idx, 'size', e.target.value)}
                    />
                  </label>
                  <label className="checkout-field">
                    <span>Color</span>
                    <input
                      type="text"
                      required
                      value={variant.color}
                      onChange={(e) => handleVariantChange(idx, 'color', e.target.value)}
                    />
                  </label>
                  <label className="checkout-field">
                    <span>Price ($)</span>
                    <input
                      type="number"
                      step="0.01"
                      min="0"
                      required
                      value={variant.price}
                      onChange={(e) => handleVariantChange(idx, 'price', e.target.value)}
                    />
                  </label>
                  <label className="checkout-field">
                    <span>Stock</span>
                    <input
                      type="number"
                      min="0"
                      required
                      value={variant.stock}
                      onChange={(e) => handleVariantChange(idx, 'stock', e.target.value)}
                    />
                  </label>
                  {formDraft.variants.length > 1 && (
                    <button
                      type="button"
                      className="btn-secondary admin-btn-sm admin-btn-danger"
                      aria-label={`Remove variant ${idx + 1}`}
                      onClick={() => handleRemoveVariant(idx)}
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
              ))}
            </div>
          </div>

          <div className="admin-form-footer">
            <button
              type="button"
              className="btn-secondary"
              disabled={savingForm}
              onClick={() => setFormOpen(false)}
            >
              Cancel
            </button>
            <button type="submit" className="btn-primary" disabled={savingForm}>
              {savingForm ? 'Saving...' : editingProduct ? 'Save Changes' : 'Save Product'}
            </button>
          </div>
        </form>
      </Modal>

      <Modal
        open={Boolean(deleteTarget)}
        onClose={() => !deleting && setDeleteTarget(null)}
        title="Delete Product"
        footer={
          <>
            <button
              type="button"
              className="btn-secondary"
              disabled={deleting}
              onClick={() => setDeleteTarget(null)}
            >
              Cancel
            </button>
            <button
              type="button"
              className="btn-primary admin-btn-danger-solid"
              disabled={deleting}
              onClick={() => void handleConfirmDelete()}
            >
              {deleting ? 'Deleting...' : 'Confirm Delete'}
            </button>
          </>
        }
      >
        <p>
          Are you sure you want to delete <strong>{deleteTarget?.name}</strong>? This removes the
          product and all its variants from the storefront.
        </p>
      </Modal>
    </div>
  );
}
