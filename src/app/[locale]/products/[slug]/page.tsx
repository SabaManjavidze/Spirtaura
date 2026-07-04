import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { notFound } from "next/navigation";
import { Link } from "@/i18n/navigation";
import { products, getProductBySlug } from "@content/products";

type Props = { params: Promise<{ locale: string; slug: string }> };

export async function generateStaticParams() {
  return products.map((p) => ({ slug: p.slug }));
}

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale, slug } = await params;
  const l = locale as "ka" | "en";
  const product = getProductBySlug(slug);
  if (!product) return {};
  return {
    title: product.name[l],
    description: product.shortDescription[l],
  };
}

export default async function ProductDetailPage({ params }: Props) {
  const { locale, slug } = await params;
  const l = locale as "ka" | "en";
  const t = await getTranslations({ locale, namespace: "Products" });

  const product = getProductBySlug(slug);
  if (!product) notFound();

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      <Link
        href="/products"
        className="text-xs tracking-widest uppercase text-charcoal/50 hover:text-gold transition-colors mb-10 block"
      >
        {t("backToProducts")}
      </Link>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12 items-start">
        {/* Product image */}
        <div className="relative aspect-[2/3] bg-cream-dark">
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
          <h1 className="font-heading text-4xl mb-4">{product.name[l]}</h1>
          <span className="gold-divider" />

          {product.abv !== undefined && (
            <p className="text-sm text-gold tracking-wide mt-4 mb-6">
              {t("abvLabel")}: {product.abv}%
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

          {product.whereToBuyUrl &&
            !product.whereToBuyUrl.startsWith("TODO") && (
              <a
                href={product.whereToBuyUrl}
                target="_blank"
                rel="noopener noreferrer"
                className="inline-block mt-8 bg-charcoal text-cream px-8 py-3 text-xs tracking-widest uppercase hover:bg-gold transition-colors"
              >
                {t("whereToBuyLink")}
              </a>
            )}

          {(!product.whereToBuyUrl ||
            product.whereToBuyUrl.startsWith("TODO")) && (
            <Link
              href="/where-to-buy"
              className="inline-block mt-8 bg-charcoal text-cream px-8 py-3 text-xs tracking-widest uppercase hover:bg-gold transition-colors"
            >
              {t("whereToBuyLink")}
            </Link>
          )}
        </div>
      </div>
    </div>
  );
}
