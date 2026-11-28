import { useState } from 'react';
import { ArrowLeft, CheckCircle2, CreditCard, Lock, ShieldCheck } from 'lucide-react';
import { computeCartTotals } from '../services/cartStorage';
import { formatINR } from '../utils/currency';
import type { CartItem } from '../types/product';

export interface OrderConfirmationItem {
  productName: string;
  variantInfo: string;
  unitPrice: number;
  quantity: number;
}

export interface OrderConfirmationData {
  orderNumber: string;
  status: string;
  customerEmail: string;
  shippingAddress: string;
  subtotal: number;
  shippingCost: number;
  discountAmount: number;
  totalAmount: number;
  estimatedDelivery: string;
  createdAt?: string;
  items: OrderConfirmationItem[];
}

interface StripePaymentFormProps {
  items: CartItem[];
  promoCode: string | null;
  initialEmail?: string;
  initialShippingAddress?: string;
  shippingMethod?: 'standard' | 'express';
  shippingCost?: number;
  onPaymentSuccess: (order: OrderConfirmationData) => void;
  onBackToShop: () => void;
  onBackToReview?: () => void;
}

function formatCardNumber(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 16);
  return digits.replace(/(\d{4})(?=\d)/g, '$1 ');
}

function formatExpiry(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 4);
  if (digits.length <= 2) return digits;
  return `${digits.slice(0, 2)}/${digits.slice(2)}`;
}

export function StripePaymentForm(props: StripePaymentFormProps) {
  const publishableKey = (import.meta.env.VITE_STRIPE_PUBLISHABLE_KEY as string | undefined)?.trim() ?? '';
  return <StripePaymentFormInner {...props} useRealStripe={publishableKey.startsWith('pk_')} />;
}

