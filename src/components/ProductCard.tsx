"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import AddToCartButton from "@/components/cart/AddToCartButton";
import { formatGel } from "@/lib/format";
import { defaultVariant, type CatalogProduct } from "@/lib/catalog/types";

type Props = {
  product: CatalogProduct;
  locale: "ka" | "en";
  abvLabel: string;
  categoryLabel?: string;
  /** Gold accent border for the premium line (Versus). */
  featured?: boolean;
};

export default function ProductCard({
  product,
  locale,
  abvLabel,
  categoryLabel,
  featured = false,
}: Props) {
  const variant = defaultVariant(product);
  const hasPrice = variant !== undefined && variant.priceGel !== null;

  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="h-full"
    >
      <Link
        href={`/products/${product.slug}`}
        draggable={false}
        className="group flex flex-col h-full rounded-card focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold"
      >
        <div
          className={`relative aspect-2/3 overflow-hidden rounded-card bg-cream-dark group-hover:shadow-xl transition-shadow duration-300 ${
            featured ? "border border-gold/60" : ""
          }`}
        >
          <Image
            src={product.image}
            alt={product.name[locale]}
            fill
            draggable={false}
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 25vw"
            className="object-cover transition-transform duration-700 group-hover:scale-[1.05]"
          />
          {/* Subtle overlay on hover */}
          <div className="absolute inset-0 bg-charcoal/0 group-hover:bg-charcoal/10 transition-colors duration-300" />
          {categoryLabel && (
            <motion.span
              initial={{ opacity: 0, x: -8 }}
              animate={{ opacity: 1, x: 0 }}
              className="absolute top-3 left-3 bg-charcoal/85 text-cream text-[10px] tracking-widest uppercase px-2.5 py-1 backdrop-blur-sm"
            >
              {categoryLabel}
            </motion.span>
          )}
        </div>
        <div className="pt-4 flex flex-col flex-1">
          <h3 className="font-heading font-black text-2xl sm:text-3xl mb-1.5 leading-[1.05] group-hover:text-gold transition-colors">
            {product.name[locale]}
          </h3>
          {/* <p className="text-sm text-charcoal/70 line-clamp-2 leading-relaxed flex-1">
            {product.shortDescription[locale]}
          </p> */}
          <div className="flex items-baseline justify-between mt-3 gap-2">
            {/* {product.abv !== null && (
              <p className="text-xs text-gold tracking-wide">
                {abvLabel}: {product.abv}%
              </p>
            )} */}
            {hasPrice && (
              <p className="text-base font-medium tabular-nums ml-auto">
                {variant.compareAtPriceGel !== null &&
                  variant.compareAtPriceGel > (variant.priceGel ?? 0) && (
                    <span className="text-xs text-charcoal/40 line-through mr-2">
                      {formatGel(variant.compareAtPriceGel)}
                    </span>
                  )}
                {formatGel(variant.priceGel!)}
              </p>
            )}
          </div>
          {hasPrice && (
            <div className="mt-3">
              <AddToCartButton
                product={product}
                variant={variant}
                size="compact"
              />
            </div>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
