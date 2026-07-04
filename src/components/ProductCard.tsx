"use client";

import { motion } from "framer-motion";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import type { Product } from "@content/products";

type Props = {
  product: Product;
  locale: "ka" | "en";
  abvLabel: string;
  categoryLabel?: string;
};

export default function ProductCard({
  product,
  locale,
  abvLabel,
  categoryLabel,
}: Props) {
  return (
    <motion.div
      whileHover={{ y: -6 }}
      transition={{ duration: 0.25, ease: "easeOut" }}
      className="h-full"
    >
      <Link
        href={`/products/${product.slug}`}
        className="group flex flex-col h-full bg-cream-dark hover:shadow-xl transition-shadow duration-300 focus-visible:outline-2 focus-visible:outline-gold"
      >
        <div className="relative aspect-2/3 overflow-hidden bg-cream-dark">
          <Image
            src={product.image}
            alt={product.name[locale]}
            fill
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
        <div className="p-5 flex flex-col flex-1">
          <h3 className="font-heading text-xl mb-1 leading-tight">
            {product.name[locale]}
          </h3>
          <p className="text-sm text-charcoal/70 line-clamp-2 leading-relaxed flex-1">
            {product.shortDescription[locale]}
          </p>
          {product.abv !== undefined && (
            <p className="text-xs text-gold mt-3 tracking-wide">
              {abvLabel}: {product.abv}%
            </p>
          )}
        </div>
      </Link>
    </motion.div>
  );
}
