import type { LocalizedText } from "@/lib/supabase/types";

/** Minimal cart item — the only thing persisted/trusted across boundaries. */
export type CartItemInput = {
  variantId: string;
  qty: number;
};

/** Display line kept client-side; always re-validated server-side at order time. */
export type CartLine = {
  variantId: string;
  slug: string;
  name: LocalizedText;
  image: string;
  sizeMl: number | null;
  priceGel: number;
  stockQty: number;
  qty: number;
};
