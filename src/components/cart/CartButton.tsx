"use client";

import { useTranslations } from "next-intl";
import { useCart } from "./CartProvider";

export default function CartButton() {
  const t = useTranslations("Cart");
  const { count, open, hydrated } = useCart();

  return (
    <button
      type="button"
      onClick={open}
      aria-label={t("openCart", { count })}
      className="relative p-2.5 text-charcoal/70 hover:text-charcoal transition-colors"
    >
      {/* Bottle-friendly bag icon */}
      <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5">
        <path d="M6 7h12l1 13H5L6 7Z" />
        <path d="M9 7V5a3 3 0 0 1 6 0v2" />
      </svg>
      {hydrated && count > 0 && (
        <span
          aria-hidden
          className="absolute -top-0.5 -right-0.5 min-w-[18px] h-[18px] px-1 rounded-full bg-gold text-charcoal text-[10px] font-bold flex items-center justify-center tabular-nums"
        >
          {count > 99 ? "99+" : count}
        </span>
      )}
    </button>
  );
}
