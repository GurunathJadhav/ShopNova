import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, waitFor } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { MOCK_PRODUCTS } from '../data/mockProducts';
import { ProductDetailPage } from './ProductDetailPage';

describe('ProductDetailPage & Catalog Navigation', () => {
  afterEach(() => {
    vi.restoreAllMocks();
    window.localStorage.clear();
    window.location.hash = '';
  });

  it('navigates from a product card to PDP with gallery, details, and stock badge', async () => {
    vi.spyOn(globalThis, 'fetch').mockImplementation(async (input) => {
      const url = typeof input === 'string' ? input : input.toString();
      if (url.includes('/api/health')) {
        return {
          ok: true,
          json: async () => ({ status: 'UP', service: 'test-adm-app-backend', database: 'UP' }),
        } as Response;
      }
      if (url.includes('/api/products/tailored-merino-overcoat')) {
        return { ok: true, json: async () => MOCK_PRODUCTS[0] } as Response;
      }
      return { ok: true, json: async () => MOCK_PRODUCTS } as Response;
    });

    render(<App />);

    const card = await screen.findByRole('button', { name: /Tailored Merino Overcoat/i });
    fireEvent.click(card);

    await waitFor(() => {
      expect(
        screen.getByRole('heading', { name: /Tailored Merino Overcoat/i })
      ).toBeInTheDocument();
    });

    expect(screen.getByRole('list', { name: /Product thumbnails/i })).toBeInTheDocument();
    expect(screen.getByTestId('pdp-price')).toHaveTextContent('₹280.00');
    expect(screen.getByTestId('stock-badge')).toHaveTextContent('In Stock');
    expect(screen.getByText(/Double-faced Italian merino wool overcoat/i)).toBeInTheDocument();

    const thumb2 = screen.getByRole('button', { name: /View image 2 of/i });
    fireEvent.click(thumb2);
    expect(thumb2).toHaveAttribute('aria-pressed', 'true');
  });

  it('updates price, stock status, and main image when selecting variants', () => {
    const onAddToCart = vi.fn();
    render(
      <ProductDetailPage
        product={MOCK_PRODUCTS[0]}
        onBack={vi.fn()}
        onAddToCart={onAddToCart}
      />
    );

    expect(screen.getByTestId('pdp-price')).toHaveTextContent('₹280.00');
    expect(screen.getByTestId('stock-badge')).toHaveTextContent('In Stock');

    fireEvent.click(screen.getByRole('radio', { name: /Color Oatmeal/i }));
    expect(screen.getByTestId('pdp-price')).toHaveTextContent('₹290.00');
    const mainImg = screen.getByAltText(/Tailored Merino Overcoat main view/i) as HTMLImageElement;
    expect(decodeURIComponent(mainImg.src)).toContain('OATMEAL');

    fireEvent.click(screen.getByRole('radio', { name: 'M' }));
    expect(screen.getByTestId('stock-badge')).toHaveTextContent('Low Stock (2 left)');

    fireEvent.click(screen.getByRole('radio', { name: /Color Charcoal/i }));
    fireEvent.click(screen.getByRole('radio', { name: 'L' }));
    expect(screen.getByTestId('pdp-price')).toHaveTextContent('₹295.00');
    expect(screen.getByTestId('stock-badge')).toHaveTextContent('Out of Stock');
    expect(screen.getByRole('button', { name: /Out of Stock/i })).toBeDisabled();
  });

  it('displays average rating, review count, 3 most recent reviews, and expands on View All', () => {
    render(
      <ProductDetailPage
        product={MOCK_PRODUCTS[0]}
        onBack={vi.fn()}
        onAddToCart={vi.fn()}
      />
    );

    expect(screen.getByTestId('reviews-summary')).toHaveTextContent('4.8 out of 5 · 4 reviews');
    expect(screen.getByText('Immaculate drape and warmth')).toBeInTheDocument();
    expect(screen.getByText('Clean tailoring')).toBeInTheDocument();
    expect(screen.getByText('Oatmeal shade is gorgeous')).toBeInTheDocument();
    expect(screen.queryByText('My go-to winter layer')).not.toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /View All \(4\)/i }));
    expect(screen.getByText('My go-to winter layer')).toBeInTheDocument();
  });

  it('adds selected variant to cart with chosen quantity', () => {
    const onAddToCart = vi.fn();
    render(
      <ProductDetailPage
        product={MOCK_PRODUCTS[0]}
        onBack={vi.fn()}
        onAddToCart={onAddToCart}
      />
    );

    fireEvent.click(screen.getByRole('button', { name: /Increase quantity/i }));
    fireEvent.click(screen.getByRole('button', { name: /Add to Cart/i }));

    expect(onAddToCart).toHaveBeenCalledTimes(1);
    expect(onAddToCart).toHaveBeenCalledWith(
      expect.objectContaining({
        productId: 'prod-merino-coat',
        color: 'Charcoal',
        size: 'S',
        quantity: 2,
        price: 280,
      })
    );
  });
});
