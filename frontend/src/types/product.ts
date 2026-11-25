export interface ProductVariant {
  id: string;
  size: string;
  color: string;
  colorHex: string;
  price: number;
  stock: number;
  imageUrl: string;
}

export interface ProductReview {
  id: string;
  author: string;
  rating: number;
  date: string;
  title: string;
  comment: string;
  verifiedPurchase: boolean;
}

export interface Product {
  id: string;
  slug: string;
  name: string;
  category: string;
  basePrice: number;
  description: string;
  images: string[];
  variants: ProductVariant[];
  reviews: ProductReview[];
}

export interface CartItem {
  productId: string;
  slug: string;
  name: string;
  variantId: string;
  size: string;
  color: string;
  price: number;
  quantity: number;
  imageUrl: string;
}

export interface AppliedPromo {
  code: string;
  description: string;
  discountAmount: number;
}

export interface CartSyncPayload {
  items: CartItem[];
  promoCode: string | null;
}
