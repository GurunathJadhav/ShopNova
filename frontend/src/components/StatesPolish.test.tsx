import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MOCK_PRODUCTS } from '../data/mockProducts';
import { OrderConfirmationPage } from './OrderConfirmationPage';
import { OrderHistoryPage } from './OrderHistoryPage';
import { ProductDetailPage } from './ProductDetailPage';
import { StorefrontHomepage } from './StorefrontHomepage';
import { EmptyState, ErrorState } from './ui/StateFeedback';

describe('Empty, loading, and error states across views (T-8tth-states-polish)', () => {
  it('renders skeleton loaders (not spinners) when StorefrontHomepage is loading products', () => {
    render(
      <StorefrontHomepage
        products={[]}
        productsLoading={true}
        productsError={null}
        onRetryProducts={vi.fn()}
        health={null}
        healthLoading={false}
        healthError={null}
        onRetryHealth={vi.fn()}
        onSelectProduct={vi.fn()}
      />
    );

    const skeleton = screen.getByTestId('catalog-skeleton');
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveAttribute('aria-busy', 'true');
  });

  it('renders user-friendly error state with Retry button on StorefrontHomepage when products fail to load', () => {
    const onRetryProducts = vi.fn();
    render(
      <StorefrontHomepage
        products={[]}
        productsLoading={false}
        productsError="Unable to reach catalog service."
        onRetryProducts={onRetryProducts}
        health={null}
        healthLoading={false}
        healthError={null}
        onRetryHealth={vi.fn()}
        onSelectProduct={vi.fn()}
      />
    );

    const errBox = screen.getByTestId('catalog-error');
    expect(errBox).toHaveAttribute('role', 'alert');
    expect(screen.getByText("Couldn't load products")).toBeInTheDocument();
    expect(screen.getByText('Unable to reach catalog service.')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
    expect(onRetryProducts).toHaveBeenCalledTimes(1);
  });

  it('renders empty state with icon, message, and Clear Filters CTA when StorefrontHomepage search has no matches', () => {
    vi.useFakeTimers();
    render(
      <StorefrontHomepage
        products={MOCK_PRODUCTS}
        health={null}
        healthLoading={false}
        healthError={null}
        onRetryHealth={vi.fn()}
        onSelectProduct={vi.fn()}
      />
    );

    const searchInput = screen.getByRole('searchbox', { name: /Search products/i });
    fireEvent.change(searchInput, { target: { value: 'nonexistent-item-xyz' } });

    act(() => {
      vi.advanceTimersByTime(350);
    });

    expect(screen.getByTestId('catalog-empty')).toBeInTheDocument();
    expect(screen.getByText(/No products match "nonexistent-item-xyz"/i)).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: /Clear Filters/i }));
    expect(screen.queryByTestId('catalog-empty')).not.toBeInTheDocument();
    vi.useRealTimers();
  });

  it('renders skeleton loader on OrderConfirmationPage when loading', () => {
    render(
      <OrderConfirmationPage
        order={null}
        loading={true}
        error={null}
        onRetry={vi.fn()}
        onContinueShopping={vi.fn()}
      />
    );

    const skeleton = screen.getByTestId('confirmation-skeleton');
    expect(skeleton).toBeInTheDocument();
    expect(skeleton).toHaveAttribute('aria-busy', 'true');
  });

  it('renders error state with Retry and Continue Shopping on OrderConfirmationPage when order fails', () => {
    const onRetry = vi.fn();
    const onContinueShopping = vi.fn();
    render(
      <OrderConfirmationPage
        order={null}
        loading={false}
        error="Order confirmation not found"
        onRetry={onRetry}
        onContinueShopping={onContinueShopping}
      />
    );

    const errBox = screen.getByTestId('confirmation-error');
    expect(errBox).toHaveAttribute('role', 'alert');
    expect(screen.getByText('Order confirmation not found')).toBeInTheDocument();

    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);

    fireEvent.click(screen.getByRole('button', { name: /Continue Shopping/i }));
    expect(onContinueShopping).toHaveBeenCalledTimes(1);
  });

  it('renders skeleton and error retry states on ProductDetailPage', () => {
    const onRetry = vi.fn();
    const { rerender } = render(
      <ProductDetailPage
        product={null}
        loading={true}
        error={null}
        onRetry={onRetry}
        onBack={vi.fn()}
        onAddToCart={vi.fn()}
      />
    );

    expect(screen.getByLabelText('Loading product')).toHaveAttribute('aria-busy', 'true');

    rerender(
      <ProductDetailPage
        product={null}
        loading={false}
        error="Product service unavailable"
        onRetry={onRetry}
        onBack={vi.fn()}
        onAddToCart={vi.fn()}
      />
    );

    expect(screen.getByRole('alert')).toHaveTextContent('Product service unavailable');
    fireEvent.click(screen.getByRole('button', { name: /Retry/i }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders EmptyState and ErrorState with icon, message, and CTA', () => {
    const onAction = vi.fn();
    const onRetry = vi.fn();
    render(
      <div>
        <EmptyState
          title="No items found"
          description="Try clearing your filters."
          actionLabel="Reset"
          onAction={onAction}
          testId="shared-empty"
        />
        <ErrorState
          title="Load failed"
          message="Network timeout"
          onRetry={onRetry}
          testId="shared-error"
        />
      </div>
    );

    expect(screen.getByTestId('shared-empty')).toBeInTheDocument();
    expect(screen.getByText('No items found')).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Reset' }));
    expect(onAction).toHaveBeenCalledTimes(1);

    expect(screen.getByTestId('shared-error')).toHaveAttribute('role', 'alert');
    fireEvent.click(screen.getByRole('button', { name: 'Retry' }));
    expect(onRetry).toHaveBeenCalledTimes(1);
  });

  it('renders empty state with Shop Now CTA on OrderHistoryPage when user has no orders', async () => {
    const fetchSpy = vi.spyOn(globalThis, 'fetch').mockResolvedValueOnce({
      ok: true,
      json: async () => [],
    } as Response);

    const onShopNow = vi.fn();
    render(
      <OrderHistoryPage
        user={{ id: 1, email: 'a@b.com', fullName: 'Test User', role: 'CUSTOMER' }}
        onNavigateAuth={vi.fn()}
        onShopNow={onShopNow}
      />
    );

    const empty = await screen.findByTestId('orders-empty-state');
    expect(empty).toBeInTheDocument();
    fireEvent.click(screen.getByRole('button', { name: 'Shop Now' }));
    expect(onShopNow).toHaveBeenCalledTimes(1);

    fetchSpy.mockRestore();
  });
});
