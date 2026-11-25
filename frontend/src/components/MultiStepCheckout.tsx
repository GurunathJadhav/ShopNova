import { useMemo, useState } from 'react';
import { ArrowLeft, ArrowRight, Check, CheckCircle2, MapPin, Package, Truck } from 'lucide-react';
import { computeCartTotals } from '../services/cartStorage';
import type { CartItem } from '../types/product';
import { StripePaymentForm, type OrderConfirmationData } from './StripePaymentForm';

export type CheckoutStep = 'shipping' | 'delivery' | 'review' | 'payment';
export type ShippingMethodId = 'standard' | 'express';

export interface ShippingFormValues {
  name: string;
  email: string;
  address: string;
  city: string;
  state: string;
  zip: string;
  phone: string;
}

export interface ShippingOption {
  id: ShippingMethodId;
  label: string;
  description: string;
  price: number;
  estimatedDelivery: string;
}

interface MultiStepCheckoutProps {
  items: CartItem[];
  promoCode: string | null;
  onPaymentSuccess: (order: OrderConfirmationData) => void;
  onBackToShop: () => void;
}

const INITIAL_SHIPPING_FORM: ShippingFormValues = {
  name: '',
  email: '',
  address: '',
  city: '',
  state: '',
  zip: '',
  phone: '',
};

const FIELD_LABELS: Record<keyof ShippingFormValues, string> = {
  name: 'Full name',
  email: 'Email address',
  address: 'Street address',
  city: 'City',
  state: 'State / Province',
  zip: 'ZIP / Postal code',
  phone: 'Phone number',
};

function formatDateRange(minDays: number, maxDays: number): string {
  const formatter = new Intl.DateTimeFormat('en-US', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
  const start = new Date();
  start.setDate(start.getDate() + minDays);
  const end = new Date();
  end.setDate(end.getDate() + maxDays);
  return `${formatter.format(start)} – ${formatter.format(end)}`;
}

export function validateShippingField(
  field: keyof ShippingFormValues,
  value: string
): string | null {
  const trimmed = value.trim();
  switch (field) {
    case 'name':
      return trimmed.length >= 2 ? null : 'Please enter your full name (at least 2 characters).';
    case 'email':
      return /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmed)
        ? null
        : 'Please enter a valid email address.';
    case 'address':
      return trimmed.length >= 5 ? null : 'Please enter your street address.';
    case 'city':
      return trimmed.length >= 2 ? null : 'Please enter your city.';
    case 'state':
      return trimmed.length >= 2 ? null : 'Please enter your state or province.';
    case 'zip':
      return /^[A-Za-z0-9\-\s]{4,10}$/.test(trimmed)
        ? null
        : 'Please enter a valid ZIP or postal code.';
    case 'phone': {
      const digits = trimmed.replace(/\D/g, '');
      return digits.length >= 10 ? null : 'Please enter a valid phone number (at least 10 digits).';
    }
    default:
      return null;
  }
}

