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
  filterLabel: string;
};

/**
 * Pill category filters + responsive product grid (the Products page
 * counterpart to the homepage carousel). Client-side filtering.
 */
export default function ProductGrid({
  products,
  locale,
  abvLabel,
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
        className="flex flex-wrap justify-center gap-2.5 mb-12"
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

      {/* Product grid */}
      <div className="grid grid-cols-2 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {filtered.map((p) => (
          <ProductCard
            key={p.slug}
            product={p}
            locale={locale}
            abvLabel={abvLabel}
            featured={p.category === "versus"}
          />
        ))}
      </div>
    </div>
  );
}
