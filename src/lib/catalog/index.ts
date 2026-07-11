import { cache } from "react";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { DbProductCategory, LocalizedText } from "@/lib/supabase/types";
import { products as staticProducts } from "@content/products";
import type { CatalogProduct } from "./types";

export * from "./types";

/**
 * Catalog read layer (SERVER ONLY — client components import ./types).
 *
 * With Supabase configured, products/variants/prices/stock come from the DB.
 * Without it, the typed content/products.ts list is served with no variants —
 * the storefront then renders brochure-style (no price, no buy button), so
 * the site never breaks in an unconfigured environment.
 */

function fromStatic(): CatalogProduct[] {
  return staticProducts.map((p) => ({
    slug: p.slug,
    category: p.category,
    name: p.name,
    shortDescription: p.shortDescription,
    longDescription: p.longDescription ?? null,
    abv: p.abv ?? null,
    image: p.image,
    isBundle: false,
    variants: [],
  }));
}

type DbRow = {
  slug: string;
  category: DbProductCategory;
  name: LocalizedText;
  short_description: LocalizedText;
  long_description: LocalizedText | null;
  abv: number | null;
  image: string;
  is_bundle: boolean;
  product_variants: Array<{
    id: string;
    size_ml: number | null;
    price_gel: number | null;
    compare_at_price_gel: number | null;
    stock_qty: number;
    is_default: boolean;
  }>;
};

function fromDb(row: DbRow): CatalogProduct {
  return {
    slug: row.slug,
    category: row.category,
    name: row.name,
    shortDescription: row.short_description,
    longDescription: row.long_description,
    abv: row.abv === null ? null : Number(row.abv),
    image: row.image,
    isBundle: row.is_bundle,
    variants: row.product_variants
      .map((v) => ({
        id: v.id,
        sizeMl: v.size_ml,
        priceGel: v.price_gel === null ? null : Number(v.price_gel),
        compareAtPriceGel:
          v.compare_at_price_gel === null
            ? null
            : Number(v.compare_at_price_gel),
        stockQty: v.stock_qty,
        isDefault: v.is_default,
      }))
      .sort((a, b) => Number(b.isDefault) - Number(a.isDefault)),
  };
}

const SELECT = `slug, category, name, short_description, long_description, abv,
  image, is_bundle,
  product_variants ( id, size_ml, price_gel, compare_at_price_gel, stock_qty, is_default )`;

/** All active products, catalog order. Request-deduped via React cache. */
export const getCatalogProducts = cache(async (): Promise<CatalogProduct[]> => {
  if (!isSupabaseConfigured()) return fromStatic();
  const supabase = await createSupabaseServerClient();
  const { data, error } = await supabase
    .from("products")
    .select(SELECT)
    .eq("active", true)
    .order("sort");
  if (error) {
    console.error("[catalog] falling back to static products:", error.message);
    return fromStatic();
  }
  return (data as unknown as DbRow[]).map(fromDb);
});

export const getCatalogProduct = cache(
  async (slug: string): Promise<CatalogProduct | undefined> => {
    const all = await getCatalogProducts();
    return all.find((p) => p.slug === slug);
  },
);