function StripePaymentFormInner({
  items,
  promoCode,
  initialEmail = '',
  initialShippingAddress = '',
  shippingMethod = 'standard',
  shippingCost = 0,
  onPaymentSuccess,
  onBackToShop,
  onBackToReview,
  useRealStripe,
}: StripePaymentFormProps & { useRealStripe: boolean }) {
  const [customerEmail, setCustomerEmail] = useState(initialEmail);
  const [shippingAddress, setShippingAddress] = useState(initialShippingAddress);
  const [cardholderName, setCardholderName] = useState('');
  const [cardNumber, setCardNumber] = useState('');
  const [expiry, setExpiry] = useState('');
  const [cvc, setCvc] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const { subtotal, discountAmount, total, appliedPromo } = computeCartTotals(items, promoCode);
  const grandTotal = Math.round((total + shippingCost) * 100) / 100;

  if (items.length === 0) {
    return (
      <div className="container checkout-page">
        <div className="catalog-empty" data-testid="checkout-empty">
          <p className="catalog-empty-title">Your shopping bag is empty</p>
          <p className="catalog-empty-hint">Add items to your bag before proceeding to payment.</p>
          <button type="button" className="btn-primary" onClick={onBackToShop}>
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  const rawCardDigits = cardNumber.replace(/\D/g, '');
  const isVisaTestCard = rawCardDigits.startsWith('4242');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);

    if (!customerEmail.trim() || !customerEmail.includes('@')) {
      setError('Please enter a valid email address for your receipt.');
      return;
    }
    if (shippingAddress.trim().length < 8) {
      setError('Please enter your complete shipping address.');
      return;
    }
    if (!useRealStripe) {
      if (!cardholderName.trim()) {
        setError('Please enter the cardholder name.');
        return;
      }
      if (rawCardDigits.length < 15) {
        setError('Please enter a valid 16-digit card number (e.g. 4242 4242 4242 4242).');
        return;
      }
      if (!/^\d{2}\/\d{2}$/.test(expiry)) {
        setError('Please enter a valid expiration date (MM/YY).');
        return;
      }
      if (cvc.replace(/\D/g, '').length < 3) {
        setError('Please enter a valid 3 or 4 digit CVC.');
        return;
      }
    }

    setSubmitting(true);
    try {
      if (useRealStripe) {
        const origin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
        const sessionRes = await fetch('/api/payments/create-checkout-session', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            customerEmail: customerEmail.trim(),
            shippingAddress: shippingAddress.trim(),
            shippingMethod,
            subtotal,
            shippingCost,
            discountAmount,
            totalAmount: grandTotal,
            successUrl: `${origin}/`,
            cancelUrl: `${origin}/#/checkout`,
            items: items.map((item) => ({
              productName: item.name,
              variantInfo: `${item.color} / ${item.size}`,
              unitPrice: item.price,
              quantity: item.quantity,
            })),
          }),
        });
        if (!sessionRes.ok) {
          const body = (await sessionRes.json().catch(() => null)) as { message?: string } | null;
          throw new Error(body?.message ?? 'Unable to create Stripe Checkout session.');
        }
        const sessionData = (await sessionRes.json()) as {
          sessionId: string;
          url: string;
          orderNumber: string;
        };
        window.location.assign(sessionData.url);
        return;
      }

      const intentRes = await fetch('/api/payments/create-intent', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          amountCents: Math.round(grandTotal * 100),
          currency: 'inr',
        }),
      });

      if (!intentRes.ok) {
        throw new Error('Unable to initialize Stripe payment session.');
      }

      const intentData = (await intentRes.json()) as {
        paymentIntentId: string;
        clientSecret: string;
      };

      const confirmRes = await fetch('/api/payments/confirm', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          paymentIntentId: intentData.paymentIntentId,
          cardLast4: rawCardDigits.slice(-4),
          customerEmail: customerEmail.trim(),
          shippingAddress: shippingAddress.trim(),
          shippingMethod,
          subtotal,
          shippingCost,
          discountAmount,
          totalAmount: grandTotal,
          items: items.map((item) => ({
            productName: item.name,
            variantInfo: `${item.color} / ${item.size}`,
            unitPrice: item.price,
            quantity: item.quantity,
          })),
        }),
      });

      if (!confirmRes.ok) {
        const body = (await confirmRes.json().catch(() => null)) as { message?: string } | null;
        throw new Error(body?.message ?? 'Payment was declined. Please check your card details.');
      }

      const order = (await confirmRes.json()) as OrderConfirmationData;
      onPaymentSuccess(order);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Payment processing failed. Please try again.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="container checkout-page">
      <button
        type="button"
        className="btn-link checkout-back-btn"
        onClick={onBackToReview ?? onBackToShop}
      >
        <ArrowLeft size={16} />
        {onBackToReview ? 'Back to Order Review' : 'Back to Storefront'}
      </button>

      <div className="checkout-grid">
        <form
          className="checkout-card"
          onSubmit={(e) => void handleSubmit(e)}
          aria-labelledby="payment-heading"
          noValidate
        >
          <div className="checkout-card-header">
            <div>
              <span className="eyebrow">Secure Checkout</span>
              <h1 id="payment-heading" className="checkout-title">
                Payment Details
              </h1>
            </div>
            <span className="badge badge-success">
              <Lock size={12} />
              Test Mode
            </span>
          </div>

          <div className="checkout-section">
            <h2 className="checkout-section-title">Contact &amp; Shipping</h2>
            <label className="checkout-field">
              <span>Email address</span>
              <input
                type="email"
                required
                placeholder="you@example.com"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
              />
            </label>
            <label className="checkout-field">
              <span>Shipping address</span>
              <input
                type="text"
                required
                placeholder="123 Mercer St, New York, NY 10012"
                value={shippingAddress}
                onChange={(e) => setShippingAddress(e.target.value)}
              />
            </label>
          </div>

          <div className="stripe-elements-box" data-testid="stripe-elements-form">
            <div className="stripe-elements-header">
              <span className="stripe-elements-label">
                <CreditCard size={16} />
                Card Information
              </span>
              <span className="stripe-elements-badge">
                <ShieldCheck size={14} />
                Secured by Stripe Elements
              </span>
            </div>

            {useRealStripe ? (
              <p className="status-meta" data-testid="stripe-hosted-notice">
                You will be redirected to Stripe&apos;s native secure checkout page to enter your
                card details and complete your payment of {formatINR(grandTotal)} in INR.
              </p>
            ) : (
              <>
                <label className="checkout-field">
                  <span>Cardholder name</span>
                  <input
                    type="text"
                    required
                    placeholder="Alex Morgan"
                    value={cardholderName}
                    onChange={(e) => setCardholderName(e.target.value)}
                  />
                </label>

                <label className="checkout-field">
                  <span className="checkout-field-label-row">
                    <span>Card number</span>
                    {isVisaTestCard && (
                      <span className="stripe-card-brand" data-testid="stripe-card-brand">
                        <CheckCircle2 size={13} />
                        Visa Test Card
                      </span>
                    )}
                  </span>
                  <input
                    type="text"
                    inputMode="numeric"
                    autoComplete="cc-number"
                    required
                    placeholder="4242 4242 4242 4242"
                    value={cardNumber}
                    onChange={(e) => setCardNumber(formatCardNumber(e.target.value))}
                  />
                </label>

                <div className="checkout-row">
                  <label className="checkout-field">
                    <span>Expiration (MM/YY)</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-exp"
                      required
                      placeholder="12/28"
                      value={expiry}
                      onChange={(e) => setExpiry(formatExpiry(e.target.value))}
                    />
                  </label>

                  <label className="checkout-field">
                    <span>CVC</span>
                    <input
                      type="text"
                      inputMode="numeric"
                      autoComplete="cc-csc"
                      required
                      placeholder="424"
                      maxLength={4}
                      value={cvc}
                      onChange={(e) => setCvc(e.target.value.replace(/\D/g, '').slice(0, 4))}
                    />
                  </label>
                </div>
              </>
            )}
          </div>

          {error && (
            <div className="checkout-error" role="alert">
              {error}
            </div>
          )}

          <button
            type="submit"
            className="btn-primary checkout-submit-btn"
            disabled={submitting}
          >
            <Lock size={16} />
            {submitting
              ? 'Redirecting to Stripe...'
              : useRealStripe
                ? `Proceed to Stripe (${formatINR(grandTotal)})`
                : `Pay ${formatINR(grandTotal)}`}
          </button>
        </form>

        <aside className="checkout-summary-card" aria-label="Order summary">
          <h2 className="checkout-section-title">Order Summary</h2>
          <ul className="checkout-summary-list">
            {items.map((item) => (
              <li key={item.variantId} className="checkout-summary-item">
                <div>
                  <p className="checkout-summary-name">{item.name}</p>
                  <p className="status-meta">
                    {item.color} / {item.size} × {item.quantity}
                  </p>
                </div>
                <span className="checkout-summary-price">
                  {formatINR(item.price * item.quantity)}
                </span>
              </li>
            ))}
          </ul>

          <div className="cart-summary">
            <div className="cart-summary-row">
              <span>Subtotal</span>
              <span>{formatINR(subtotal)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="cart-summary-row is-discount">
                <span>Discount ({appliedPromo?.code})</span>
                <span>-{formatINR(discountAmount)}</span>
              </div>
            )}
            <div className="cart-summary-row">
              <span>Shipping</span>
              <span>{shippingCost === 0 ? 'Free' : formatINR(shippingCost)}</span>
            </div>
            <div className="cart-summary-row is-total">
              <span>Total</span>
              <span data-testid="checkout-total">{formatINR(grandTotal)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
