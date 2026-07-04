"use client";

import { useState } from "react";
import { useTranslations } from "next-intl";
import { useCart } from "./CartProvider";
import type { CatalogProduct, CatalogVariant } from "@/lib/catalog/types";

type Props = {
  product: Pick<CatalogProduct, "slug" | "name" | "image">;
  variant: CatalogVariant;
  /** compact = grid card; full = detail page */
  size?: "compact" | "full";
};

export default function AddToCartButton({ product, variant, size = "full" }: Props) {
  const t = useTranslations("Cart");
  const { add } = useCart();
  const [justAdded, setJustAdded] = useState(false);

  const outOfStock = variant.stockQty <= 0;
  const noPrice = variant.priceGel === null;

  if (noPrice) return null;

  const handleAdd = (e: React.MouseEvent) => {
    // Cards render this inside a Link — don't navigate.
    e.preventDefault();
    e.stopPropagation();
    if (outOfStock) return;
    add({
      variantId: variant.id,
      slug: product.slug,
      name: product.name,
      image: product.image,
      sizeMl: variant.sizeMl,
      priceGel: variant.priceGel!,
      stockQty: variant.stockQty,
    });
    setJustAdded(true);
    setTimeout(() => setJustAdded(false), 1500);
  };

  const base =
    "tracking-widest uppercase font-semibold transition-colors duration-200 disabled:cursor-not-allowed";
  const styles =
    size === "full"
      ? `${base} bg-charcoal text-cream px-10 py-4 text-xs hover:bg-gold disabled:bg-charcoal/30`
      : `${base} bg-charcoal text-cream px-4 py-2.5 text-[10px] hover:bg-gold disabled:bg-charcoal/30 w-full`;

  return (
    <button type="button" onClick={handleAdd} disabled={outOfStock} className={styles}>
      {outOfStock ? t("outOfStock") : justAdded ? t("added") : t("addToCart")}
    </button>
  );
}
