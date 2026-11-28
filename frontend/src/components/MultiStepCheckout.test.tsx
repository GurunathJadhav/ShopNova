import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MultiStepCheckout } from './MultiStepCheckout';
import type { CartItem } from '../types/product';

const SAMPLE_CART: CartItem[] = [
  {
    productId: 'prod-1',
    slug: 'tailored-merino-overcoat',
    name: 'Tailored Merino Overcoat',
    variantId: 'var-1',
    color: 'Charcoal',
    size: 'M',
    price: 290,
    quantity: 1,
    imageUrl: 'https://example.com/coat.jpg',
  },
];

function fillValidShippingForm() {
  fireEvent.change(screen.getByLabelText(/Full name/i), {
    target: { value: 'Alex Morgan' },
  });
  fireEvent.change(screen.getByLabelText(/Email address/i), {
    target: { value: 'alex@example.com' },
  });
  fireEvent.change(screen.getByLabelText(/Street address/i), {
    target: { value: '123 Mercer St' },
  });
  fireEvent.change(screen.getByLabelText(/City/i), {
    target: { value: 'New York' },
  });
  fireEvent.change(screen.getByLabelText(/State \/ Province/i), {
    target: { value: 'NY' },
  });
  fireEvent.change(screen.getByLabelText(/ZIP \/ Postal code/i), {
    target: { value: '10012' },
  });
  fireEvent.change(screen.getByLabelText(/Phone number/i), {
    target: { value: '2125550199' },
  });
}

describe('MultiStepCheckout (T-f60a-checkout)', () => {
  it('renders empty state when cart has no items', () => {
    const onBackToShop = vi.fn();
    render(
      <MultiStepCheckout
        items={[]}
        promoCode={null}
        onPaymentSuccess={vi.fn()}
        onBackToShop={onBackToShop}
      />
    );

    expect(screen.getByTestId('checkout-empty')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Return to Storefront/i }));
    expect(onBackToShop).toHaveBeenCalledTimes(1);
  });

  it('Criterion 1: renders all shipping fields and validates in real time', () => {
    render(
      <MultiStepCheckout
        items={SAMPLE_CART}
        promoCode={null}
        onPaymentSuccess={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );

    expect(screen.getByLabelText(/Full name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Email address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Street address/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/City/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/State \/ Province/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/ZIP \/ Postal code/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Phone number/i)).toBeInTheDocument();

    const emailInput = screen.getByLabelText(/Email address/i);
    fireEvent.change(emailInput, { target: { value: 'not-an-email' } });
    expect(screen.getByText(/Please enter a valid email address/i)).toBeInTheDocument();
    expect(emailInput).toHaveAttribute('aria-invalid', 'true');

    fireEvent.change(emailInput, { target: { value: 'alex@example.com' } });
    expect(screen.queryByText(/Please enter a valid email address/i)).not.toBeInTheDocument();

    // Submitting incomplete form keeps user on step 1 and shows missing field alerts
    fireEvent.click(screen.getByRole('button', { name: /Continue to Shipping Options/i }));
    expect(screen.getByRole('heading', { name: /Shipping Details/i })).toBeInTheDocument();
    expect(screen.getAllByRole('alert').length).toBeGreaterThanOrEqual(5);
  });

  it('Criterion 2: displays standard and express shipping options with delivery dates and prices', () => {
    render(
      <MultiStepCheckout
        items={SAMPLE_CART}
        promoCode={null}
        onPaymentSuccess={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );

    fillValidShippingForm();
    fireEvent.click(screen.getByRole('button', { name: /Continue to Shipping Options/i }));

    expect(screen.getByRole('heading', { name: /Shipping Method/i })).toBeInTheDocument();
    const standardCard = screen.getByTestId('shipping-option-standard');
    const expressCard = screen.getByTestId('shipping-option-express');
    expect(standardCard).toHaveTextContent(/Standard Shipping/i);
    expect(standardCard).toHaveTextContent(/Free/i);
    expect(standardCard).toHaveTextContent(/Estimated delivery:/i);

    expect(expressCard).toHaveTextContent(/Express Shipping/i);
    expect(expressCard).toHaveTextContent(/₹15\.00/);
    expect(expressCard).toHaveTextContent(/Estimated delivery:/i);

    expect(screen.getByTestId('checkout-total')).toHaveTextContent('₹290.00');

    fireEvent.click(screen.getByLabelText(/Express Shipping/i));
    expect(screen.getByTestId('checkout-shipping-cost')).toHaveTextContent('₹15.00');
    expect(screen.getByTestId('checkout-total')).toHaveTextContent('₹305.00');
  });

  it('Criterion 3: displays full order summary with items, shipping, and total on review step before payment', () => {
    render(
      <MultiStepCheckout
        items={SAMPLE_CART}
        promoCode={null}
        onPaymentSuccess={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );

    fillValidShippingForm();
    fireEvent.click(screen.getByRole('button', { name: /Continue to Shipping Options/i }));
    fireEvent.click(screen.getByLabelText(/Express Shipping/i));
    fireEvent.click(screen.getByRole('button', { name: /Review Order/i }));

    expect(screen.getByRole('heading', { name: /Order Review/i })).toBeInTheDocument();
    expect(screen.getByTestId('review-shipping-address')).toHaveTextContent('Alex Morgan');
    expect(screen.getByTestId('review-shipping-address')).toHaveTextContent(
      '123 Mercer St, New York, NY 10012'
    );
    expect(screen.getByTestId('review-shipping-method')).toHaveTextContent('Express Shipping');
    expect(screen.getByTestId('review-shipping-method')).toHaveTextContent('₹15.00');
    expect(screen.getByTestId('review-items-list')).toHaveTextContent('Tailored Merino Overcoat');
    expect(screen.getByTestId('checkout-total')).toHaveTextContent('₹305.00');

    // Proceed to Stripe payment step with carried-over total and address
    fireEvent.click(screen.getByRole('button', { name: /Continue to Payment/i }));
    expect(screen.getByTestId('stripe-elements-form')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /(Proceed to Stripe \(₹305\.00\)|Pay ₹305\.00)/i })).toBeInTheDocument();
  });
});
