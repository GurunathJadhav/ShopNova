import { CheckCircle2, MapPin, PackageCheck, Truck } from 'lucide-react';
import type { OrderConfirmationData } from './StripePaymentForm';

interface OrderConfirmationPageProps {
  order: OrderConfirmationData | null;
  loading?: boolean;
  error?: string | null;
  onContinueShopping: () => void;
}

export function OrderConfirmationPage({
  order,
  loading = false,
  error = null,
  onContinueShopping,
}: OrderConfirmationPageProps) {
  if (loading) {
    return (
      <div className="container confirmation-page">
        <div className="confirmation-card" role="status">
          <p className="status-meta">Loading your order confirmation...</p>
        </div>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="container confirmation-page">
        <div className="catalog-empty" role="alert">
          <p className="catalog-empty-title">{error ?? 'Order confirmation not found.'}</p>
          <p className="catalog-empty-hint">
            Return to the storefront to continue browsing our collection.
          </p>
          <button type="button" className="btn-primary" onClick={onContinueShopping}>
            Continue Shopping
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="container confirmation-page">
      <section className="confirmation-card" aria-labelledby="confirmation-heading">
        <div className="confirmation-header">
          <div className="confirmation-icon">
            <CheckCircle2 size={32} />
          </div>
          <div>
            <span className="badge badge-success">{order.status}</span>
            <h1 id="confirmation-heading" className="confirmation-title">
              Order Confirmed
            </h1>
            <p className="status-meta">
              A receipt has been prepared for <strong>{order.customerEmail}</strong>.
            </p>
          </div>
        </div>

        <div className="confirmation-meta-grid">
          <div className="confirmation-meta-box">
            <span className="status-label">
              <PackageCheck size={14} /> Order Number
            </span>
            <p className="confirmation-meta-value" data-testid="confirmation-order-number">
              {order.orderNumber}
            </p>
          </div>

          <div className="confirmation-meta-box">
            <span className="status-label">
              <Truck size={14} /> Estimated Delivery
            </span>
            <p className="confirmation-meta-value" data-testid="confirmation-estimated-delivery">
              {order.estimatedDelivery}
            </p>
          </div>

          <div className="confirmation-meta-box">
            <span className="status-label">
              <MapPin size={14} /> Shipping Address
            </span>
            <p className="confirmation-meta-value" data-testid="confirmation-shipping-address">
              {order.shippingAddress}
            </p>
          </div>
        </div>

        <div className="confirmation-items-section">
          <h2 className="checkout-section-title">Item Summary</h2>
          <ul className="confirmation-items" data-testid="confirmation-items">
            {order.items.map((item, idx) => (
              <li key={`${item.productName}-${idx}`} className="confirmation-item-row">
                <div>
                  <p className="checkout-summary-name">{item.productName}</p>
                  <p className="status-meta">
                    {item.variantInfo} × {item.quantity}
                  </p>
                </div>
                <span className="checkout-summary-price">
                  ${(item.unitPrice * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>
        </div>

        <div className="cart-summary">
          <div className="cart-summary-row">
            <span>Subtotal</span>
            <span>${order.subtotal.toFixed(2)}</span>
          </div>
          {order.discountAmount > 0 && (
            <div className="cart-summary-row is-discount">
              <span>Discount</span>
              <span>-${order.discountAmount.toFixed(2)}</span>
            </div>
          )}
          <div className="cart-summary-row">
            <span>Shipping</span>
            <span>{order.shippingCost === 0 ? 'Free' : `$${order.shippingCost.toFixed(2)}`}</span>
          </div>
          <div className="cart-summary-row is-total">
            <span>Payment Total</span>
            <span data-testid="confirmation-total">${order.totalAmount.toFixed(2)}</span>
          </div>
        </div>

        <div className="confirmation-actions">
          <button type="button" className="btn-primary" onClick={onContinueShopping}>
            Continue Shopping
          </button>
        </div>
      </section>
    </div>
  );
}
