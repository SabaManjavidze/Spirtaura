"use server";

import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import type { CartItemInput, CartLine } from "@/lib/cart/types";
import type { LocalizedText } from "@/lib/supabase/types";

/**
 * DB cart persistence for logged-in users (guests stay in localStorage).
 * All calls run under the caller's session — RLS scopes everything to the
 * owner's cart.
 */

type EnrichedRow = {
  qty: number;
  variant: {
    id: string;
    size_ml: number | null;
    price_gel: number | null;
    stock_qty: number;
    product: { slug: string; name: LocalizedText; image: string } | null;
  } | null;
};

const LINE_SELECT = `qty,
  variant:product_variants ( id, size_ml, price_gel, stock_qty,
    product:products ( slug, name, image ) )`;

function toLines(rows: EnrichedRow[]): CartLine[] {
  const lines: CartLine[] = [];
  for (const row of rows) {
    const v = row.variant;
    if (!v || !v.product || v.price_gel === null) continue;
    lines.push({
      variantId: v.id,
      slug: v.product.slug,
      name: v.product.name,
      image: v.product.image,
      sizeMl: v.size_ml,
      priceGel: Number(v.price_gel),
      stockQty: v.stock_qty,
      qty: Math.min(row.qty, Math.max(v.stock_qty, 0)),
    });
  }
  return lines.filter((l) => l.qty > 0);
}

async function getOpenCartId(
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>,
  userId: string,
): Promise<string | null> {
  const { data: existing } = await supabase
    .from("carts")
    .select("id")
    .eq("user_id", userId)
    .eq("status", "open")
    .maybeSingle();
  if (existing) return existing.id;

  const { data: created, error } = await supabase
    .from("carts")
    .insert({ user_id: userId })
    .select("id")
    .single();
  if (error) {
    console.error("[cart] failed to create cart:", error.message);
    return null;
  }
  return created.id;
}

/**
 * Called once after login: merges the guest's localStorage items into the
 * user's DB cart (taking the larger qty per variant) and returns the merged,
 * price-refreshed cart. Returns null when signed out / unconfigured.
 */
export async function mergeAndLoadCart(
  local: CartItemInput[],
): Promise<CartLine[] | null> {
  if (!isSupabaseConfigured()) return null;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return null;

  const cartId = await getOpenCartId(supabase, user.id);
  if (!cartId) return null;

  const { data: dbItems } = await supabase
    .from("cart_items")
    .select("variant_id, qty")
    .eq("cart_id", cartId);

  const merged = new Map<string, number>();
  for (const item of dbItems ?? []) merged.set(item.variant_id, item.qty);
  for (const item of local) {
    if (!Number.isInteger(item.qty) || item.qty <= 0) continue;
    merged.set(item.variantId, Math.max(merged.get(item.variantId) ?? 0, item.qty));
  }

  if (merged.size > 0) {
    await supabase.from("cart_items").upsert(
      Array.from(merged, ([variant_id, qty]) => ({ cart_id: cartId, variant_id, qty })),
      { onConflict: "cart_id,variant_id" },
    );
  }

  const { data: rows, error } = await supabase
    .from("cart_items")
    .select(LINE_SELECT)
    .eq("cart_id", cartId);
  if (error) {
    console.error("[cart] failed to load cart:", error.message);
    return null;
  }
  return toLines(rows as unknown as EnrichedRow[]);
}

/** Replaces the logged-in user's DB cart with the given items. */
export async function persistCart(items: CartItemInput[]): Promise<void> {
  if (!isSupabaseConfigured()) return;
  const supabase = await createSupabaseServerClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) return;

  const cartId = await getOpenCartId(supabase, user.id);
  if (!cartId) return;

  await supabase.from("cart_items").delete().eq("cart_id", cartId);
  const valid = items.filter((i) => Number.isInteger(i.qty) && i.qty > 0);
  if (valid.length > 0) {
    await supabase.from("cart_items").insert(
      valid.map((i) => ({ cart_id: cartId, variant_id: i.variantId, qty: i.qty })),
    );
  }
}
