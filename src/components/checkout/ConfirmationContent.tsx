"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { formatGel } from "@/lib/format";
import { bankTransferDetails } from "@content/payment";
import type { OrderSummary } from "@/server/actions/placeOrder";

/**
 * Reads the order summary stored by CheckoutForm (sessionStorage) and/or the
 * status params appended by the TBC callback redirect. Degrades to a generic
 * "check your email" message when neither is available.
 */
export default function ConfirmationContent() {
  const t = useTranslations("Confirmation");
  const locale = useLocale() as "ka" | "en";
  const searchParams = useSearchParams();
  const [summary, setSummary] = useState<OrderSummary | null>(null);
  const [loaded, setLoaded] = useState(false);

  const paramOrder = searchParams.get("order");
  const paramStatus = searchParams.get("status"); // paid | pending | failed (TBC flow)

  useEffect(() => {
    try {
      const raw = sessionStorage.getItem("spirtaura_last_order");
      if (raw) setSummary(JSON.parse(raw) as OrderSummary);
    } catch {
      /* fall back to generic view */
    }
    setLoaded(true);
  }, []);

  if (!loaded) return null;

  const orderNumber = summary?.orderNumber ?? paramOrder;
  const failed = paramStatus === "failed";

  return (
    <div className="text-center">
      <h1 className="font-heading text-4xl sm:text-5xl mb-4">
        {failed ? t("failedTitle") : t("pageTitle")}
      </h1>
      <span className="gold-divider mx-auto" />

      {failed ? (
        <div className="mt-8 space-y-6">
          <p className="text-charcoal/70 leading-relaxed">{t("failedMessage")}</p>
          <Link
            href="/checkout"
            className="inline-block bg-charcoal text-cream px-8 py-3 text-xs tracking-widest uppercase hover:bg-gold transition-colors"
          >
            {t("tryAgain")}
          </Link>
        </div>
      ) : (
        <div className="mt-8 space-y-8 text-left">
          <p className="text-center text-charcoal/70 leading-relaxed">
            {paramStatus === "paid" ? t("paidMessage") : t("thanksMessage")}
          </p>

          {orderNumber && (
            <p className="text-center">
              <span className="text-xs tracking-widest uppercase text-charcoal/50">
                {t("orderNumberLabel")}
              </span>
              <span className="block font-heading text-3xl mt-1">{orderNumber}</span>
            </p>
          )}

          {summary && (
            <div className="border border-charcoal/12 bg-white/60 p-6 space-y-4">
              <ul className="space-y-2 text-sm">
                {summary.items.map((item, i) => (
                  <li key={i} className="flex justify-between gap-4">
                    <span>
                      {item.qty} × {item.name[locale]}
                      {item.sizeMl ? ` (${item.sizeMl}ml)` : ""}
                    </span>
                    <span className="tabular-nums">
                      {formatGel(item.unitPriceGel * item.qty)}
                    </span>
                  </li>
                ))}
              </ul>
              <div className="border-t border-charcoal/10 pt-3 space-y-1.5 text-sm">
                <div className="flex justify-between text-charcoal/60">
                  <span>{t("subtotal")}</span>
                  <span className="tabular-nums">{formatGel(summary.subtotalGel)}</span>
                </div>
                <div className="flex justify-between text-charcoal/60">
                  <span>{t("shipping")}</span>
                  <span className="tabular-nums">
                    {summary.shippingFeeGel === 0
                      ? t("freeShipping")
                      : formatGel(summary.shippingFeeGel)}
                  </span>
                </div>
                <div className="flex justify-between items-baseline pt-1.5 border-t border-charcoal/10">
                  <span className="text-xs tracking-widest uppercase">{t("total")}</span>
                  <span className="font-heading text-xl tabular-nums">
                    {formatGel(summary.totalGel)}
                  </span>
                </div>
              </div>
            </div>
          )}

          {summary?.paymentMethod === "bank_transfer" && (
            <div className="border border-gold/40 bg-gold/5 p-6 space-y-2 text-sm">
              <p className="font-medium">{t("bankInstructionsTitle")}</p>
              <p>{bankTransferDetails.beneficiary}</p>
              <p>{bankTransferDetails.bank}</p>
              <p className="font-mono text-xs">{bankTransferDetails.iban}</p>
              <p className="text-charcoal/60">
                {bankTransferDetails.referenceHint[locale]}
                {orderNumber ? `: ${orderNumber}` : ""}
              </p>
            </div>
          )}

          {summary?.paymentMethod === "cod" && (
            <p className="text-sm text-charcoal/60 text-center">{t("codNote")}</p>
          )}

          <p className="text-sm text-charcoal/60 text-center">{t("emailNote")}</p>
          <p className="text-xs text-charcoal/50 text-center leading-relaxed">
            {t("idCheckNotice")}
          </p>

          <div className="text-center">
            <Link
              href="/products"
              className="inline-block bg-charcoal text-cream px-8 py-3 text-xs tracking-widest uppercase hover:bg-gold transition-colors"
            >
              {t("continueShopping")}
            </Link>
          </div>
        </div>
      )}
    </div>
  );
}
