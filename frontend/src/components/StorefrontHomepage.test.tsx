import '@testing-library/jest-dom/vitest';
import { fireEvent, render, screen, within } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';
import { MOCK_PRODUCTS } from '../data/mockProducts';
import { StorefrontHomepage } from './StorefrontHomepage';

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
});
