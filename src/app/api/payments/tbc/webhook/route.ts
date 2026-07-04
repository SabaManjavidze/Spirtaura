import { NextRequest, NextResponse } from "next/server";
import { createSupabaseAdminClient } from "@/lib/supabase/admin";
import { settleTbcOrder } from "@/lib/payments/settle";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * TBC ipay server-to-server payment notification.
 * Body carries the PaymentId; actual state is always re-verified against
 * TBC's API inside settleTbcOrder, so a forged webhook can't mark orders paid.
 */
export async function POST(request: NextRequest) {
  if (!isSupabaseConfigured()) {
    return NextResponse.json({ ok: false }, { status: 503 });
  }

  let paymentId: string | undefined;
  try {
    const body = (await request.json()) as { PaymentId?: string; paymentId?: string };
    paymentId = body.PaymentId ?? body.paymentId;
  } catch {
    // fall through to 400 below
  }
  if (!paymentId) {
    return NextResponse.json({ ok: false, error: "missing PaymentId" }, { status: 400 });
  }

  const admin = createSupabaseAdminClient();
  const { data: order } = await admin
    .from("orders")
    .select("id")
    .eq("tbc_payment_id", paymentId)
    .maybeSingle();
  if (!order) {
    return NextResponse.json({ ok: false, error: "unknown payment" }, { status: 404 });
  }

  try {
    await settleTbcOrder(order.id);
    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("[tbc webhook] settlement failed:", err);
    return NextResponse.json({ ok: false }, { status: 500 });
  }
}
