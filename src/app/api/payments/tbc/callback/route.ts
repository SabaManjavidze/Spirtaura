import { NextRequest, NextResponse } from "next/server";
import { settleTbcOrder } from "@/lib/payments/settle";
import { isSupabaseConfigured } from "@/lib/supabase/config";

/**
 * TBC ipay return URL — the customer's browser lands here after the hosted
 * payment page. Payment state is verified against TBC's API (the query
 * string is never trusted), then the user is sent to the confirmation page.
 */
export async function GET(request: NextRequest) {
  const { searchParams, origin } = request.nextUrl;
  const orderId = searchParams.get("order");
  const localeParam = searchParams.get("locale");
  const locale = localeParam === "en" ? "en" : "ka";

  const confirmationUrl = (params: Record<string, string>) => {
    const url = new URL(`/${locale}/checkout/confirmation`, origin);
    for (const [k, v] of Object.entries(params)) url.searchParams.set(k, v);
    return url;
  };

  if (!orderId || !isSupabaseConfigured()) {
    return NextResponse.redirect(confirmationUrl({ status: "failed" }));
  }

  try {
    const result = await settleTbcOrder(orderId, locale);
    if (!result) {
      return NextResponse.redirect(confirmationUrl({ status: "failed" }));
    }
    const status =
      result.status === "paid"
        ? "paid"
        : result.status === "cancelled"
          ? "failed"
          : "pending";
    return NextResponse.redirect(
      confirmationUrl({ order: result.orderNumber, status }),
    );
  } catch (err) {
    console.error("[tbc callback] settlement failed:", err);
    return NextResponse.redirect(confirmationUrl({ status: "pending" }));
  }
}
