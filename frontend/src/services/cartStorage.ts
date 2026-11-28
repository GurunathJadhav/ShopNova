import type { AppliedPromo, CartItem, CartSyncPayload } from '../types/product';

export const CART_STORAGE_KEY = 'atelier_cart';
export const PROMO_STORAGE_KEY = 'atelier_promo';
export const AUTH_USER_KEY = 'atelier_user';

interface PromoRule {
  description: string;
  minSubtotal?: number;
  computeDiscount: (subtotal: number) => number;
}

const PROMO_RULES: Record<string, PromoRule> = {
  ATELIER10: {
    description: '10% off your order',
    computeDiscount: (subtotal) => Number((subtotal * 0.1).toFixed(2)),
  },
  WELCOME15: {
    description: '15% off welcome offer',
    computeDiscount: (subtotal) => Number((subtotal * 0.15).toFixed(2)),
  },
  SAVE20: {
    description: '$20 off orders $100+',
    minSubtotal: 100,
    computeDiscount: (subtotal) => Math.min(20, subtotal),
  },
};

export function isAuthenticated(): boolean {
  if (typeof window === 'undefined') return false;
  try {
    return Boolean(window.localStorage.getItem(AUTH_USER_KEY));
  } catch {
    return false;
  }
}

export function loadGuestCart(): CartItem[] {
  if (typeof window === 'undefined') return [];
  try {
    const raw = window.localStorage.getItem(CART_STORAGE_KEY);
    if (!raw) return [];
    const parsed = JSON.parse(raw);
    return Array.isArray(parsed) ? (parsed as CartItem[]) : [];
  } catch {
    return [];
  }
}

export function saveGuestCart(items: CartItem[]): void {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(CART_STORAGE_KEY, JSON.stringify(items));
  } catch {
    // Ignore storage quota errors
  }
}

export function loadGuestPromo(): string | null {
  if (typeof window === 'undefined') return null;
  try {
    return window.localStorage.getItem(PROMO_STORAGE_KEY);
  } catch {
    return null;
  }
}

export function saveGuestPromo(code: string | null): void {
  if (typeof window === 'undefined') return;
  try {
    if (code) {
      window.localStorage.setItem(PROMO_STORAGE_KEY, code);
    } else {
      window.localStorage.removeItem(PROMO_STORAGE_KEY);
    }
  } catch {
    // Ignore storage errors
  }
}

export function validatePromoCode(
  rawCode: string,
  subtotal: number
): { ok: true; promo: AppliedPromo } | { ok: false; error: string } {
  const code = rawCode.trim().toUpperCase();
  if (!code) {
    return { ok: false, error: 'Please enter a promo code.' };
  }
  const rule = PROMO_RULES[code];
  if (!rule) {
    return { ok: false, error: 'Invalid promo code. Try ATELIER10 or WELCOME15.' };
  }
  if (rule.minSubtotal && subtotal < rule.minSubtotal) {
    return {
      ok: false,
      error: `Minimum ₹${rule.minSubtotal.toFixed(2)} subtotal required for ${code}.`,
    };
  }
  return {
    ok: true,
    promo: {
      code,
      description: rule.description,
      discountAmount: rule.computeDiscount(subtotal),
    },
  };
}

export function computeCartTotals(items: CartItem[], promoCode: string | null) {
  const itemCount = items.reduce((sum, item) => sum + item.quantity, 0);
  const subtotal = Number(
    items.reduce((sum, item) => sum + item.price * item.quantity, 0).toFixed(2)
  );

  let appliedPromo: AppliedPromo | null = null;
  let promoNotice: string | null = null;

  if (promoCode && subtotal > 0) {
    const result = validatePromoCode(promoCode, subtotal);
    if (result.ok) {
      appliedPromo = result.promo;
    } else {
      promoNotice = result.error;
    }
  }

  const discountAmount = appliedPromo ? appliedPromo.discountAmount : 0;
  const total = Number(Math.max(0, subtotal - discountAmount).toFixed(2));

  return {
    itemCount,
    subtotal,
    discountAmount,
    total,
    appliedPromo,
    promoNotice,
  };
}

export async function fetchServerCart(): Promise<CartSyncPayload | null> {
  if (!isAuthenticated()) return null;
  const userId = window.localStorage.getItem(AUTH_USER_KEY) ?? 'guest';
  const res = await fetch('/api/cart', {
    headers: { 'X-User-Id': userId },
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
  return (await res.json()) as CartSyncPayload;
}

export async function syncServerCart(payload: CartSyncPayload): Promise<void> {
  if (!isAuthenticated()) return;
  const userId = window.localStorage.getItem(AUTH_USER_KEY) ?? 'guest';
  const res = await fetch('/api/cart', {
    method: 'PUT',
    headers: {
      'Content-Type': 'application/json',
      'X-User-Id': userId,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(`HTTP ${res.status}`);
  }
}