export function MultiStepCheckout({
  items,
  promoCode,
  onPaymentSuccess,
  onBackToShop,
}: MultiStepCheckoutProps) {
  const [step, setStep] = useState<CheckoutStep>('shipping');
  const [shippingForm, setShippingForm] = useState<ShippingFormValues>(INITIAL_SHIPPING_FORM);
  const [touched, setTouched] = useState<Partial<Record<keyof ShippingFormValues, boolean>>>({});
  const [selectedShipping, setSelectedShipping] = useState<ShippingMethodId>('standard');

  const shippingOptions: ShippingOption[] = useMemo(
    () => [
      {
        id: 'standard',
        label: 'Standard Shipping',
        description: '5–7 business days · Tracked ground delivery',
        price: 0,
        estimatedDelivery: formatDateRange(5, 7),
      },
      {
        id: 'express',
        label: 'Express Shipping',
        description: '2–3 business days · Priority air delivery',
        price: 15,
        estimatedDelivery: formatDateRange(2, 3),
      },
    ],
    []
  );

  const activeShippingOption =
    shippingOptions.find((opt) => opt.id === selectedShipping) ?? shippingOptions[0];

  const { subtotal, discountAmount, total, appliedPromo } = computeCartTotals(items, promoCode);
  const shippingCost = activeShippingOption.price;
  const grandTotal = Math.round((total + shippingCost) * 100) / 100;

  if (items.length === 0) {
    return (
      <div className="container checkout-page">
        <div className="catalog-empty" data-testid="checkout-empty">
          <p className="catalog-empty-title">Your shopping bag is empty</p>
          <p className="catalog-empty-hint">Add items to your bag before proceeding to checkout.</p>
          <button type="button" className="btn-primary" onClick={onBackToShop}>
            Return to Storefront
          </button>
        </div>
      </div>
    );
  }

  const fieldErrors: Partial<Record<keyof ShippingFormValues, string>> = {};
  (Object.keys(FIELD_LABELS) as Array<keyof ShippingFormValues>).forEach((key) => {
    const err = validateShippingField(key, shippingForm[key]);
    if (err) {
      fieldErrors[key] = err;
    }
  });
  const isShippingFormValid = Object.keys(fieldErrors).length === 0;

  const handleFieldChange = (field: keyof ShippingFormValues, value: string) => {
    setShippingForm((prev) => ({ ...prev, [field]: value }));
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleFieldBlur = (field: keyof ShippingFormValues) => {
    setTouched((prev) => ({ ...prev, [field]: true }));
  };

  const handleShippingSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const allTouched: Partial<Record<keyof ShippingFormValues, boolean>> = {};
    (Object.keys(FIELD_LABELS) as Array<keyof ShippingFormValues>).forEach((k) => {
      allTouched[k] = true;
    });
    setTouched(allTouched);
    if (!isShippingFormValid) return;
    setStep('delivery');
  };

  const formattedAddress = `${shippingForm.address.trim()}, ${shippingForm.city.trim()}, ${shippingForm.state.trim()} ${shippingForm.zip.trim()}`;

  const steps: Array<{ id: CheckoutStep; label: string; number: number }> = [
    { id: 'shipping', label: 'Shipping', number: 1 },
    { id: 'delivery', label: 'Delivery', number: 2 },
    { id: 'review', label: 'Review', number: 3 },
    { id: 'payment', label: 'Payment', number: 4 },
  ];
  const currentStepIndex = steps.findIndex((s) => s.id === step);

  if (step === 'payment') {
    return (
      <div>
        <div className="container checkout-stepper-wrap">
          <nav className="checkout-stepper" aria-label="Checkout progress">
            {steps.map((s, idx) => (
              <button
                key={s.id}
                type="button"
                className={`checkout-step-btn${idx === currentStepIndex ? ' is-active' : ''}${
                  idx < currentStepIndex ? ' is-completed' : ''
                }`}
                disabled={idx > currentStepIndex}
                onClick={() => {
                  if (idx < currentStepIndex) setStep(s.id);
                }}
              >
                <span className="checkout-step-index">
                  {idx < currentStepIndex ? <Check size={14} /> : s.number}
                </span>
                <span>{s.label}</span>
              </button>
            ))}
          </nav>
        </div>
        <StripePaymentForm
          items={items}
          promoCode={promoCode}
          initialEmail={shippingForm.email.trim()}
          initialShippingAddress={formattedAddress}
          shippingMethod={selectedShipping}
          shippingCost={shippingCost}
          onPaymentSuccess={onPaymentSuccess}
          onBackToShop={onBackToShop}
          onBackToReview={() => setStep('review')}
        />
      </div>
    );
  }

  return (
    <div className="container checkout-page">
      <button type="button" className="btn-link checkout-back-btn" onClick={onBackToShop}>
        <ArrowLeft size={16} />
        Back to Storefront
      </button>

      <nav className="checkout-stepper" aria-label="Checkout progress">
        {steps.map((s, idx) => (
          <button
            key={s.id}
            type="button"
            className={`checkout-step-btn${idx === currentStepIndex ? ' is-active' : ''}${
              idx < currentStepIndex ? ' is-completed' : ''
            }`}
            disabled={idx > currentStepIndex}
            onClick={() => {
              if (idx < currentStepIndex) setStep(s.id);
            }}
          >
            <span className="checkout-step-index">
              {idx < currentStepIndex ? <Check size={14} /> : s.number}
            </span>
            <span>{s.label}</span>
          </button>
        ))}
      </nav>

      <div className="checkout-grid">
        {step === 'shipping' && (
          <form
            className="checkout-card"
            onSubmit={handleShippingSubmit}
            aria-labelledby="shipping-heading"
            noValidate
          >
            <div className="checkout-card-header">
              <div>
                <span className="eyebrow">Step 1 of 4</span>
                <h1 id="shipping-heading" className="checkout-title">
                  Shipping Details
                </h1>
              </div>
              <MapPin size={20} className="checkout-step-icon" aria-hidden="true" />
            </div>

            <div className="checkout-form-grid">
              <label className="checkout-field">
                <span>Full name</span>
                <input
                  type="text"
                  name="name"
                  autoComplete="name"
                  placeholder="Alex Morgan"
                  value={shippingForm.name}
                  aria-invalid={Boolean(touched.name && fieldErrors.name)}
                  onChange={(e) => handleFieldChange('name', e.target.value)}
                  onBlur={() => handleFieldBlur('name')}
                />
                {touched.name && fieldErrors.name && (
                  <span className="checkout-field-error" role="alert">
                    {fieldErrors.name}
                  </span>
                )}
              </label>

              <label className="checkout-field">
                <span>Email address</span>
                <input
                  type="email"
                  name="email"
                  autoComplete="email"
                  placeholder="alex@example.com"
                  value={shippingForm.email}
                  aria-invalid={Boolean(touched.email && fieldErrors.email)}
                  onChange={(e) => handleFieldChange('email', e.target.value)}
                  onBlur={() => handleFieldBlur('email')}
                />
                {touched.email && fieldErrors.email && (
                  <span className="checkout-field-error" role="alert">
                    {fieldErrors.email}
                  </span>
                )}
              </label>

              <label className="checkout-field checkout-field-full">
                <span>Street address</span>
                <input
                  type="text"
                  name="address"
                  autoComplete="street-address"
                  placeholder="123 Mercer St"
                  value={shippingForm.address}
                  aria-invalid={Boolean(touched.address && fieldErrors.address)}
                  onChange={(e) => handleFieldChange('address', e.target.value)}
                  onBlur={() => handleFieldBlur('address')}
                />
                {touched.address && fieldErrors.address && (
                  <span className="checkout-field-error" role="alert">
                    {fieldErrors.address}
                  </span>
                )}
              </label>

              <label className="checkout-field">
                <span>City</span>
                <input
                  type="text"
                  name="city"
                  autoComplete="address-level2"
                  placeholder="New York"
                  value={shippingForm.city}
                  aria-invalid={Boolean(touched.city && fieldErrors.city)}
                  onChange={(e) => handleFieldChange('city', e.target.value)}
                  onBlur={() => handleFieldBlur('city')}
                />
                {touched.city && fieldErrors.city && (
                  <span className="checkout-field-error" role="alert">
                    {fieldErrors.city}
                  </span>
                )}
              </label>

              <label className="checkout-field">
                <span>State / Province</span>
                <input
                  type="text"
                  name="state"
                  autoComplete="address-level1"
                  placeholder="NY"
                  value={shippingForm.state}
                  aria-invalid={Boolean(touched.state && fieldErrors.state)}
                  onChange={(e) => handleFieldChange('state', e.target.value)}
                  onBlur={() => handleFieldBlur('state')}
                />
                {touched.state && fieldErrors.state && (
                  <span className="checkout-field-error" role="alert">
                    {fieldErrors.state}
                  </span>
                )}
              </label>

              <label className="checkout-field">
                <span>ZIP / Postal code</span>
                <input
                  type="text"
                  name="zip"
                  autoComplete="postal-code"
                  placeholder="10012"
                  value={shippingForm.zip}
                  aria-invalid={Boolean(touched.zip && fieldErrors.zip)}
                  onChange={(e) => handleFieldChange('zip', e.target.value)}
                  onBlur={() => handleFieldBlur('zip')}
                />
                {touched.zip && fieldErrors.zip && (
                  <span className="checkout-field-error" role="alert">
                    {fieldErrors.zip}
                  </span>
                )}
              </label>

              <label className="checkout-field">
                <span>Phone number</span>
                <input
                  type="tel"
                  name="phone"
                  autoComplete="tel"
                  placeholder="(212) 555-0199"
                  value={shippingForm.phone}
                  aria-invalid={Boolean(touched.phone && fieldErrors.phone)}
                  onChange={(e) => handleFieldChange('phone', e.target.value)}
                  onBlur={() => handleFieldBlur('phone')}
                />
                {touched.phone && fieldErrors.phone && (
                  <span className="checkout-field-error" role="alert">
                    {fieldErrors.phone}
                  </span>
                )}
              </label>
            </div>

            <div className="checkout-nav-actions">
              <button type="submit" className="btn-primary checkout-continue-btn">
                Continue to Shipping Options
                <ArrowRight size={16} />
              </button>
            </div>
          </form>
        )}

        {step === 'delivery' && (
          <section className="checkout-card" aria-labelledby="delivery-heading">
            <div className="checkout-card-header">
              <div>
                <span className="eyebrow">Step 2 of 4</span>
                <h1 id="delivery-heading" className="checkout-title">
                  Shipping Method
                </h1>
              </div>
              <Truck size={20} className="checkout-step-icon" aria-hidden="true" />
            </div>

            <div className="shipping-options" role="radiogroup" aria-label="Shipping options">
              {shippingOptions.map((option) => {
                const isSelected = option.id === selectedShipping;
                return (
                  <label
                    key={option.id}
                    className={`shipping-option-card${isSelected ? ' is-selected' : ''}`}
                    data-testid={`shipping-option-${option.id}`}
                  >
                    <input
                      type="radio"
                      name="shippingMethod"
                      value={option.id}
                      checked={isSelected}
                      onChange={() => setSelectedShipping(option.id)}
                    />
                    <div className="shipping-option-body">
                      <div className="shipping-option-top">
                        <span className="shipping-option-title">{option.label}</span>
                        <span className="shipping-option-price">
                          {option.price === 0 ? 'Free' : `$${option.price.toFixed(2)}`}
                        </span>
                      </div>
                      <p className="shipping-option-desc">{option.description}</p>
                      <p className="shipping-option-eta">
                        Estimated delivery: <strong>{option.estimatedDelivery}</strong>
                      </p>
                    </div>
                  </label>
                );
              })}
            </div>

            <div className="checkout-nav-actions is-split">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setStep('shipping')}
              >
                <ArrowLeft size={16} />
                Back to Shipping
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setStep('review')}
              >
                Review Order
                <ArrowRight size={16} />
              </button>
            </div>
          </section>
        )}

        {step === 'review' && (
          <section className="checkout-card" aria-labelledby="review-heading">
            <div className="checkout-card-header">
              <div>
                <span className="eyebrow">Step 3 of 4</span>
                <h1 id="review-heading" className="checkout-title">
                  Order Review
                </h1>
              </div>
              <Package size={20} className="checkout-step-icon" aria-hidden="true" />
            </div>

            <div className="review-summary-grid">
              <div className="review-info-card" data-testid="review-shipping-address">
                <div className="review-info-header">
                  <span className="review-info-label">Shipping To</span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => setStep('shipping')}
                  >
                    Edit
                  </button>
                </div>
                <p className="review-info-primary">{shippingForm.name.trim()}</p>
                <p className="review-info-secondary">{formattedAddress}</p>
                <p className="review-info-secondary">
                  {shippingForm.email.trim()} · {shippingForm.phone.trim()}
                </p>
              </div>

              <div className="review-info-card" data-testid="review-shipping-method">
                <div className="review-info-header">
                  <span className="review-info-label">Delivery Method</span>
                  <button
                    type="button"
                    className="btn-link"
                    onClick={() => setStep('delivery')}
                  >
                    Edit
                  </button>
                </div>
                <p className="review-info-primary">
                  {activeShippingOption.label} (
                  {activeShippingOption.price === 0
                    ? 'Free'
                    : `$${activeShippingOption.price.toFixed(2)}`}
                  )
                </p>
                <p className="review-info-secondary">
                  Estimated delivery: {activeShippingOption.estimatedDelivery}
                </p>
              </div>
            </div>

            <div className="checkout-section">
              <h2 className="checkout-section-title">Items in Your Order</h2>
              <ul className="checkout-summary-list" data-testid="review-items-list">
                {items.map((item) => (
                  <li key={item.variantId} className="checkout-summary-item">
                    <div>
                      <p className="checkout-summary-name">{item.name}</p>
                      <p className="status-meta">
                        {item.color} / {item.size} × {item.quantity}
                      </p>
                    </div>
                    <span className="checkout-summary-price">
                      ${(item.price * item.quantity).toFixed(2)}
                    </span>
                  </li>
                ))}
              </ul>
            </div>

            <div className="checkout-nav-actions is-split">
              <button
                type="button"
                className="btn-secondary"
                onClick={() => setStep('delivery')}
              >
                <ArrowLeft size={16} />
                Back to Delivery
              </button>
              <button
                type="button"
                className="btn-primary"
                onClick={() => setStep('payment')}
              >
                <CheckCircle2 size={16} />
                Continue to Payment
              </button>
            </div>
          </section>
        )}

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
                  ${(item.price * item.quantity).toFixed(2)}
                </span>
              </li>
            ))}
          </ul>

          <div className="cart-summary">
            <div className="cart-summary-row">
              <span>Subtotal</span>
              <span>${subtotal.toFixed(2)}</span>
            </div>
            {discountAmount > 0 && (
              <div className="cart-summary-row is-discount">
                <span>Discount ({appliedPromo?.code})</span>
                <span>-${discountAmount.toFixed(2)}</span>
              </div>
            )}
            <div className="cart-summary-row">
              <span>Shipping ({activeShippingOption.label})</span>
              <span data-testid="checkout-shipping-cost">
                {shippingCost === 0 ? 'Free' : `$${shippingCost.toFixed(2)}`}
              </span>
            </div>
            <div className="cart-summary-row is-total">
              <span>Total</span>
              <span data-testid="checkout-total">${grandTotal.toFixed(2)}</span>
            </div>
          </div>
        </aside>
      </div>
    </div>
  );
}
