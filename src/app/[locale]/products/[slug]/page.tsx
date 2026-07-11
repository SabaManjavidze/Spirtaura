import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import AddToCartButton from "@/components/cart/AddToCartButton";
import PillButton from "@/components/ui/PillButton";
import { gildiaProductUrls } from "@content/gildia";
import { site } from "@content/site";
import { defaultVariant, getCatalogProduct } from "@/lib/catalog";
import { formatGel } from "@/lib/format";
import { buildProductSchema, getProductMetaDescription } from "@/lib/seo";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const l = locale as "ka" | "en";
  const product = await getCatalogProduct(slug);
  if (!product) return {};
  return {
    title: product.name[l],
    description: getProductMetaDescription(product, l),
    alternates: {
      canonical: `https://spirtaura.com/${locale}/products/${slug}`,
    },
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  const l = locale as "ka" | "en";
  const t = await getTranslations({ locale, namespace: "Products" });

  const product = await getCatalogProduct(slug);
  if (!product) notFound();

  const variant = defaultVariant(product);
  const hasPrice = variant !== undefined && variant.priceGel !== null;
  const outOfStock = hasPrice && variant.stockQty <= 0;

  const gildiaUrl = gildiaProductUrls[product.slug];
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${site.address.lat},${site.address.lng}`;

  const productSchema = buildProductSchema(
    product,
    l,
    `https://spirtaura.com/${locale}/products/${slug}`,
  );

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(productSchema) }}
      />
      <Link
        href="/products"
        className="text-xs tracking-widest uppercase text-charcoal/50 hover:text-gold transition-colors mb-10 block"
      >
        {t("backToProducts")}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* Product image */}
        <div className="relative aspect-[2/3] bg-cream-dark rounded-card overflow-hidden">
          <Image
            src={product.image}
            alt={product.name[l]}
            fill
            sizes="(max-width: 768px) 100vw, 50vw"
            className="object-cover"
            priority
          />
        </div>

        {/* Product info */}
        <div className="pt-4">
          <h1 className="font-heading font-black text-4xl sm:text-5xl mb-4 leading-[1.05]">
            {product.name[l]}
          </h1>
          <span className="gold-divider" />

          <div className="flex items-baseline gap-4 mt-4 mb-6">
            {product.abv !== null && (
              <p className="text-sm text-gold tracking-wide">
                {t("abvLabel")}: {product.abv}%
              </p>
            )}
            {variant?.sizeMl && (
              <p className="text-sm text-charcoal/50">{variant.sizeMl} ml</p>
            )}
          </div>

          {hasPrice && (
            <p className="mb-6">
              {variant.compareAtPriceGel !== null &&
                variant.compareAtPriceGel > (variant.priceGel ?? 0) && (
                  <span className="text-base text-charcoal/40 line-through mr-3">
                    {formatGel(variant.compareAtPriceGel)}
                  </span>
                )}
              <span className="font-heading text-3xl tabular-nums">
                {formatGel(variant.priceGel!)}
              </span>
            </p>
          )}

          <p className="text-charcoal/80 leading-relaxed mb-6">
            {product.shortDescription[l]}
          </p>

          {product.longDescription && (
            <div className="mt-6 border-t border-charcoal/10 pt-6">
              <p className="text-charcoal/70 leading-relaxed whitespace-pre-line">
                {product.longDescription[l]}
              </p>
            </div>
          )}

          {/* Buy: in-site cart and/or Gildia listing — else shop-only card */}
          <div className="mt-8 flex flex-col sm:flex-row gap-4 sm:items-center">
            {hasPrice && (
              <AddToCartButton product={product} variant={variant} />
            )}
            {outOfStock && (
              <p className="text-sm text-charcoal/50">{t("outOfStockNote")}</p>
            )}
            {gildiaUrl && (
              <PillButton
                label={t("orderOnGildia")}
                href={gildiaUrl}
                variant="gold"
                badge="dark"
              />
            )}
          </div>

          {gildiaUrl && !hasPrice && (
            <p className="mt-6 text-xs text-charcoal/45 leading-relaxed">
              {t("gildiaNote")}
            </p>
          )}

          {hasPrice && (
            <p className="mt-6 text-xs text-charcoal/45 leading-relaxed">
              {t("deliveryNote")}
            </p>
          )}

          {/* Not orderable online yet — self-contained shop card */}
          {!hasPrice && !gildiaUrl && (
            <div className="mt-8 bg-cream-dark rounded-card p-6 sm:p-8">
              <p className="text-md tracking-widest uppercase text-gold font-black mb-3">
                {t("shopOnlyTitle")}!!
              </p>
              <p className="text-charcoal/75 leading-relaxed mb-5">
                {t("shopOnlyText")}
              </p>
              <address className="not-italic text-sm text-charcoal/60 space-y-1">
                <p>
                  {l === "ka" ? site.address.streetKa : site.address.street},{" "}
                  {l === "ka" ? site.address.cityKa : site.address.city}
                </p>
                <p>{site.hours[l]}</p>
              </address>
              <a
                href={mapsUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-flex items-center gap-1.5 mt-4 text-xs tracking-widest uppercase text-gold hover:text-charcoal transition-colors"
              >
                {t("openInMaps")} <span aria-hidden>↗</span>
              </a>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
