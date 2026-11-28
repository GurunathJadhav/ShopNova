import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { OrderConfirmationPage } from './OrderConfirmationPage';
import { StripePaymentForm, type OrderConfirmationData } from './StripePaymentForm';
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

beforeEach(() => {
  vi.stubEnv('VITE_STRIPE_PUBLISHABLE_KEY', '');
});

afterEach(() => {
  vi.unstubAllEnvs();
  vi.restoreAllMocks();
});

describe('Stripe Payment & Order Confirmation (T-9zyj-payment)', () => {
  it('renders embedded Stripe Elements card form with card fields and test mode badge', () => {
    render(
      <StripePaymentForm
        items={SAMPLE_CART}
        promoCode={null}
        onPaymentSuccess={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );

    const stripeBox = screen.getByTestId('stripe-elements-form');
    expect(stripeBox).toBeInTheDocument();
    expect(screen.getByText(/Secured by Stripe Elements/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Cardholder name/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Card number/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Expiration/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/CVC/i)).toBeInTheDocument();
  });

  it('submits valid 4242 test card, creates PAID order via API, and invokes onPaymentSuccess', async () => {
    const mockOrder: OrderConfirmationData = {
      orderNumber: 'ORD-9ZYJ1234',
      status: 'PAID',
      customerEmail: 'alex@example.com',
      shippingAddress: '123 Mercer St, New York, NY 10012',
      subtotal: 290,
      shippingCost: 0,
      discountAmount: 0,
      totalAmount: 290,
      estimatedDelivery: 'Dec 1, 2026 – Dec 3, 2026',
      items: [
        {
          productName: 'Tailored Merino Overcoat',
          variantInfo: 'Charcoal / M',
          unitPrice: 290,
          quantity: 1,
        },
      ],
    };

    const fetchMock = vi
      .fn()
      .mockResolvedValueOnce({
        ok: true,
        json: async () => ({
          paymentIntentId: 'pi_test_abc123',
          clientSecret: 'pi_test_abc123_secret_xyz',
        }),
      })
      .mockResolvedValueOnce({
        ok: true,
        json: async () => mockOrder,
      });
    vi.stubGlobal('fetch', fetchMock);

    const onPaymentSuccess = vi.fn();
    render(
      <StripePaymentForm
        items={SAMPLE_CART}
        promoCode={null}
        onPaymentSuccess={onPaymentSuccess}
        onBackToShop={vi.fn()}
      />
    );

    fireEvent.change(screen.getByLabelText(/Email address/i), {
      target: { value: 'alex@example.com' },
    });
    fireEvent.change(screen.getByLabelText(/Shipping address/i), {
      target: { value: '123 Mercer St, New York, NY 10012' },
    });
    fireEvent.change(screen.getByLabelText(/Cardholder name/i), {
      target: { value: 'Alex Morgan' },
    });
    fireEvent.change(screen.getByLabelText(/Card number/i), {
      target: { value: '4242424242424242' },
    });
    expect(screen.getByTestId('stripe-card-brand')).toHaveTextContent('Visa Test Card');

    fireEvent.change(screen.getByLabelText(/Expiration/i), {
      target: { value: '1228' },
    });
    fireEvent.change(screen.getByLabelText(/CVC/i), {
      target: { value: '424' },
    });

    fireEvent.click(screen.getByRole('button', { name: /Pay ₹290\.00/i }));

    await waitFor(() => {
      expect(onPaymentSuccess).toHaveBeenCalledWith(mockOrder);
    });
    expect(fetchMock).toHaveBeenCalledTimes(2);
    expect(fetchMock.mock.calls[0][0]).toBe('/api/payments/create-intent');
    expect(fetchMock.mock.calls[1][0]).toBe('/api/payments/confirm');
  });

  it('displays order number, item summary, shipping address, payment total, and estimated delivery on confirmation page', () => {
    const order: OrderConfirmationData = {
      orderNumber: 'ORD-9ZYJ1234',
      status: 'PAID',
      customerEmail: 'alex@example.com',
      shippingAddress: '123 Mercer St, New York, NY 10012',
      subtotal: 290,
      shippingCost: 0,
      discountAmount: 0,
      totalAmount: 290,
      estimatedDelivery: 'Dec 1, 2026 – Dec 3, 2026',
      items: [
        {
          productName: 'Tailored Merino Overcoat',
          variantInfo: 'Charcoal / M',
          unitPrice: 290,
          quantity: 1,
        },
      ],
    };

    render(<OrderConfirmationPage order={order} onContinueShopping={vi.fn()} />);

    expect(screen.getByTestId('confirmation-order-number')).toHaveTextContent('ORD-9ZYJ1234');
    expect(screen.getByTestId('confirmation-estimated-delivery')).toHaveTextContent(
      'Dec 1, 2026 – Dec 3, 2026'
    );
    expect(screen.getByTestId('confirmation-shipping-address')).toHaveTextContent(
      '123 Mercer St, New York, NY 10012'
    );
    expect(screen.getByTestId('confirmation-items')).toHaveTextContent('Tailored Merino Overcoat');
    expect(screen.getByTestId('confirmation-total')).toHaveTextContent('₹290.00');
  });
});
