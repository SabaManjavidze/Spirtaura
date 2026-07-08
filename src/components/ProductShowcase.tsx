"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import ProductCard from "@/components/ProductCard";
import type { CatalogProduct } from "@/lib/catalog/types";

const FILTERS = ["all", "chacha", "vodka", "gin", "absinthe", "versus"] as const;
type Filter = (typeof FILTERS)[number];

type Props = {
  products: CatalogProduct[];
  locale: "ka" | "en";
  abvLabel: string;
  carouselLabel: string;
  filterLabel: string;
};

/**
 * Pill category filters + horizontally scrollable product carousel.
 * Native scroll-snap only — no carousel library. The scroll region is
 * focusable so arrow keys scroll it; cards themselves stay tabbable.
 */
export default function ProductShowcase({
  products,
  locale,
  abvLabel,
  carouselLabel,
  filterLabel,
}: Props) {
  const t = useTranslations("Products");
  const [filter, setFilter] = useState<Filter>("all");

  const filtered =
    filter === "all" ? products : products.filter((p) => p.category === filter);

  return (
    <div>
      {/* Category filter pills */}
      <div
        role="group"
        aria-label={filterLabel}
        className="flex flex-wrap justify-center gap-2.5 mt-8"
      >
        {FILTERS.map((f) => {
          const active = f === filter;
          const isVersus = f === "versus";
          return (
            <button
              key={f}
              type="button"
              aria-pressed={active}
              onClick={() => setFilter(f)}
              className={`rounded-full px-5 py-2.5 text-xs tracking-widest uppercase font-semibold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold ${
                active
                  ? isVersus
                    ? "bg-gold text-charcoal"
                    : "bg-charcoal text-cream"
                  : isVersus
                    ? "border border-gold/60 text-charcoal/70 hover:bg-gold/15"
                    : "border border-charcoal/20 text-charcoal/70 hover:border-gold"
              }`}
            >
              {t(`categories.${f}`)}
            </button>
          );
        })}
      </div>

      {/* Scroll-snap carousel */}
      <ul
        role="list"
        tabIndex={0}
        aria-label={carouselLabel}
        className="mt-10 flex gap-4 overflow-x-auto snap-x snap-mandatory no-scrollbar -mx-6 px-6 scroll-px-6 pb-2 focus-visible:outline-2 focus-visible:outline-gold"
      >
        {filtered.map((p) => (
          <li key={p.slug} className="snap-start shrink-0 w-60 sm:w-64">
            <ProductCard
              product={p}
              locale={locale}
              abvLabel={abvLabel}
              featured={p.category === "versus"}
            />
          </li>
        ))}
      </ul>
    </div>
  );
}
