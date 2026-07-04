"use server";

import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import { isSupabaseConfigured } from "@/lib/supabase/config";
import { getZoneBySlug, shippingFeeFor } from "@content/shipping";
import { createTbcPayment, isTbcConfigured } from "@/lib/payments/tbc";
import { sendOrderConfirmation } from "@/lib/email/orderEmails";
import type { CartItemInput } from "@/lib/cart/types";
import type { LocalizedText, PaymentMethod } from "@/lib/supabase/types";

/**
 * Order placement — the single trusted write path for checkout.
 *
 * Nothing from the client is believed: prices come from the DB, stock is
 * decremented atomically (decrement_stock RPC), the shipping fee is
 * recomputed, and age confirmation is required here AND by a DB CHECK.
 */

export type PlaceOrderPayload = {
  items: CartItemInput[];
  name: string;
  email: string;
  phone: string;
  address: string;
  city: string;
  zoneSlug: string;
  note?: string;
  ageConfirmed: boolean;
  paymentMethod: PaymentMethod;
  locale: "ka" | "en";
  /** Spam honeypot — humans never fill this. */
  company?: string;
};

export type OrderSummary = {
  orderNumber: string;
  items: Array<{
    name: LocalizedText;
    sizeMl: number | null;
    qty: number;
    unitPriceGel: number;
  }>;
  subtotalGel: number;
  shippingFeeGel: number;
  discountGel: number;
  totalGel: number;
  paymentMethod: PaymentMethod;
};

export type PlaceOrderResult =
  | {
      ok: false;
      error:
        | "not_configured"
        | "validation"
        | "age"
        | "zone"
        | "stock"
        | "payment_init"
        | "unknown";
      /** For 'stock': slug of the first item that ran out. */
      detail?: string;
    }
  | { ok: true; kind: "redirect"; url: string }
  | { ok: true; kind: "confirmed"; summary: OrderSummary };

