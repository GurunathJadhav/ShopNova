import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import { AdminProductsPage } from './AdminProductsPage';
import type { AuthUser } from '../types/auth';
import type { Product } from '../types/product';

const ADMIN_USER: AuthUser = {
  id: 1,
  fullName: 'Atelier Admin',
  email: 'admin@atelier.test',
  role: 'ADMIN',
};

const CUSTOMER_USER: AuthUser = {
  id: 2,
  fullName: 'Regular Buyer',
  email: 'buyer@atelier.test',
  role: 'CUSTOMER',
};

const SAMPLE_PRODUCT: Product = {
  id: 'prod-coat-1',
  slug: 'merino-overcoat',
  name: 'Merino Overcoat',
  category: 'Outerwear',
  basePrice: 280,
  description: 'Tailored wool overcoat.',
  images: ['https://example.com/coat.jpg'],
  variants: [
    {
      id: 'var-coat-m',
      size: 'M',
      color: 'Charcoal',
      colorHex: '#374151',
      price: 280,
      stock: 12,
      imageUrl: 'https://example.com/coat.jpg',
    },
  ],
  reviews: [],
};

describe('AdminProductsPage', () => {
  beforeEach(() => {
    vi.restoreAllMocks();
  });

  it('requires authentication and ADMIN role', () => {
    const { rerender } = render(
      <AdminProductsPage
        user={null}
        onNavigateAuth={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );
    expect(screen.getByTestId('admin-products-unauthenticated')).toBeInTheDocument();

    rerender(
      <AdminProductsPage
        user={CUSTOMER_USER}
        onNavigateAuth={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );
    expect(screen.getByTestId('admin-products-forbidden')).toBeInTheDocument();
  });

  it('renders paginated product table with search, sort, and Create Product button', async () => {
    const fetchMock = vi.fn().mockResolvedValue({
      ok: true,
      json: async () => ({
        content: [SAMPLE_PRODUCT],
        page: 0,
        size: 10,
        totalElements: 1,
        totalPages: 1,
      }),
    });
    vi.stubGlobal('fetch', fetchMock);

    render(
      <AdminProductsPage
        user={ADMIN_USER}
        onNavigateAuth={vi.fn()}
        onBackToShop={vi.fn()}
      />
    );

    expect(await screen.findByTestId('admin-products-table')).toBeInTheDocument();
    expect(screen.getByText('Merino Overcoat')).toBeInTheDocument();
    expect(screen.getByTestId('admin-create-product-btn')).toBeInTheDocument();
    expect(screen.getByLabelText('Search products')).toBeInTheDocument();
    expect(screen.getByLabelText('Sort products')).toBeInTheDocument();

    fireEvent.change(screen.getByLabelText('Sort products'), {
      target: { value: 'price_asc' },
    });
    await waitFor(() => {
      expect(fetchMock).toHaveBeenLastCalledWith(
        expect.stringContaining('sort=price_asc'),
        expect.objectContaining({ credentials: 'include' })
      );
    });
  });

  it('creates a product and updates variant stock, notifying storefront', async () => {
    const createdProduct: Product = {
      id: 'prod-knit-2',
      slug: 'cashmere-crewneck',
      name: 'Cashmere Crewneck',
      category: 'Knitwear',
      basePrice: 195,
      description: 'Soft knit sweater.',
      images: ['https://example.com/knit.jpg'],
      variants: [
        {
          id: 'var-knit-m',
          size: 'M',
          color: 'Black',
          colorHex: '#111827',
          price: 195,
          stock: 10,
          imageUrl: 'https://example.com/knit.jpg',
        },
      ],
      reviews: [],
    };

    const updatedStockProduct: Product = {
      ...createdProduct,
      variants: [{ ...createdProduct.variants[0], stock: 4 }],
    };

    let listCalls = 0;
    const fetchMock = vi.fn(async (input: RequestInfo | URL, init?: RequestInit) => {
      const url = String(input);
      const method = init?.method || 'GET';
      if (url.startsWith('/api/admin/products?') && method === 'GET') {
        listCalls += 1;
        return {
          ok: true,
          json: async () => ({
            content: listCalls === 1 ? [SAMPLE_PRODUCT] : [SAMPLE_PRODUCT, createdProduct],
            page: 0,
            size: 10,
            totalElements: listCalls === 1 ? 1 : 2,
            totalPages: 1,
          }),
        };
      }
      if (url === '/api/admin/products' && method === 'POST') {
        return {
          ok: true,
          json: async () => createdProduct,
        };
      }
      if (url.includes('/variants/var-knit-m/stock') && method === 'PATCH') {
        return {
          ok: true,
          json: async () => updatedStockProduct,
        };
      }
      return { ok: false, json: async () => ({}) };
    });
    vi.stubGlobal('fetch', fetchMock);

    const onProductsChanged = vi.fn();

    render(
      <AdminProductsPage
        user={ADMIN_USER}
        onNavigateAuth={vi.fn()}
        onBackToShop={vi.fn()}
        onProductsChanged={onProductsChanged}
      />
    );

    await screen.findByTestId('admin-products-table');

    fireEvent.click(screen.getByTestId('admin-create-product-btn'));
    fireEvent.change(screen.getByLabelText('Product Name'), {
      target: { value: 'Cashmere Crewneck' },
    });
    fireEvent.change(screen.getByLabelText('Category'), {
      target: { value: 'Knitwear' },
    });
    fireEvent.change(screen.getByLabelText('Base Price ($)'), {
      target: { value: '195' },
    });
    fireEvent.change(screen.getByLabelText('Description'), {
      target: { value: 'Soft knit sweater.' },
    });
    fireEvent.change(screen.getByLabelText('Image URLs (one per line or comma-separated)'), {
      target: { value: 'https://example.com/knit.jpg' },
    });

    fireEvent.click(screen.getByRole('button', { name: 'Save Product' }));

    expect(await screen.findByText('Cashmere Crewneck')).toBeInTheDocument();
    expect(onProductsChanged).toHaveBeenCalledTimes(1);

    // Edit variant stock inline
    fireEvent.click(screen.getByTestId('edit-stock-var-knit-m'));
    const stockInput = screen.getByLabelText('Stock for Cashmere Crewneck M Black');
    fireEvent.change(stockInput, { target: { value: '4' } });
    fireEvent.click(screen.getByLabelText('Save stock'));

    await waitFor(() => {
      expect(screen.getByText('4 in stock')).toBeInTheDocument();
    });
    expect(onProductsChanged).toHaveBeenCalledTimes(2);
  });
});
