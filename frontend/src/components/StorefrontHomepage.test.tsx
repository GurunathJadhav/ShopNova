import '@testing-library/jest-dom/vitest';
import { act, fireEvent, render, screen, within } from '@testing-library/react';
import { afterEach, describe, expect, it, vi } from 'vitest';
import { MOCK_PRODUCTS } from '../data/mockProducts';
import { StorefrontHomepage } from './StorefrontHomepage';

afterEach(() => {
  vi.useRealTimers();
});

describe('StorefrontHomepage (T-36pq-homepage)', () => {
  it('renders hero banner, at least 2 featured collections, and category navigation bar', () => {
    render(
      <StorefrontHomepage
        products={MOCK_PRODUCTS}
        health={{ status: 'UP', service: 'test-adm-app-backend', database: 'UP' }}
        healthLoading={false}
        healthError={null}
        onRetryHealth={vi.fn()}
        onSelectProduct={vi.fn()}
      />
    );

    expect(
      screen.getByRole('heading', { name: /Curated Essentials for Modern Living/i })
    ).toBeInTheDocument();

    expect(screen.getByRole('heading', { name: /Featured Collections/i })).toBeInTheDocument();
    expect(screen.getByTestId('collection-card-outerwear')).toBeInTheDocument();
    expect(screen.getByTestId('collection-card-shirts')).toBeInTheDocument();
    expect(screen.getByTestId('collection-card-trousers')).toBeInTheDocument();

    const categoryNav = screen.getByRole('navigation', { name: /Product categories/i });
    expect(within(categoryNav).getByRole('button', { name: /All/i })).toHaveAttribute(
      'aria-pressed',
      'true'
    );
    expect(within(categoryNav).getByRole('button', { name: /Outerwear/i })).toBeInTheDocument();
    expect(within(categoryNav).getByRole('button', { name: /Shirts/i })).toBeInTheDocument();
    expect(within(categoryNav).getByRole('button', { name: /Trousers/i })).toBeInTheDocument();
  });

  it('filters the product grid when clicking a category or featured collection', () => {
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

    expect(screen.getByTestId('catalog-count')).toHaveTextContent('3 items');

    const categoryNav = screen.getByRole('navigation', { name: /Product categories/i });
    fireEvent.click(within(categoryNav).getByRole('button', { name: /Shirts/i }));

    expect(screen.getByTestId('catalog-count')).toHaveTextContent('1 item');
    expect(screen.getByRole('button', { name: /Relaxed Linen Overshirt/i })).toBeInTheDocument();
    expect(
      screen.queryByRole('button', { name: /Tailored Merino Overcoat/i })
    ).not.toBeInTheDocument();

    fireEvent.click(screen.getByTestId('collection-card-outerwear'));
    expect(screen.getByTestId('catalog-count')).toHaveTextContent('1 item');
    expect(screen.getByRole('button', { name: /Tailored Merino Overcoat/i })).toBeInTheDocument();

    fireEvent.click(within(categoryNav).getByRole('button', { name: /All/i }));
    expect(screen.getByTestId('catalog-count')).toHaveTextContent('3 items');
  });

  it('provides accessible touch-friendly controls and invokes onSelectProduct when a card is clicked', () => {
    const onSelectProduct = vi.fn();
    render(
      <StorefrontHomepage
        products={MOCK_PRODUCTS}
        health={null}
        healthLoading={false}
        healthError={null}
        onRetryHealth={vi.fn()}
        onSelectProduct={onSelectProduct}
      />
    );

    const categoryNav = screen.getByRole('navigation', { name: /Product categories/i });
    const buttons = within(categoryNav).getAllByRole('button');
    expect(buttons.length).toBeGreaterThanOrEqual(3);

    fireEvent.click(screen.getByRole('button', { name: /Pleated Wool Trouser/i }));
    expect(onSelectProduct).toHaveBeenCalledWith('pleated-wool-trouser');
  });

  it('debounces search input by 300ms and matches product name or description (T-qqsn-search-sort)', () => {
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
    fireEvent.change(searchInput, { target: { value: 'flax' } });

    // Before 300ms, results should still show all 3 items
    act(() => {
      vi.advanceTimersByTime(200);
    });
    expect(screen.getByTestId('catalog-count')).toHaveTextContent('3 items');

    // After 300ms total, description match filters to Relaxed Linen Overshirt
    act(() => {
      vi.advanceTimersByTime(100);
    });
    expect(screen.getByTestId('catalog-count')).toHaveTextContent('1 item');
    expect(screen.getByRole('button', { name: /Relaxed Linen Overshirt/i })).toBeInTheDocument();
  });

  it('sorts products by price low-high, price high-low, and newest (T-qqsn-search-sort)', () => {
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

    const sortSelect = screen.getByRole('combobox', { name: /Sort products/i });
    const getProductTitles = () =>
      screen
        .getAllByRole('button')
        .filter((btn) => btn.classList.contains('product-card'))
        .map((btn) => btn.querySelector('h3')?.textContent);

    fireEvent.change(sortSelect, { target: { value: 'price-asc' } });
    expect(getProductTitles()).toEqual([
      'Relaxed Linen Overshirt',
      'Pleated Wool Trouser',
      'Tailored Merino Overcoat',
    ]);

    fireEvent.change(sortSelect, { target: { value: 'price-desc' } });
    expect(getProductTitles()).toEqual([
      'Tailored Merino Overcoat',
      'Pleated Wool Trouser',
      'Relaxed Linen Overshirt',
    ]);

    fireEvent.change(sortSelect, { target: { value: 'newest' } });
    expect(getProductTitles()).toEqual([
      'Pleated Wool Trouser',
      'Relaxed Linen Overshirt',
      'Tailored Merino Overcoat',
    ]);
  });

  it('renders a friendly empty state with Clear Filters action when search has no matches (T-qqsn-search-sort)', () => {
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
    fireEvent.change(searchInput, { target: { value: 'nonexistent-garment' } });
    act(() => {
      vi.advanceTimersByTime(300);
    });

    const emptyState = screen.getByTestId('catalog-empty');
    expect(emptyState).toHaveTextContent(/No products match "nonexistent-garment"/i);
    expect(emptyState).toHaveTextContent(/clearing filters/i);

    fireEvent.click(within(emptyState).getByRole('button', { name: /Clear Filters/i }));
    expect(screen.getByTestId('catalog-count')).toHaveTextContent('3 items');
    expect(searchInput).toHaveValue('');
  });
});
