"use client";

import { useEffect } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useLocale, useTranslations } from "next-intl";
import { Link } from "@/i18n/navigation";
import { useCart } from "./CartProvider";
import { formatGel } from "@/lib/format";

export default function CartDrawer() {
  const t = useTranslations("Cart");
  const locale = useLocale() as "ka" | "en";
  const { lines, subtotal, isOpen, close, setQty, remove } = useCart();

  // Close on Escape; lock body scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen, close]);

  return (
    <AnimatePresence>
      {isOpen && (
        <>
          {/* Backdrop */}
          <motion.div
            key="cart-backdrop"
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            transition={{ duration: 0.2 }}
            className="fixed inset-0 z-[60] bg-charcoal/50 backdrop-blur-[2px]"
            onClick={close}
            aria-hidden
          />

          {/* Panel */}
          <motion.aside
            key="cart-panel"
            role="dialog"
            aria-modal="true"
            aria-label={t("title")}
            initial={{ x: "100%" }}
            animate={{ x: 0 }}
            exit={{ x: "100%" }}
            transition={{ type: "tween", duration: 0.3, ease: [0.22, 1, 0.36, 1] }}
            className="fixed inset-y-0 right-0 z-[70] w-full max-w-md bg-cream shadow-2xl flex flex-col"
          >
            {/* Header */}
            <div className="flex items-center justify-between px-6 h-20 border-b border-charcoal/10">
              <h2 className="font-heading text-2xl">{t("title")}</h2>
              <button
                type="button"
                onClick={close}
                aria-label={t("close")}
                className="p-2.5 -mr-2 text-charcoal/60 hover:text-charcoal transition-colors"
              >
                <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
                  <line x1="18" y1="6" x2="6" y2="18" />
                  <line x1="6" y1="6" x2="18" y2="18" />
                </svg>
              </button>
            </div>

            {/* Lines */}
            {lines.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center gap-6 px-6 text-center">
                <p className="text-charcoal/60">{t("empty")}</p>
                <Link
                  href="/products"
                  onClick={close}
                  className="inline-block bg-charcoal text-cream px-8 py-3 text-xs tracking-widest uppercase hover:bg-gold transition-colors"
                >
                  {t("browseProducts")}
                </Link>
              </div>
            ) : (
              <>
                <ul className="flex-1 overflow-y-auto px-6 py-4 divide-y divide-charcoal/8">
                  {lines.map((line) => (
                    <li key={line.variantId} className="py-4 flex gap-4">
                      <div className="relative w-16 h-24 shrink-0 bg-cream-dark">
                        <Image
                          src={line.image}
                          alt={line.name[locale]}
                          fill
                          sizes="64px"
                          className="object-cover"
                        />
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-heading text-lg leading-tight truncate">
                          {line.name[locale]}
                        </p>
                        {line.sizeMl && (
                          <p className="text-xs text-charcoal/50 mt-0.5">{line.sizeMl} ml</p>
                        )}
                        <div className="flex items-center justify-between mt-3">
                          {/* Qty stepper — large touch targets */}
                          <div className="flex items-center border border-charcoal/15">
                            <button
                              type="button"
                              onClick={() => setQty(line.variantId, line.qty - 1)}
                              aria-label={t("decreaseQty")}
                              className="w-10 h-10 flex items-center justify-center hover:bg-charcoal/5 transition-colors"
                            >
                              −
                            </button>
                            <span className="w-8 text-center text-sm tabular-nums" aria-live="polite">
                              {line.qty}
                            </span>
                            <button
                              type="button"
                              onClick={() => setQty(line.variantId, line.qty + 1)}
                              aria-label={t("increaseQty")}
                              disabled={line.stockQty > 0 && line.qty >= line.stockQty}
                              className="w-10 h-10 flex items-center justify-center hover:bg-charcoal/5 transition-colors disabled:opacity-30"
                            >
                              +
                            </button>
                          </div>
                          <p className="text-sm tabular-nums">
                            {formatGel(line.priceGel * line.qty)}
                          </p>
                        </div>
                        <button
                          type="button"
                          onClick={() => remove(line.variantId)}
                          className="mt-2 text-xs text-charcoal/40 hover:text-charcoal underline underline-offset-2 transition-colors"
                        >
                          {t("remove")}
                        </button>
                      </div>
                    </li>
                  ))}
                </ul>

                {/* Footer */}
                <div className="border-t border-charcoal/10 px-6 py-5 space-y-4">
                  <div className="flex justify-between items-baseline">
                    <span className="text-xs tracking-widest uppercase text-charcoal/50">
                      {t("subtotal")}
                    </span>
                    <span className="font-heading text-2xl tabular-nums">
                      {formatGel(subtotal)}
                    </span>
                  </div>
                  <p className="text-xs text-charcoal/45">{t("shippingNote")}</p>
                  <Link
                    href="/checkout"
                    onClick={close}
                    className="block w-full text-center bg-charcoal text-cream py-4 text-xs tracking-widest uppercase font-semibold hover:bg-gold transition-colors"
                  >
                    {t("checkout")}
                  </Link>
                </div>
              </>
            )}
          </motion.aside>
        </>
      )}
    </AnimatePresence>
  );
}
