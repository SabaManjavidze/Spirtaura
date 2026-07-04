import type { DbProductCategory, LocalizedText } from "@/lib/supabase/types";

/**
 * Catalog types + pure helpers — importable from client AND server code.
 * (Server-only fetching lives in ./index.ts; never import that from a
 * client component.)
 */

export type CatalogVariant = {
  id: string;
  sizeMl: number | null;
  priceGel: number | null;
  compareAtPriceGel: number | null;
  stockQty: number;
  isDefault: boolean;
};

export type CatalogProduct = {
  slug: string;
  category: DbProductCategory;
  name: LocalizedText;
  shortDescription: LocalizedText;
  longDescription: LocalizedText | null;
  abv: number | null;
  image: string;
  isBundle: boolean;
  variants: CatalogVariant[];
};

/** The variant shown on cards / added from the grid. */
export function defaultVariant(p: CatalogProduct): CatalogVariant | undefined {
  return p.variants.find((v) => v.isDefault) ?? p.variants[0];
}

export function isPurchasable(p: CatalogProduct): boolean {
  const v = defaultVariant(p);
  return Boolean(v && v.priceGel !== null);
}
