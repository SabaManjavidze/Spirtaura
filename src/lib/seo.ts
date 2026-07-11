import type { CatalogProduct } from "@/lib/catalog";
import { site } from "@content/site";

export function getSiteUrl(): string {
  return process.env.NEXT_PUBLIC_SITE_URL ?? "https://spirtaura.com";
}

export function buildCanonicalUrl(locale: string, path = ""): string {
  const base = getSiteUrl();
  const normalizedPath =
    path === "" ? "" : path.startsWith("/") ? path : `/${path}`;
  return new URL(`/${locale}${normalizedPath}`, base).toString();
}

export function getProductMetaDescription(
  product: Pick<CatalogProduct, "name" | "shortDescription" | "category">,
  locale: "ka" | "en",
): string {
  const existing = product.shortDescription[locale]?.trim();
  if (existing) return existing;

  const name = product.name[locale] || product.name.en;

  if (locale === "ka") {
    return `${name} — Spirtaura-ს კრაფტული სპირტი თბილისიდან.`;
  }

  return `${name} is a craft spirit from Spirtaura, distilled in Tbilisi, Georgia.`;
}

export function buildProductSchema(
  product: Pick<
    CatalogProduct,
    "name" | "shortDescription" | "category" | "image" | "variants"
  >,
  locale: "ka" | "en",
  url: string,
) {
  const defaultVariant =
    product.variants.find((variant) => variant.isDefault) ??
    product.variants[0];
  const price = defaultVariant?.priceGel;
  const stockQty = defaultVariant?.stockQty ?? 0;
  const availability =
    stockQty > 0
      ? "https://schema.org/InStock"
      : "https://schema.org/OutOfStock";

  return {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name[locale] || product.name.en,
    description: getProductMetaDescription(product, locale),
    image: product.image.startsWith("http")
      ? product.image
      : `${getSiteUrl()}${product.image}`,
    brand: {
      "@type": "Brand",
      name: site.name,
    },
    category: product.category,
    offers: {
      "@type": "Offer",
      url,
      availability,
      priceCurrency: "GEL",
      ...(typeof price === "number" ? { price: price.toString() } : {}),
    },
    additionalProperty: [
      {
        "@type": "PropertyValue",
        name: locale === "ka" ? "ABV" : "ABV",
        value: product.variants[0]?.sizeMl
          ? `${product.variants[0].sizeMl} ml`
          : undefined,
      },
    ].filter(Boolean),
  };
}
