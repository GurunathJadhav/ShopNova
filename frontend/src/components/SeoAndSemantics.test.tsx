/// <reference types="vite/client" />
import '@testing-library/jest-dom/vitest';
import { act, render, waitFor } from '@testing-library/react';
import { beforeEach, describe, expect, it, vi } from 'vitest';
import App from '../App';
import { MOCK_PRODUCTS } from '../data/mockProducts';
import { getRouteSeo, type RouteSeoInput } from '../utils/seo';

function getMetaContent(attribute: 'name' | 'property', key: string): string | null {
  const el = document.head.querySelector<HTMLMetaElement>(`meta[${attribute}="${key}"]`);
  return el ? el.getAttribute('content') : null;
}

describe('SEO meta tags and semantic HTML (T-s34e-seo)', () => {
  beforeEach(() => {
    window.location.hash = '';
    document.head.innerHTML = '';
    document.title = '';

    vi.stubGlobal(
      'fetch',
      vi.fn().mockResolvedValue({
        ok: true,
        json: async () => ({ status: 'UP', database: 'UP' }),
      })
    );
  });

  it('produces unique title, description, and Open Graph tags for every route', () => {
    const baseInput: RouteSeoInput = {
      authRoute: null,
      isAdminProductsRoute: false,
      isAdminOrdersRoute: false,
      isOrdersRoute: false,
      confirmationOrderNumber: null,
      isCheckout: false,
      selectedSlug: null,
      activeProduct: null,
    };

    const routes: RouteSeoInput[] = [
      baseInput,
      { ...baseInput, selectedSlug: MOCK_PRODUCTS[0].slug, activeProduct: MOCK_PRODUCTS[0] },
      { ...baseInput, isCheckout: true },
      { ...baseInput, confirmationOrderNumber: 'ORD-1001' },
      { ...baseInput, authRoute: 'login' },
      { ...baseInput, authRoute: 'signup' },
      { ...baseInput, authRoute: 'profile' },
      { ...baseInput, isOrdersRoute: true },
      { ...baseInput, isAdminProductsRoute: true },
      { ...baseInput, isAdminOrdersRoute: true },
    ];

    const results = routes.map(getRouteSeo);
    const titles = new Set(results.map((r) => r.title));
    const descriptions = new Set(results.map((r) => r.description));

    expect(titles.size).toBe(routes.length);
    expect(descriptions.size).toBe(routes.length);

    for (const seo of results) {
      expect(seo.title.length).toBeGreaterThan(5);
      expect(seo.description.length).toBeGreaterThan(15);
      expect(seo.ogTitle).toBe(seo.title);
      expect(seo.ogDescription).toBe(seo.description);
      expect(seo.ogImage).toMatch(/^(https?:\/\/|data:image\/)/);
    }
  });

  it('updates document.title and Open Graph meta tags on route navigation', async () => {
    render(<App />);

    await waitFor(() => {
      expect(document.title).toBe('ATELIER — Modern Minimalist Storefront');
    });

    expect(getMetaContent('name', 'description')).toContain('ATELIER');
    expect(getMetaContent('property', 'og:title')).toBe('ATELIER — Modern Minimalist Storefront');
    expect(getMetaContent('property', 'og:description')).toContain('minimalist fashion');
    expect(getMetaContent('property', 'og:image')).toMatch(/^https?:\/\//);

    act(() => {
      window.location.hash = '#/checkout';
      window.dispatchEvent(new HashChangeEvent('hashchange'));
    });

    await waitFor(() => {
      expect(document.title).toBe('Checkout | ATELIER');
    });
    expect(getMetaContent('property', 'og:title')).toBe('Checkout | ATELIER');
    expect(getMetaContent('name', 'description')).toContain('Stripe');
    expect(getMetaContent('property', 'og:description')).toContain('Complete your ATELIER purchase');
  });

  it('uses semantic HTML elements (header, nav, main, section, article, footer)', async () => {
    const { container } = render(<App />);

    await waitFor(() => {
      expect(container.querySelector('article')).toBeInTheDocument();
    });

    expect(container.querySelector('header')).toBeInTheDocument();
    expect(container.querySelector('nav')).toBeInTheDocument();
    expect(container.querySelector('main')).toBeInTheDocument();
    expect(container.querySelector('section')).toBeInTheDocument();
    expect(container.querySelector('footer')).toBeInTheDocument();
  });
});
