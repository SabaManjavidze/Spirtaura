import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { getTbcPaymentStatus } from "@/lib/payments/tbc";
import { sendOrderConfirmation } from "@/lib/email/orderEmails";
import type { LocalizedText, OrderStatus } from "@/lib/supabase/types";

/**
 * Verifies a TBC payment with TBC's API (never trusting redirect/webhook
 * params alone) and settles the order: paid on success, cancelled with stock
 * restored on failure. Idempotent — safe to hit from both the return redirect
 * and the webhook.
 */
export async function settleTbcOrder(
  orderId: string,
  locale: "ka" | "en" = "ka",
): Promise<{ orderNumber: string; status: OrderStatus } | null> {
  const admin = createSupabaseAdminClient();

  const { data: order } = await admin
    .from("orders")
    .select(
      "id, order_number, status, tbc_payment_id, email, customer_name, subtotal_gel, shipping_fee_gel, discount_gel, total_gel, payment_method",
    )
    .eq("id", orderId)
    .maybeSingle();
  if (!order || !order.tbc_payment_id) return null;

  // Already settled — idempotency for double webhook/redirect delivery.
  if (order.status !== "pending") {
    return { orderNumber: order.order_number, status: order.status };
  }

  const paymentStatus = await getTbcPaymentStatus(order.tbc_payment_id);

  if (paymentStatus === "succeeded") {
    const { data: updated } = await admin
      .from("orders")
      .update({ status: "paid", paid_at: new Date().toISOString() })
      .eq("id", order.id)
      .eq("status", "pending") // guard against concurrent settlement
      .select("id")
      .maybeSingle();

    if (updated) {
      try {
        const { data: items } = await admin
          .from("order_items")
          .select("product_name, size_ml, qty, unit_price_gel")
          .eq("order_id", order.id);
        await sendOrderConfirmation({
          locale,
          orderNumber: order.order_number,
          customerName: order.customer_name,
          email: order.email,
          items: (items ?? []).map((i) => ({
            name: (i.product_name as LocalizedText)[locale],
            sizeMl: i.size_ml,
            qty: i.qty,
            unitPriceGel: Number(i.unit_price_gel),
          })),
          subtotalGel: Number(order.subtotal_gel),
          shippingFeeGel: Number(order.shipping_fee_gel),
          discountGel: Number(order.discount_gel),
          totalGel: Number(order.total_gel),
          paymentMethod: "tbc_ipay",
        });
      } catch (err) {
        console.error("[settleTbcOrder] confirmation email failed:", err);
      }
    }
    return { orderNumber: order.order_number, status: "paid" };
  }

  if (paymentStatus === "failed") {
    const { data: cancelled } = await admin
      .from("orders")
      .update({ status: "cancelled", cancelled_at: new Date().toISOString() })
      .eq("id", order.id)
      .eq("status", "pending")
      .select("id")
      .maybeSingle();
    if (cancelled) {
      const { data: items } = await admin
        .from("order_items")
        .select("variant_id, qty")
        .eq("order_id", order.id);
      for (const item of items ?? []) {
        if (item.variant_id) {
          await admin.rpc("restore_stock", {
            v_variant_id: item.variant_id,
            v_qty: item.qty,
          });
        }
      }
    }
    return { orderNumber: order.order_number, status: "cancelled" };
  }

  return { orderNumber: order.order_number, status: "pending" };
}
