import { useCallback, useEffect, useState } from 'react';
import {
  ArrowLeft,
  CheckCircle2,
  Clock,
  MapPin,
  Package,
  RefreshCw,
  ShoppingBag,
  Truck,
  XCircle,
} from 'lucide-react';
import type { AuthUser } from '../types/auth';
import type { OrderConfirmationData } from './StripePaymentForm';

interface OrderHistoryPageProps {
  user: AuthUser | null;
  onNavigateAuth: (mode: 'login' | 'signup') => void;
  onShopNow: () => void;
}

const STATUS_TIMELINE = [
  { key: 'PAID', label: 'Order Placed' },
  { key: 'PROCESSING', label: 'Processing' },
  { key: 'SHIPPED', label: 'Shipped' },
  { key: 'DELIVERED', label: 'Delivered' },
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

function getTimelineIndex(status: string): number {
  const normalized = status.toUpperCase();
  if (normalized === 'PENDING' || normalized === 'PAID') return 0;
  if (normalized === 'PROCESSING') return 1;
  if (normalized === 'SHIPPED') return 2;
  if (normalized === 'DELIVERED') return 3;
  return -1;
}

function formatOrderDate(isoDate?: string): string {
  if (!isoDate) return 'Recent';
  const parsed = new Date(isoDate);
  if (Number.isNaN(parsed.getTime())) return 'Recent';
  return parsed.toLocaleDateString('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

export function OrderHistoryPage({ user, onNavigateAuth, onShopNow }: OrderHistoryPageProps) {
  const [orders, setOrders] = useState<OrderConfirmationData[]>([]);
  const [loading, setLoading] = useState<boolean>(false);
  const [error, setError] = useState<string | null>(null);
  const [selectedOrder, setSelectedOrder] = useState<OrderConfirmationData | null>(null);

  const fetchOrders = useCallback(async () => {
    if (!user) return;
    setLoading(true);
    setError(null);
    try {
      const res = await fetch('/api/orders/my', { credentials: 'include' });
      if (!res.ok) {
        throw new Error('Unable to load your order history.');
      }
      const data = (await res.json()) as OrderConfirmationData[];
      setOrders(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to load your order history.');
    } finally {
      setLoading(false);
    }
  }, [user]);

  useEffect(() => {
    void fetchOrders();
  }, [fetchOrders]);

  if (!user) {
    return (
      <div className="container orders-page">
        <div className="catalog-empty" data-testid="orders-unauthenticated">
          <p className="catalog-empty-title">Sign in to view your orders</p>
          <p className="catalog-empty-hint">
            Track your past purchases, shipping status, and itemized receipts.
          </p>
          <div className="auth-empty-actions">
            <button type="button" className="btn-primary" onClick={() => onNavigateAuth('login')}>
              Sign In
            </button>
            <button
              type="button"
              className="btn-secondary"
              onClick={() => onNavigateAuth('signup')}
            >
              Create Account
            </button>
          </div>
        </div>
      </div>
    );
  }

  if (selectedOrder) {
    const isCancelled = selectedOrder.status.toUpperCase() === 'CANCELLED';
    const currentStep = getTimelineIndex(selectedOrder.status);

    return (
      <div className="container orders-page" data-testid="order-detail-view">
        <button
          type="button"
          className="btn-link checkout-back-btn"
          onClick={() => setSelectedOrder(null)}
        >
          <ArrowLeft size={16} />
          Back to My Orders
        </button>

        <div className="orders-detail-card">
          <div className="orders-detail-header">
            <div>
              <span className="eyebrow">Order Details</span>
              <h1 className="checkout-title">{selectedOrder.orderNumber}</h1>
              <p className="orders-meta-text">
                Placed on {formatOrderDate(selectedOrder.createdAt)} · {selectedOrder.customerEmail}
              </p>
            </div>
            <span className={getStatusBadgeClass(selectedOrder.status)} data-testid="detail-status">
              {selectedOrder.status}
            </span>
          </div>

          <section className="orders-timeline-section" aria-label="Order status timeline">
            <h2 className="orders-section-heading">Status Timeline</h2>
            {isCancelled ? (
              <div className="orders-cancelled-banner" role="status">
                <XCircle size={18} />
                <span>This order was cancelled. Contact support if you have questions.</span>
              </div>
            ) : (
              <ol className="orders-timeline" data-testid="order-status-timeline">
                {STATUS_TIMELINE.map((step, index) => {
                  const completed = index <= currentStep;
                  const active = index === currentStep;
                  return (
                    <li
                      key={step.key}
                      className={`orders-timeline-step ${completed ? 'is-completed' : ''} ${
                        active ? 'is-active' : ''
                      }`}
                    >
                      <span className="orders-timeline-dot" aria-hidden="true">
                        {completed ? <CheckCircle2 size={16} /> : <Clock size={16} />}
                      </span>
                      <span className="orders-timeline-label">{step.label}</span>
                    </li>
                  );
                })}
              </ol>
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
                        Qty: {item.quantity} × ${item.unitPrice.toFixed(2)}
                      </p>
                    </div>
                    <span className="orders-item-total">
                      ${(item.unitPrice * item.quantity).toFixed(2)}
                    </span>
                  </div>
                ))}
              </div>
            </section>

            <aside className="orders-summary-aside">
              <div className="orders-info-box">
                <h2 className="orders-section-heading">
                  <MapPin size={15} /> Shipping Address
                </h2>
                <p className="orders-address-text">{selectedOrder.shippingAddress}</p>
              </div>

              <div className="orders-info-box">
                <h2 className="orders-section-heading">
                  <Truck size={15} /> Payment Summary
                </h2>
                <div className="orders-totals-list">
                  <div className="orders-total-row">
                    <span>Subtotal</span>
                    <span>${selectedOrder.subtotal.toFixed(2)}</span>
                  </div>
                  <div className="orders-total-row">
                    <span>Shipping</span>
                    <span>
                      {selectedOrder.shippingCost === 0
                        ? 'Free'
                        : `$${selectedOrder.shippingCost.toFixed(2)}`}
                    </span>
                  </div>
                  {selectedOrder.discountAmount > 0 && (
                    <div className="orders-total-row is-discount">
                      <span>Discount</span>
                      <span>-${selectedOrder.discountAmount.toFixed(2)}</span>
                    </div>
                  )}
                  <div className="orders-total-row is-grand">
                    <span>Total</span>
                    <span>${selectedOrder.totalAmount.toFixed(2)}</span>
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
    <div className="container orders-page" data-testid="orders-history-page">
      <button type="button" className="btn-link checkout-back-btn" onClick={onShopNow}>
        <ArrowLeft size={16} />
        Back to Storefront
      </button>

      <div className="orders-header-row">
        <div>
          <span className="eyebrow">Account</span>
          <h1 className="checkout-title">My Orders</h1>
        </div>
      </div>

      {loading ? (
        <div className="orders-skeleton-list" aria-busy="true" aria-label="Loading orders">
          <div className="skeleton-box orders-skeleton-card" />
          <div className="skeleton-box orders-skeleton-card" />
        </div>
      ) : error ? (
        <div className="catalog-empty" role="alert" data-testid="orders-error-state">
          <p className="catalog-empty-title">Couldn&apos;t load your orders</p>
          <p className="catalog-empty-hint">{error}</p>
          <button type="button" className="btn-primary" onClick={() => void fetchOrders()}>
            <RefreshCw size={15} />
            Try Again
          </button>
        </div>
      ) : orders.length === 0 ? (
        <div className="catalog-empty" data-testid="orders-empty-state">
          <div className="cart-empty-icon">
            <ShoppingBag size={26} />
          </div>
          <p className="catalog-empty-title">You haven&apos;t placed any orders yet</p>
          <p className="catalog-empty-hint">
            Once you complete a purchase, your order details and tracking timeline will appear here.
          </p>
          <button type="button" className="btn-primary" onClick={onShopNow}>
            Shop Now
          </button>
        </div>
      ) : (
        <div className="orders-list" data-testid="orders-list">
          {orders.map((order) => {
            const totalUnits = order.items.reduce((sum, item) => sum + item.quantity, 0);
            return (
              <button
                key={order.orderNumber}
                type="button"
                className="orders-card"
                data-testid={`order-card-${order.orderNumber}`}
                onClick={() => setSelectedOrder(order)}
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
                      {formatOrderDate(order.createdAt)} · {totalUnits}{' '}
                      {totalUnits === 1 ? 'item' : 'items'}
                    </p>
                  </div>
                </div>
                <div className="orders-card-right">
                  <span className="orders-card-total">${order.totalAmount.toFixed(2)}</span>
                  <span className="orders-card-cta">View Details →</span>
                </div>
              </button>
            );
          })}
        </div>
      )}
    </div>
  );
}
