import type { Product } from '../types/product';

export interface SeoMetadata {
  title: string;
  description: string;
  ogTitle: string;
  ogDescription: string;
  ogImage: string;
  ogType?: 'website' | 'product';
}

export interface RouteSeoInput {
  authRoute: 'login' | 'signup' | 'profile' | null;
  isAdminProductsRoute: boolean;
  isAdminOrdersRoute: boolean;
  isOrdersRoute: boolean;
  confirmationOrderNumber: string | null;
  isCheckout: boolean;
  selectedSlug: string | null;
  activeProduct: Product | null;
}

export const DEFAULT_OG_IMAGE =
  'https://images.unsplash.com/photo-1591047139829-d91aecb6caea?auto=format&fit=crop&w=1200&q=80';

function upsertMetaTag(
  attribute: 'name' | 'property',
  key: string,
  content: string
): void {
  if (typeof document === 'undefined') return;
  let element = document.head.querySelector<HTMLMetaElement>(
    `meta[${attribute}="${key}"]`
  );
  if (!element) {
    element = document.createElement('meta');
    element.setAttribute(attribute, key);
    document.head.appendChild(element);
  }
  element.setAttribute('content', content);
}

/**
 * Updates document.title and standard + Open Graph meta tags in document.head.
 */
export function updatePageSeo(meta: SeoMetadata): void {
  if (typeof document === 'undefined') return;

  document.title = meta.title;
  upsertMetaTag('name', 'description', meta.description);
  upsertMetaTag('property', 'og:type', meta.ogType ?? 'website');
  upsertMetaTag('property', 'og:title', meta.ogTitle);
  upsertMetaTag('property', 'og:description', meta.ogDescription);
  upsertMetaTag('property', 'og:image', meta.ogImage);
}

/**
 * Computes unique SEO and Open Graph metadata for the active storefront route.
 */
export function getRouteSeo(input: RouteSeoInput): SeoMetadata {
  if (input.authRoute === 'login') {
    const title = 'Sign In | ATELIER';
    const description =
      'Sign in to your ATELIER account to view orders, saved details, and faster checkout.';
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (input.authRoute === 'signup') {
    const title = 'Create Account | ATELIER';
    const description =
      'Join ATELIER to track your orders, save preferences, and enjoy streamlined checkout.';
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (input.authRoute === 'profile') {
    const title = 'My Profile | ATELIER';
    const description =
      'Manage your ATELIER customer profile, account details, and order preferences.';
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (input.isAdminProductsRoute) {
    const title = 'Admin Products | ATELIER';
    const description =
      'Manage ATELIER product catalog, pricing, variants, and inventory levels.';
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (input.isAdminOrdersRoute) {
    const title = 'Admin Orders | ATELIER';
    const description =
      'Review customer orders and update fulfillment statuses in the ATELIER admin dashboard.';
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (input.isOrdersRoute) {
    const title = 'My Orders | ATELIER';
    const description =
      'Track your ATELIER order history, shipment progress, and itemized receipts.';
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (input.confirmationOrderNumber) {
    const title = `Order Confirmation ${input.confirmationOrderNumber} | ATELIER`;
    const description = `Order ${input.confirmationOrderNumber} is confirmed. Review your ATELIER order summary and delivery details.`;
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (input.isCheckout) {
    const title = 'Checkout | ATELIER';
    const description =
      'Complete your ATELIER purchase with shipping options and secure Stripe payment.';
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
    };
  }

  if (input.selectedSlug) {
    if (input.activeProduct) {
      const title = `${input.activeProduct.name} | ATELIER`;
      const description =
        input.activeProduct.description ||
        `Shop ${input.activeProduct.name} in ${input.activeProduct.category} at ATELIER.`;
      return {
        title,
        description,
        ogTitle: title,
        ogDescription: description,
        ogImage: input.activeProduct.images[0] || DEFAULT_OG_IMAGE,
        ogType: 'product',
      };
    }

    const readableSlug = input.selectedSlug.replace(/-/g, ' ');
    const title = `${readableSlug} | ATELIER`;
    const description = `Explore ${readableSlug} details, sizing, and availability at ATELIER.`;
    return {
      title,
      description,
      ogTitle: title,
      ogDescription: description,
      ogImage: DEFAULT_OG_IMAGE,
      ogType: 'product',
    };
  }

  const title = 'ATELIER — Modern Minimalist Storefront';
  const description =
    'ATELIER — Modern minimalist fashion storefront featuring curated outerwear, knitwear, and tailoring.';
  return {
    title,
    description,
    ogTitle: title,
    ogDescription: description,
    ogImage: DEFAULT_OG_IMAGE,
    ogType: 'website',
  };
}