type VariantRow = {
  id: string;
  size_ml: number | null;
  price_gel: number | null;
  stock_qty: number;
  product: { slug: string; name: LocalizedText; active: boolean } | null;
};

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export async function placeOrder(payload: PlaceOrderPayload): Promise<PlaceOrderResult> {
  if (!isSupabaseConfigured() || !process.env.SUPABASE_SERVICE_ROLE_KEY) {
    return { ok: false, error: "not_configured" };
  }
  if (payload.company) return { ok: false, error: "validation" };

  // ── Validate ──────────────────────────────────────────────────────────────
  const items = (payload.items ?? []).filter(
    (i) => typeof i.variantId === "string" && Number.isInteger(i.qty) && i.qty > 0,
  );
  const fields = [payload.name, payload.email, payload.phone, payload.address, payload.city];
  if (
    items.length === 0 ||
    items.length !== payload.items.length ||
    fields.some((f) => !f || !f.trim()) ||
    !EMAIL_RE.test(payload.email.trim())
  ) {
    return { ok: false, error: "validation" };
  }
  if (!payload.ageConfirmed) return { ok: false, error: "age" };

  const zone = getZoneBySlug(payload.zoneSlug);
  if (!zone) return { ok: false, error: "zone" };

  const validMethods: PaymentMethod[] = ["tbc_ipay", "bank_transfer", "cod"];
  if (!validMethods.includes(payload.paymentMethod)) {
    return { ok: false, error: "validation" };
  }
  if (payload.paymentMethod === "tbc_ipay" && !isTbcConfigured()) {
    return { ok: false, error: "validation" };
  }

  const admin = createSupabaseAdminClient();

  // ── Price from the DB, never from the client ──────────────────────────────
  const { data: variantData, error: variantError } = await admin
    .from("product_variants")
    .select("id, size_ml, price_gel, stock_qty, product:products ( slug, name, active )")
    .in("id", items.map((i) => i.variantId));
  if (variantError) {
    console.error("[placeOrder] variant fetch failed:", variantError.message);
    return { ok: false, error: "unknown" };
  }
  const variants = new Map(
    (variantData as unknown as VariantRow[]).map((v) => [v.id, v]),
  );

  for (const item of items) {
    const v = variants.get(item.variantId);
    if (!v || !v.product || !v.product.active || v.price_gel === null) {
      return { ok: false, error: "validation" };
    }
  }

  const subtotalGel = items.reduce(
    (sum, i) => sum + Number(variants.get(i.variantId)!.price_gel) * i.qty,
    0,
  );
  const shippingFeeGel = shippingFeeFor(zone, subtotalGel);
  const discountGel = 0; // discount codes arrive with milestone 4
  const totalGel = subtotalGel + shippingFeeGel - discountGel;

  // ── Reserve stock atomically; compensate on partial failure ──────────────
  const decremented: CartItemInput[] = [];
  const restoreStock = async () => {
    for (const d of decremented) {
      await admin.rpc("restore_stock", { v_variant_id: d.variantId, v_qty: d.qty });
    }
  };

  for (const item of items) {
    const { data: okDec, error } = await admin.rpc("decrement_stock", {
      v_variant_id: item.variantId,
      v_qty: item.qty,
    });
    if (error || okDec !== true) {
      await restoreStock();
      if (error) {
        console.error("[placeOrder] decrement_stock failed:", error.message);
        return { ok: false, error: "unknown" };
      }
      return {
        ok: false,
        error: "stock",
        detail: variants.get(item.variantId)?.product?.slug,
      };
    }
    decremented.push(item);
  }

  // ── Create the order ──────────────────────────────────────────────────────
  let userId: string | null = null;
  try {
    const supabase = await createSupabaseServerClient();
    userId = (await supabase.auth.getUser()).data.user?.id ?? null;
  } catch {
    // guest checkout — fine
  }

  const { data: order, error: orderError } = await admin
    .from("orders")
    .insert({
      user_id: userId,
      email: payload.email.trim(),
      phone: payload.phone.trim(),
      customer_name: payload.name.trim(),
      shipping_address: payload.address.trim(),
      city: payload.city.trim(),
      shipping_zone: zone.slug,
      shipping_fee_gel: shippingFeeGel,
      subtotal_gel: subtotalGel,
      discount_gel: discountGel,
      total_gel: totalGel,
      payment_method: payload.paymentMethod,
      age_confirmed: true,
      customer_note: payload.note?.trim() || null,
    })
    .select("id, order_number")
    .single();
  if (orderError || !order) {
    console.error("[placeOrder] order insert failed:", orderError?.message);
    await restoreStock();
    return { ok: false, error: "unknown" };
  }

  const summaryItems = items.map((i) => {
    const v = variants.get(i.variantId)!;
    return {
      name: v.product!.name,
      sizeMl: v.size_ml,
      qty: i.qty,
      unitPriceGel: Number(v.price_gel),
    };
  });

  const { error: itemsError } = await admin.from("order_items").insert(
    items.map((i) => {
      const v = variants.get(i.variantId)!;
      return {
        order_id: order.id,
        variant_id: v.id,
        product_slug: v.product!.slug,
        product_name: v.product!.name,
        size_ml: v.size_ml,
        unit_price_gel: Number(v.price_gel),
        qty: i.qty,
      };
    }),
  );
  if (itemsError) {
    console.error("[placeOrder] order items insert failed:", itemsError.message);
    await restoreStock();
    await admin.from("orders").delete().eq("id", order.id);
    return { ok: false, error: "unknown" };
  }

  // Logged-in cart is now converted.
  if (userId) {
    await admin
      .from("carts")
      .update({ status: "converted" })
      .eq("user_id", userId)
      .eq("status", "open");
  }

  const summary: OrderSummary = {
    orderNumber: order.order_number,
    items: summaryItems,
    subtotalGel,
    shippingFeeGel,
    discountGel,
    totalGel,
    paymentMethod: payload.paymentMethod,
  };

  // ── TBC ipay: redirect to the hosted payment page ─────────────────────────
  if (payload.paymentMethod === "tbc_ipay") {
    const siteUrl = process.env.NEXT_PUBLIC_SITE_URL ?? "http://localhost:3000";
    try {
      const payment = await createTbcPayment({
        amountGel: totalGel,
        orderNumber: order.order_number,
        returnUrl: `${siteUrl}/api/payments/tbc/callback?order=${order.id}&locale=${payload.locale}`,
        description: `Spirtaura order ${order.order_number}`,
      });
      await admin
        .from("orders")
        .update({ tbc_payment_id: payment.paymentId })
        .eq("id", order.id);
      return { ok: true, kind: "redirect", url: payment.approvalUrl };
    } catch (err) {
      console.error("[placeOrder] TBC payment init failed:", err);
      await restoreStock();
      await admin
        .from("orders")
        .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
        .eq("id", order.id);
      return { ok: false, error: "payment_init" };
    }
  }

  // ── Bank transfer / COD: confirm immediately (status stays 'pending') ─────
  try {
    await sendOrderConfirmation({
      locale: payload.locale,
      orderNumber: order.order_number,
      customerName: payload.name.trim(),
      email: payload.email.trim(),
      items: summaryItems.map((i) => ({ ...i, name: i.name[payload.locale] })),
      subtotalGel,
      shippingFeeGel,
      discountGel,
      totalGel,
      paymentMethod: payload.paymentMethod,
    });
  } catch (err) {
    console.error("[placeOrder] confirmation email failed:", err);
  }

  return { ok: true, kind: "confirmed", summary };
}
