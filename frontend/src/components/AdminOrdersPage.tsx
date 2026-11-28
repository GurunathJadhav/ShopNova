import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  MapPin,
  Package,
  RefreshCw,
  Search,
  ShieldAlert,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { OrderConfirmationData } from './StripePaymentForm';

interface AdminOrdersPageProps {
  user: AuthUser | null;
  onNavigateAuth: (mode: 'login' | 'signup') => void;
  onBackToShop: () => void;
}

interface AdminOrdersPageResponse {
  content: OrderConfirmationData[];
  page: number;
  size: number;
  totalElements: number;
  totalPages: number;
}

const STATUS_FILTERS = [
  { key: 'ALL', label: 'All' },
  { key: 'PENDING', label: 'Pending' },
  { key: 'PAID', label: 'Paid' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
  { key: 'CANCELLED', label: 'Cancelled' },
] as const;

const EDITABLE_STATUSES = [
  'PENDING',
  'PAID',
  'PROCESSING',
  'SHIPPED',
  'DELIVERED',
  'CANCELLED',
] as const;

function getStatusBadgeClass(status: string): string {
  const normalized = status.toUpperCase();
  if (normalized === 'DELIVERED' || normalized === 'PAID') return 'badge badge-success';
  if (normalized === 'SHIPPED' || normalized === 'PROCESSING' || normalized === 'PENDING') {
    return 'badge badge-warning';
  }
  if (normalized === 'CANCELLED') return 'badge badge-danger';
  return 'badge';
}

function formatDate(isoDate?: string): string {
  if (!isoDate) return 'Recent';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Recent';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function AdminOrdersPage({ user, onNavigateAuth, onBackToShop }: AdminOrdersPageProps) {
  const [orders, setOrders] = useState<OrderConfirmationData[]>([]);
  const [statusFilter, setStatusFilter] = useState<string>('ALL');
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [page, setPage] = useState<number>(0);
  const [totalPages, setTotalPages] = useState<number>(1);
  const [totalElements, setTotalElements] = useState<number>(0);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);

  const [selectedOrder, setSelectedOrder] = useState<OrderConfirmationData | null>(null);
  const [draftStatus, setDraftStatus] = useState<string>('PAID');
  const [savingStatus, setSavingStatus] = useState<boolean>(false);
  const [saveError, setSaveError] = useState<string | null>(null);
  const [saveSuccess, setSaveSuccess] = useState<string | null>(null);

  const isAdmin = user?.role?.toUpperCase() === 'ADMIN';

  const fetchAdminOrders = useCallback(async () => {
    if (!isAdmin) return;
    setLoading(true);
    setError(null);
    try {
      const params = new URLSearchParams({
        status: statusFilter,
        page: String(page),
        size: '10',
      });
      if (searchQuery.trim()) {
        params.set('q', searchQuery.trim());
      }
      const res = await fetch(`/api/admin/orders?${params.toString()}`, {
        credentials: 'include',
      });
      if (!res.ok) {
        throw new Error('Unable to load orders.');
      }
      const data = (await res.json()) as AdminOrdersPageResponse;
      setOrders(Array.isArray(data.content) ? data.content : []);
      setTotalPages(Math.max(1, data.totalPages || 1));
      setTotalElements(data.totalElements ?? 0);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load orders.');
    } finally {
      setLoading(false);
    }
  }, [isAdmin, page, searchQuery, statusFilter]);

  useEffect(() => {
    void fetchAdminOrders();
  }, [fetchAdminOrders]);

  const openDetail = (order: OrderConfirmationData) => {
    setSelectedOrder(order);
    setDraftStatus(order.status.toUpperCase());
    setSaveError(null);
    setSaveSuccess(null);
  };

  const handleSaveStatus = async () => {
    if (!selectedOrder) return;
    setSavingStatus(true);
    setSaveError(null);
    setSaveSuccess(null);
    try {
      const res = await fetch(
        `/api/admin/orders/${encodeURIComponent(selectedOrder.orderNumber)}/status`,
        {
          method: 'PATCH',
          headers: { 'Content-Type': 'application/json' },
          credentials: 'include',
          body: JSON.stringify({ status: draftStatus }),
        }
      );
      if (!res.ok) {
        throw new Error('Failed to update order status.');
      }
      const updated = (await res.json()) as OrderConfirmationData;
      setSelectedOrder(updated);
      setOrders((prev) =>
        prev.map((o) => (o.orderNumber === updated.orderNumber ? updated : o))
      );
      setSaveSuccess(`Order status updated to ${updated.status}.`);
    } catch (err) {
      setSaveError(err instanceof Error ? err.message : 'Failed to update order status.');
    } finally {
      setSavingStatus(false);
    }
  };

  if (!user) {
    return (
      <div className="container orders-page">
        <div className="catalog-empty" data-testid="admin-orders-unauthenticated">
          <p className="catalog-empty-title">Admin sign in required</p>
          <p className="catalog-empty-hint">Sign in with an administrator account to manage orders.</p>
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
        <div className="catalog-empty" data-testid="admin-orders-forbidden">
          <div className="cart-empty-icon">
            <ShieldAlert size={26} />
          </div>
          <p className="catalog-empty-title">Admin access required</p>
          <p className="catalog-empty-hint">
            Your account does not have permission to view the admin order management dashboard.
          </p>
          <button type="button" className="btn-primary" onClick={onBackToShop}>
            Back to Storefront
          </button>
        </div>
      </div>
    );
  }

  if (selectedOrder) {
    return (
      <div className="container orders-page" data-testid="admin-order-detail">
        <button
          type="button"
          className="btn-link checkout-back-btn"
          onClick={() => setSelectedOrder(null)}
        >
          <ArrowLeft size={16} />
          Back to Order Management
        </button>

        <div className="orders-detail-card">
          <div className="orders-detail-header">
            <div>
              <span className="eyebrow">Admin · Order Detail</span>
              <h1 className="checkout-title">{selectedOrder.orderNumber}</h1>
              <p className="orders-meta-text">
                Placed {formatDate(selectedOrder.createdAt)} · Customer: {selectedOrder.customerEmail}
              </p>
            </div>
            <span className={getStatusBadgeClass(selectedOrder.status)} data-testid="admin-detail-status">
              {selectedOrder.status}
            </span>
          </div>

          <section className="admin-status-panel" aria-label="Update order status">
            <div className="admin-status-controls">
              <label className="checkout-field admin-status-select-field">
                <span>Fulfillment Status</span>
                <select
                  aria-label="Order status"
                  value={draftStatus}
                  onChange={(e) => setDraftStatus(e.target.value)}
                >
                  {EDITABLE_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>
              <button
                type="button"
                className="btn-primary"
                disabled={savingStatus}
                onClick={() => void handleSaveStatus()}
              >
                {savingStatus ? 'Saving...' : 'Save Status'}
              </button>
            </div>

            {saveError && (
              <div className="checkout-error" role="alert">
                {saveError}
              </div>
            )}
            {saveSuccess && (
              <div className="auth-success-banner" role="status">
                <CheckCircle2 size={16} />
                <span>{saveSuccess}</span>
              </div>
            )}
          </section>

          <div className="orders-detail-grid">
            <section className="orders-items-section">
              <h2 className="orders-section-heading">Items ({selectedOrder.items.length})</h2>
              <div className="orders-items-list">
                {selectedOrder.items.map((item, idx) => (
                  <div key={`${item.productName}-${idx}`} className="orders-item-row">
                    <div>
                      <p className="orders-item-name">{item.productName}</p>
                      <p className="orders-item-meta">
                        {item.variantInfo ? `${item.variantInfo} · ` : ''}
                        Qty: {item.quantity} × ₹{item.unitPrice.toFixed(2)}
                      </p>
                    </div>
                    <span className="orders-item-total">
                      ₹{(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <aside className="orders-summary-aside">
              <div className="orders-info-box">
                <h2 className="orders-section-heading">
                  <MapPin size={15} /> Customer & Shipping
                </h2>
                <p className="orders-address-text">{selectedOrder.customerEmail}</p>
                <p className="orders-address-text" style={{ marginTop: '0.35rem' }}>
                  {selectedOrder.shippingAddress}
                </p>
              </div>

              <div className="orders-info-box">
                <h2 className="orders-section-heading">Payment Details</h2>
                <div className="orders-totals-list">
                  <div className="orders-total-row">
                    <span>Subtotal</span>
                    <span>₹{selectedOrder.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="orders-total-row">
                    <span>Shipping</span>
                    <span>
                      {selectedOrder.shippingCost === 0
                        ? 'Free'
                        : `₹${selectedOrder.shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div className="orders-total-row is-discount">
                      <span>Discount</span>
                      <span>-₹{selectedOrder.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="orders-total-row is-grand">
                    <span>Total</span>
                    <span>₹{selectedOrder.totalAmount.toFixed(2)}</span>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="container orders-page" data-testid="admin-orders-page">
      <button type="button" className="btn-link checkout-back-btn" onClick={onBackToShop}>
        <ArrowLeft size={16} />
        Back to Storefront
      </button>

      <div className="orders-header-row">
        <div>
          <span className="eyebrow">Admin Dashboard</span>
          <h1 className="checkout-title">Order Management</h1>
        </div>
        <span className="orders-meta-text">{totalElements} total orders</span>
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-box">
          <Search size={16} className="admin-search-icon" aria-hidden="true" />
          <input
            type="search"
            aria-label="Search orders"
            placeholder="Search by order # or customer email..."
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(0);
            }}
          />
        </div>

        <div className="admin-filter-pills" role="group" aria-label="Filter by order status">
          {STATUS_FILTERS.map((filter) => (
            <button
              key={filter.key}
              type="button"
              className={`filter-pill ${statusFilter === filter.key ? 'is-active' : ''}`}
              onClick={() => {
                setStatusFilter(filter.key);
                setPage(0);
              }}
            >
              {filter.label}
            </button>
          ))}
        </div>
      </div>

      {loading ? (
        <div className="orders-skeleton-list" aria-busy="true" aria-label="Loading orders">
          <div className="skeleton-box orders-skeleton-card" />
          <div className="skeleton-box orders-skeleton-card" />
        </div>
      ) : error ? (
        <div className="catalog-empty" role="alert" data-testid="admin-orders-error">
          <p className="catalog-empty-title">Couldn&apos;t load orders</p>
          <p className="catalog-empty-hint">{error}</p>
          <button type="button" className="btn-primary" onClick={() => void fetchAdminOrders()}>
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="catalog-empty" data-testid="admin-orders-empty">
          <p className="catalog-empty-title">No matching orders</p>
          <p className="catalog-empty-hint">
            Try clearing your search or selecting a different status filter.
          </p>
          <button
            type="button"
            className="btn-secondary"
            onClick={() => {
              setStatusFilter('ALL');
              setSearchQuery('');
              setPage(0);
            }}
          >
            Reset Filters
          </button>
        </div>
      ) : (
        <>
          <div className="orders-list" data-testid="admin-orders-list">
            {orders.map((order) => {
              const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
              return (
                <button
                  key={order.orderNumber}
                  type="button"
                  className="orders-card"
                  data-testid={`admin-order-row-${order.orderNumber}`}
                  onClick={() => openDetail(order)}
                >
                  <div className="orders-card-main">
                    <div className="orders-card-icon">
                      <Package size={20} />
                    </div>
                    <div>
                      <div className="orders-card-top">
                        <span className="orders-card-number">{order.orderNumber}</span>
                        <span className={getStatusBadgeClass(order.status)}>{order.status}</span>
                      </div>
                      <p className="orders-meta-text">
                        {order.customerEmail} · {formatDate(order.createdAt)} · {totalUnits}{' '}
                        {totalUnits === 1 ? 'item' : 'items'}
                      </p>
                    </div>
                  </div>
                  <div className="orders-card-right">
                    <span className="orders-card-total">₹{order.totalAmount.toFixed(2)}</span>
                    <span className="orders-card-cta">Manage →</span>
                  </div>
                </button>
              );
            })}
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
    </div>
  );
}
