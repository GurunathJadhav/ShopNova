import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { MOCK_PRODUCTS } from '../data/mockProducts';
import { AUTH_USER_KEY, CART_STORAGE_KEY, PROMO_STORAGE_KEY } from '../services/cartStorage';

function mockStorefrontFetch(extraHandler?: (url: string, init?: RequestInit) => Response | null) {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input, init) => {
    const url = typeof input === 'string' ? input : input.toString();
    if (extraHandler) {
      const custom = extraHandler(url, init);
      if (custom) return custom;
    }
    if (url.includes('/api/health')) {
      return {
        ok: true,
        json: async () => ({ status: 'UP', service: 'test-adm-app-backend', database: 'UP' }),
      } as Response;
    }
    if (url.includes('/api/products/tailored-merino-overcoat')) {
      return { ok: true, json: async () => MOCK_PRODUCTS[0] } as Response;
    }
    if (url.includes('/api/products')) {
      return { ok: true, json: async () => MOCK_PRODUCTS } as Response;
    }
    return { ok: true, json: async () => ({}) } as Response;
  });
}

describe('Shopping Cart Drawer & Persistence (T-219m-cart)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.location.hash = '';
  });

  it('opens cart drawer when clicking Add to Cart on PDP, showing variant, quantity, subtotal, and badge count', async () => {
    mockStorefrontFetch();
    render(<App />);

    const card = await screen.findByRole('button', { name: /Tailored Merino Overcoat/i });
    fireEvent.click(card);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Tailored Merino Overcoat/i })
      ).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('radio', { name: /Color Oatmeal/i }));
    fireEvent.click(screen.getByRole('button', { name: /Increase quantity/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }));

    expect(screen.getByRole('dialog', { name: /Shopping Bag \(2\)/i })).toBeInTheDocument();
    expect(screen.getByText(/Oatmeal · Size S/i)).toBeInTheDocument();
    expect(screen.getByTestId('cart-qty-var-mc-oatmeal-s')).toHaveTextContent('2');
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('$580.00');
    expect(screen.getByRole('button', { name: /Shopping cart: 2 items/i })).toBeInTheDocument();
  });

  it('recalculates subtotal in real-time on quantity increase/decrease and item removal', async () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        {
          productId: 'prod-merino-coat',
          slug: 'tailored-merino-overcoat',
          name: 'Tailored Merino Overcoat',
          variantId: 'var-mc-charcoal-s',
          size: 'S',
          color: 'Charcoal',
          price: 280,
          quantity: 1,
          imageUrl: MOCK_PRODUCTS[0].images[0],
        },
      ])
    );
    mockStorefrontFetch();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Shopping cart: 1 items/i }));
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('$280.00');

    fireEvent.click(screen.getByRole('button', { name: /Increase quantity of Tailored Merino Overcoat/i }));
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('$560.00');

    fireEvent.click(screen.getByRole('button', { name: /Decrease quantity of Tailored Merino Overcoat/i }));
    expect(screen.getByTestId('cart-subtotal')).toHaveTextContent('$280.00');

    fireEvent.click(screen.getByRole('button', { name: /Remove Tailored Merino Overcoat/i }));
    expect(screen.getByTestId('cart-empty-state')).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /Shopping cart: 0 items/i })).toBeInTheDocument();
  });

  it('persists guest cart in localStorage and syncs via /api/cart when authenticated', async () => {
    const fetchSpy = mockStorefrontFetch((url, init) => {
      if (url.includes('/api/cart') && (!init?.method || init.method === 'GET')) {
        return {
          ok: true,
          json: async () => ({
            items: [
              {
                productId: 'prod-linen-shirt',
                slug: 'relaxed-linen-overshirt',
                name: 'Relaxed Linen Overshirt',
                variantId: 'var-ls-sage-m',
                size: 'M',
                color: 'Sage',
                price: 125,
                quantity: 1,
                imageUrl: MOCK_PRODUCTS[1].images[0],
              },
            ],
            promoCode: 'ATELIER10',
          }),
        } as Response;
      }
      if (url.includes('/api/cart') && init?.method === 'PUT') {
        return { ok: true, json: async () => ({}) } as Response;
      }
      return null;
    });

    window.localStorage.setItem(AUTH_USER_KEY, 'user-123');
    render(<App />);

    await waitFor(() => {
      expect(screen.getByRole('button', { name: /Shopping cart: 1 items/i })).toBeInTheDocument();
    });

    fireEvent.click(screen.getByRole('button', { name: /Shopping cart: 1 items/i }));
    const dialog = screen.getByRole('dialog');
    expect(within(dialog).getByText('Relaxed Linen Overshirt')).toBeInTheDocument();
    expect(screen.getByTestId('applied-promo')).toHaveTextContent('ATELIER10');

    fireEvent.click(screen.getByRole('button', { name: /Increase quantity of Relaxed Linen Overshirt/i }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        '/api/cart',
        expect.objectContaining({ method: 'PUT' })
      );
    });
    const stored = JSON.parse(window.localStorage.getItem(CART_STORAGE_KEY) ?? '[]');
    expect(stored[0].quantity).toBe(2);
    expect(window.localStorage.getItem(PROMO_STORAGE_KEY)).toBe('ATELIER10');
  });

  it('applies valid promo codes to total and displays an error for invalid codes', async () => {
    window.localStorage.setItem(
      CART_STORAGE_KEY,
      JSON.stringify([
        {
          productId: 'prod-merino-coat',
          slug: 'tailored-merino-overcoat',
          name: 'Tailored Merino Overcoat',
          variantId: 'var-mc-charcoal-s',
          size: 'S',
          color: 'Charcoal',
          price: 200,
          quantity: 1,
          imageUrl: MOCK_PRODUCTS[0].images[0],
        },
      ])
    );
    mockStorefrontFetch();
    render(<App />);

    fireEvent.click(screen.getByRole('button', { name: /Shopping cart: 1 items/i }));

    const promoInput = screen.getByLabelText('Promo code');
    fireEvent.change(promoInput, { target: { value: 'BADCODE' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(screen.getByRole('alert')).toHaveTextContent(/Invalid promo code/i);
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$200.00');

    fireEvent.change(promoInput, { target: { value: 'atelier10' } });
    fireEvent.click(screen.getByRole('button', { name: 'Apply' }));

    expect(screen.getByTestId('applied-promo')).toHaveTextContent('ATELIER10');
    expect(screen.getByTestId('cart-discount')).toHaveTextContent('-$20.00');
    expect(screen.getByTestId('cart-total')).toHaveTextContent('$180.00');
  });
});
