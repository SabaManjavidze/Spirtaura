/**
 * Row types mirroring supabase/migrations/0001_commerce_schema.sql.
 * Hand-written (lean) — keep in sync when the schema changes.
 */

import type { ProductCategory } from '@content/products';

/** DB adds two commerce-only categories on top of content/products.ts. */
export type DbProductCategory = ProductCategory | 'gift' | 'accessory';

export type OrderStatus = 'pending' | 'paid' | 'fulfilled' | 'cancelled';
export type PaymentMethod = 'tbc_ipay' | 'bank_transfer' | 'cod';
export type CartStatus = 'open' | 'converted' | 'abandoned';
export type DiscountKind = 'first_order' | 'repeat_customer' | 'manual';
export type CrossSellKind = 'cross_sell' | 'fbt';
export type UserRole = 'customer' | 'admin';

export type LocalizedText = { ka: string; en: string };

export interface ProductRow {
  id: string;
  slug: string;
  category: DbProductCategory;
  name: LocalizedText;
  short_description: LocalizedText;
  long_description: LocalizedText | null;
  abv: number | null;
  image: string;
  is_bundle: boolean;
  active: boolean;
  sort: number;
  created_at: string;
  updated_at: string;
}

export interface ProductVariantRow {
  id: string;
  product_id: string;
  sku: string | null;
  size_ml: number | null;
  /** null = owner has not set a price yet — hide the buy button. */
  price_gel: number | null;
  compare_at_price_gel: number | null;
  stock_qty: number;
  is_default: boolean;
  created_at: string;
  updated_at: string;
}

export interface BundleItemRow {
  bundle_product_id: string;
  component_variant_id: string;
  qty: number;
}

export interface CrossSellRow {
  product_id: string;
  related_product_id: string;
  kind: CrossSellKind;
  sort: number;
}

export interface LimitedBatchRow {
  id: string;
  product_id: string;
  label: LocalizedText;
  ends_at: string;
  qty_total: number | null;
  qty_remaining: number | null;
  active: boolean;
  created_at: string;
}

export interface ProfileRow {
  id: string;
  email: string | null;
  full_name: string | null;
  phone: string | null;
  role: UserRole;
  created_at: string;
}

export interface DiscountCodeRow {
  code: string;
  kind: DiscountKind;
  percent_off: number | null;
  amount_off_gel: number | null;
  min_subtotal_gel: number | null;
  expires_at: string | null;
  max_uses: number | null;
  used_count: number;
  active: boolean;
  created_at: string;
}

export interface EmailCaptureRow {
  id: string;
  email: string;
  source: string;
  discount_code: string | null;
  created_at: string;
}

export interface CartRow {
  id: string;
  user_id: string | null;
  email: string | null;
  status: CartStatus;
  abandoned_email_sent_at: string | null;
  created_at: string;
  updated_at: string;
}

export interface CartItemRow {
  id: string;
  cart_id: string;
  variant_id: string;
  qty: number;
  created_at: string;
}

export interface OrderRow {
  id: string;
  order_number: string;
  user_id: string | null;
  email: string;
  phone: string;
  customer_name: string;
  shipping_address: string;
  city: string;
  region: string | null;
  shipping_zone: string;
  shipping_fee_gel: number;
  subtotal_gel: number;
  discount_gel: number;
  total_gel: number;
  discount_code: string | null;
  payment_method: PaymentMethod;
  status: OrderStatus;
  age_confirmed: boolean;
  is_gift: boolean;
  gift_message: string | null;
  customer_note: string | null;
  tbc_payment_id: string | null;
  created_at: string;
  paid_at: string | null;
  fulfilled_at: string | null;
  cancelled_at: string | null;
}

export interface OrderItemRow {
  id: string;
  order_id: string;
  variant_id: string | null;
  product_slug: string;
  product_name: LocalizedText;
  size_ml: number | null;
  unit_price_gel: number;
  qty: number;
}

export interface ReviewRow {
  id: string;
  product_id: string;
  user_id: string | null;
  author_name: string;
  rating: number;
  body: string | null;
  approved: boolean;
  created_at: string;
}
