import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { AdminOrdersPage } from './AdminOrdersPage';
import type { AuthUser } from '../types/auth';

const adminUser: AuthUser = {
  id: 99,
  email: 'admin@atelier.test',
  fullName: 'Atelier Admin',
  role: 'ADMIN',
};

const customerUser: AuthUser = {
  id: 2,
  email: 'buyer@atelier.test',
  fullName: 'Regular Buyer',
  role: 'CUSTOMER',
};

const sampleOrder = {
  orderNumber: 'ORD-ADM999',
  status: 'PAID',
  customerEmail: 'buyer@atelier.test',
  shippingAddress: '100 Mercer St, New York, NY 10012',
  subtotal: 290,
  shippingCost: 0,
  discountAmount: 0,
  totalAmount: 290,
  estimatedDelivery: 'Nov 30, 2026 – Dec 2, 2026',
  createdAt: '2026-11-25T16:00:00Z',
  items: [
    {
      productName: 'Tailored Merino Overcoat',
      variantInfo: 'Charcoal / M',
      unitPrice: 290,
      quantity: 1,
    },
  ],
};

describe('AdminOrdersPage', () => {
  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('blocks non-admin users with a forbidden state', () => {
    render(
      <AdminOrdersPage user={customerUser} onNavigateAuth={vi.fn()} onBackToShop={vi.fn()} />
    );
    expect(screen.getByTestId('admin-orders-forbidden')).toBeTruthy();
  });

  it('renders paginated order list with status filters and updates status to SHIPPED', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            content: [sampleOrder],
            page: 0,
            size: 10,
            totalElements: 1,
            totalPages: 1,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            content: [],
            page: 0,
            size: 10,
            totalElements: 0,
            totalPages: 1,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      );

    render(
      <AdminOrdersPage user={adminUser} onNavigateAuth={vi.fn()} onBackToShop={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByText('ORD-ADM999')).toBeTruthy();
    });

    fireEvent.click(screen.getByRole('button', { name: 'Shipped' }));

    await waitFor(() => {
      expect(fetchSpy).toHaveBeenCalledWith(
        expect.stringContaining('/api/admin/orders?status=SHIPPED'),
        expect.any(Object)
      );
    });
  });

  it('opens order detail and saves updated status to SHIPPED', async () => {
    const fetchSpy = vi
      .spyOn(globalThis, 'fetch')
      .mockResolvedValueOnce(
        new Response(
          JSON.stringify({
            content: [sampleOrder],
            page: 0,
            size: 10,
            totalElements: 1,
            totalPages: 1,
          }),
          { status: 200, headers: { 'Content-Type': 'application/json' } }
        )
      )
      .mockResolvedValueOnce(
        new Response(JSON.stringify({ ...sampleOrder, status: 'SHIPPED' }), {
          status: 200,
          headers: { 'Content-Type': 'application/json' },
        })
      );

    render(
      <AdminOrdersPage user={adminUser} onNavigateAuth={vi.fn()} onBackToShop={vi.fn()} />
    );

    await waitFor(() => {
      expect(screen.getByTestId('admin-order-row-ORD-ADM999')).toBeTruthy();
    });

    fireEvent.click(screen.getByTestId('admin-order-row-ORD-ADM999'));

    expect(screen.getByTestId('admin-order-detail')).toBeTruthy();
    expect(screen.getByText('Tailored Merino Overcoat')).toBeTruthy();
    expect(screen.getByText('100 Mercer St, New York, NY 10012')).toBeTruthy();

    fireEvent.change(screen.getByLabelText('Order status'), {
      target: { value: 'SHIPPED' },
    });
    fireEvent.click(screen.getByRole('button', { name: /save status/i }));

    await waitFor(() => {
      expect(screen.getByTestId('admin-detail-status').textContent).toBe('SHIPPED');
    });

    expect(fetchSpy).toHaveBeenCalledWith(
      '/api/admin/orders/ORD-ADM999/status',
      expect.objectContaining({
        method: 'PATCH',
        body: JSON.stringify({ status: 'SHIPPED' }),
      })
    );
  });
});
