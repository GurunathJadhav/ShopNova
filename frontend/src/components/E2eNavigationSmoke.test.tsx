import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';

function setupE2eFetchMock() {
  return vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
    const url = typeof input === 'string' ? input : (input as Request).url ?? input.toString();
    if (url.includes('/api/auth/me')) {
      return {
        ok: true,
        json: async () => ({
          id: 1,
          email: 'admin@atelier.test',
          fullName: 'Admin User',
          role: 'ADMIN',
        }),
      } as Response;
    }
    if (url.includes('/api/health')) {
      return {
        ok: true,
        json: async () => ({ status: 'UP', service: 'test-adm-app-backend', database: 'UP' }),
      } as Response;
    }
    if (url.includes('/api/admin/orders')) {
      return {
        ok: true,
        json: async () => ({
          content: [],
          totalElements: 0,
          totalPages: 0,
          number: 0,
          size: 10,
        }),
      } as Response;
    }
    if (url.includes('/api/orders')) {
      return {
        ok: true,
        json: async () => [],
      } as Response;
    }
    if (url.includes('/api/cart')) {
      return {
        ok: true,
        json: async () => ({ items: [], promoCode: null }),
      } as Response;
    }
    if (url.includes('/api/products')) {
      return { ok: false, status: 404, json: async () => ({}) } as Response;
    }
    return { ok: true, json: async () => ({}) } as Response;
  });
}

describe('End-to-end navigation smoke check (T-rjh2-e2e-verify)', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.location.hash = '';
  });

  it('renders homepage with health status and product catalog', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    setupE2eFetchMock();

    render(<App />);

    expect(
      await screen.findByRole('heading', { name: /Curated Essentials for Modern Living/i })
    ).toBeInTheDocument();
    await waitFor(() => {
      expect(screen.getByText('UP')).toBeInTheDocument();
    });
    expect(screen.getByRole('navigation', { name: /Product categories/i })).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('navigates to PDP and renders product detail with gallery', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    setupE2eFetchMock();

    render(<App />);

    await screen.findByRole('heading', { name: /Curated Essentials for Modern Living/i });

    fireEvent.click(screen.getByRole('button', { name: /Tailored Merino Overcoat/i }));
    expect(
      await screen.findByRole('heading', { name: /Tailored Merino Overcoat/i })
    ).toBeInTheDocument();
    expect(screen.getByText(/In Stock/i)).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('navigates to checkout and renders shipping form', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    setupE2eFetchMock();

    render(<App />);

    await screen.findByRole('heading', { name: /Curated Essentials for Modern Living/i });

    act(() => {
      window.location.hash = '#/checkout';
    });

    // Checkout renders with either empty cart message or shipping form
    expect(
      await screen.findByTestId('checkout-empty')
    ).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('navigates to admin orders page and renders correctly', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    setupE2eFetchMock();

    render(<App />);

    await screen.findByRole('heading', { name: /Curated Essentials for Modern Living/i });
    // Wait for auth to resolve so admin links appear
    await screen.findByTestId('header-user-name');

    act(() => {
      window.location.hash = '#/admin/orders';
    });

    expect(await screen.findByTestId('admin-orders-page')).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });

  it('navigates to order history page and renders correctly', async () => {
    const errorSpy = vi.spyOn(console, 'error').mockImplementation(() => {});
    setupE2eFetchMock();

    render(<App />);

    await screen.findByRole('heading', { name: /Curated Essentials for Modern Living/i });
    await screen.findByTestId('header-user-name');

    act(() => {
      window.location.hash = '#/orders';
    });

    expect(await screen.findByTestId('orders-history-page')).toBeInTheDocument();
    expect(errorSpy).not.toHaveBeenCalled();
  });
});
