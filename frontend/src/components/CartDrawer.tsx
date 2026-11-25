import { useEffect, useState } from 'react';
import { Minus, Plus, ShoppingBag, Tag, Trash2, X } from 'lucide-react';
import { computeCartTotals } from '../services/cartStorage';
import type { CartItem } from '../types/product';

interface CartDrawerProps {
  isOpen: boolean;
  items: CartItem[];
  promoCode: string | null;
  syncing?: boolean;
  syncError?: string | null;
  onClose: () => void;
  onUpdateQuantity: (variantId: string, quantity: number) => void;
  onRemoveItem: (variantId: string) => void;
  onApplyPromo: (code: string) => { ok: boolean; error?: string };
  onRemovePromo: () => void;
  onContinueShopping: () => void;
  onProceedToCheckout?: () => void;
}

export function CartDrawer({
  isOpen,
  items,
  promoCode,
  syncing = false,
  syncError = null,
  onClose,
  onUpdateQuantity,
  onRemoveItem,
  onApplyPromo,
  onRemovePromo,
  onContinueShopping,
  onProceedToCheckout,
}: CartDrawerProps) {
  const [promoInput, setPromoInput] = useState('');
  const [promoError, setPromoError] = useState<string | null>(null);
  const [checkoutNotice, setCheckoutNotice] = useState<string | null>(null);

  const { itemCount, subtotal, discountAmount, total, appliedPromo, promoNotice } =
    computeCartTotals(items, promoCode);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        onClose();
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, onClose]);

  useEffect(() => {
    if (!isOpen) {
      setCheckoutNotice(null);
    }
  }, [isOpen]);

  if (!isOpen) return null;

  const handlePromoSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const res = onApplyPromo(promoInput);
    if (res.ok) {
      setPromoError(null);
      setPromoInput('');
    } else {
      setPromoError(res.error ?? 'Invalid promo code.');
    }
  };

  return (
    <div className="cart-overlay" role="presentation">
      <div className="cart-backdrop" onClick={onClose} aria-hidden="true" />
      <aside
        className="cart-drawer"
        role="dialog"
        aria-modal="true"
        aria-labelledby="cart-drawer-title"
      >
        <div className="cart-drawer-header">
          <div className="cart-drawer-title-group">
            <ShoppingBag size={20} />
            <h2 id="cart-drawer-title">Shopping Bag ({itemCount})</h2>
          </div>
          <button
            type="button"
            className="icon-btn"
            onClick={onClose}
            aria-label="Close shopping bag"
          >
            <X size={18} />
          </button>
        </div>

        {(syncing || syncError) && (
          <div
            className={`cart-sync-banner ${syncError ? 'is-error' : ''}`}
            role={syncError ? 'alert' : 'status'}
          >
            {syncError ? syncError : 'Syncing your bag...'}
          </div>
        )}

        <div className="cart-drawer-body">
          {items.length === 0 ? (
            <div className="cart-empty" data-testid="cart-empty-state">
              <div className="cart-empty-icon">
                <ShoppingBag size={32} />
              </div>
              <h3>Your bag is empty</h3>
              <p className="status-meta">
                Explore our seasonal essentials and add your favorite pieces.
              </p>
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  onClose();
                  onContinueShopping();
                }}
              >
                Continue Shopping
              </button>
            </div>
          ) : (
            <ul className="cart-items-list" aria-label="Cart items">
              {items.map((item) => (
                <li key={item.variantId} className="cart-item" data-testid={`cart-item-${item.variantId}`}>
                  <img
                    src={item.imageUrl}
                    alt={`${item.name} (${item.color})`}
                    className="cart-item-thumb"
                  />
                  <div className="cart-item-details">
                    <div className="cart-item-top">
                      <div>
                        <h3 className="cart-item-name">{item.name}</h3>
                        <p className="cart-item-variant">
                          {item.color} · Size {item.size}
                        </p>
                      </div>
                      <button
                        type="button"
                        className="cart-remove-btn"
                        onClick={() => onRemoveItem(item.variantId)}
                        aria-label={`Remove ${item.name}`}
                      >
                        <Trash2 size={16} />
                      </button>
                    </div>
                    <div className="cart-item-bottom">
                      <div className="qty-stepper qty-stepper-sm">
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => onUpdateQuantity(item.variantId, item.quantity - 1)}
                          aria-label={`Decrease quantity of ${item.name}`}
                        >
                          <Minus size={14} />
                        </button>
                        <span className="qty-value" data-testid={`cart-qty-${item.variantId}`}>
                          {item.quantity}
                        </span>
                        <button
                          type="button"
                          className="qty-btn"
                          onClick={() => onUpdateQuantity(item.variantId, item.quantity + 1)}
                          aria-label={`Increase quantity of ${item.name}`}
                        >
                          <Plus size={14} />
                        </button>
                      </div>
                      <span className="cart-item-subtotal" data-testid={`cart-line-total-${item.variantId}`}>
                        ${(item.price * item.quantity).toFixed(2)}
                      </span>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>

        {items.length > 0 && (
          <div className="cart-drawer-footer">
            <form className="cart-promo-form" onSubmit={handlePromoSubmit} noValidate>
              <label htmlFor="cart-promo-input" className="sr-only">
                Promo code
              </label>
              <div className="cart-promo-input-row">
                <div className="cart-promo-field">
                  <Tag size={15} className="cart-promo-icon" />
                  <input
                    id="cart-promo-input"
                    type="text"
                    value={promoInput}
                    onChange={(e) => {
                      setPromoInput(e.target.value);
                      if (promoError) setPromoError(null);
                    }}
                    placeholder="Promo code (e.g. ATELIER10)"
                    aria-label="Promo code"
                    aria-invalid={Boolean(promoError)}
                    className="cart-promo-input"
                  />
                </div>
                <button type="submit" className="btn-secondary">
                  Apply
                </button>
              </div>
              {(promoError || promoNotice) && (
                <p className="cart-promo-error" role="alert">
                  {promoError ?? promoNotice}
                </p>
              )}
              {appliedPromo && (
                <div className="cart-promo-applied" data-testid="applied-promo">
                  <span>
                    <strong>{appliedPromo.code}</strong> — {appliedPromo.description}
                  </span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={onRemovePromo}
                    aria-label={`Remove promo code ${appliedPromo.code}`}
                  >
                    Remove
                  </button>
                </div>
              )}
            </form>

            <div className="cart-summary">
              <div className="cart-summary-row">
                <span>Subtotal</span>
                <span data-testid="cart-subtotal">${subtotal.toFixed(2)}</span>
              </div>
              {discountAmount > 0 && (
                <div className="cart-summary-row is-discount">
                  <span>Discount ({appliedPromo?.code})</span>
                  <span data-testid="cart-discount">-${discountAmount.toFixed(2)}</span>
                </div>
              )}
              <div className="cart-summary-row is-total">
                <span>Estimated Total</span>
                <span data-testid="cart-total">${total.toFixed(2)}</span>
              </div>
            </div>

            {checkoutNotice && (
              <p className="status-meta" role="status" style={{ marginBottom: '0.5rem' }}>
                {checkoutNotice}
              </p>
            )}

            <button
              type="button"
              className="btn-primary cart-checkout-btn"
              onClick={() => {
                if (onProceedToCheckout) {
                  onClose();
                  onProceedToCheckout();
                } else {
                  setCheckoutNotice('Checkout flow will open here once checkout is enabled.');
                }
              }}
            >
              Proceed to Checkout
            </button>
          </div>
        )}
      </aside>
    </div>
  );
}
