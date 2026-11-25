import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { OrderHistoryPage } from './OrderHistoryPage';
import type { AuthUser } from '../types/auth';

const mockUser: AuthUser = {
  id: 1,
  email: 'alex@example.com',
  fullName: 'Alex Rivera',
  role: 'CUSTOMER',
};

const mockOrders = [
  {
    orderNumber: 'ORD-ABC12345',
    status: 'SHIPPED',
    customerEmail: 'alex@example.com',
    shippingAddress: '450 Sutter St, San Francisco, CA 94108',
    subtotal: 290,
    shippingCost: 0,
    discountAmount: 0,
    totalAmount: 290,
    estimatedDelivery: 'Nov 29, 2026 – Dec 1, 2026',
    createdAt: '2026-11-25T14:30:00Z',
    items: [
      {
        productName: 'Tailored Merino Overcoat',
        variantInfo: 'Charcoal / M',
        unitPrice: 290,
        quantity: 1,
      },
    ],
  },
];

describe('OrderHistoryPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('shows sign-in prompt when unauthenticated', () => {
    render(
      <OrderHistoryPage user={null} onNavigateAuth={vi.fn()} onShopNow={vi.fn()} />
    );
    expect(screen.getByTestId('orders-unauthenticated')).toBeTruthy();
    expect(screen.getByRole('button', { name: /sign in/i })).toBeTruthy();
  });

  it('displays past orders with order number, date, status, and total and opens detail view on click', async () => {
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify(mockOrders), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    render(
      <OrderHistoryPage user={mockUser} onNavigateAuth={vi.fn()} onShopNow={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByText('ORD-ABC12345')).toBeTruthy();
    });

    expect(screen.getByText('SHIPPED')).toBeTruthy();
    expect(screen.getByText('$290.00')).toBeTruthy();
    expect(screen.getByText(/Nov 25, 2026/i)).toBeTruthy();

    fireEvent.click(screen.getByTestId('order-card-ORD-ABC12345'));

    expect(screen.getByTestId('order-detail-view')).toBeTruthy();
    expect(screen.getByText('Tailored Merino Overcoat')).toBeTruthy();
    expect(screen.getByText(/Qty: 1 × \$290\.00/i)).toBeTruthy();
    expect(screen.getByText('450 Sutter St, San Francisco, CA 94108')).toBeTruthy();
    expect(screen.getByTestId('order-status-timeline')).toBeTruthy();
    expect(screen.getByText('Order Placed')).toBeTruthy();
    expect(screen.getByText('Shipped')).toBeTruthy();
  });

  it('shows friendly empty state with Shop Now link when user has no orders', async () => {
    const onShopNow = vi.fn();
    vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce(
      new Response(JSON.stringify([]), {
        status: 200,
        headers: { 'Content-Type': 'application/json' },
      })
    );

    render(
      <OrderHistoryPage user={mockUser} onNavigateAuth={vi.fn()} onShopNow={onShopNow} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('orders-empty-state')).toBeTruthy();
    });

    const shopBtn = screen.getByRole('button', { name: /shop now/i });
    fireEvent.click(shopBtn);
    expect(onShopNow).toHaveBeenCalledTimes(1);
  });

  it('shows error state and allows retry when fetch fails', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(new Response('Server Error', { status: 500 }))
      .mockResolvedValueOnce(
        new Response(JSON.stringify(mockOrders), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    render(
      <OrderHistoryPage user={mockUser} onNavigateAuth={vi.fn()} onShopNow={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('orders-error-state')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: /try again/i }));

    await waitFor(() => {
      expect(screen.getByText('ORD-ABC12345')).toBeTruthy();
    });
    expect(fetchSpy).toHaveBeenCalledTimes(2);
  });
});
