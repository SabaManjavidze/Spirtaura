import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ProductCard from "@/components/ProductCard";
import { getCatalogProducts } from "@/lib/catalog";

type Props = { params: Promise<{ locale: string }> };

const CATEGORIES = [
  "vodka",
  "chacha",
  "versus",
  "absinthe",
  "gin",
  "gift",
  "accessory",
] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("productsTitle"),
    description:
      locale === "ka"
        ? "Spirtaura-ს კრაფტული სპირტები: ჭაჭა, არაყი, ჯინი და აბსენტი თბილისიდან."
        : "Explore Spirtaura’s craft spirits: chacha, vodka, gin and absinthe from Tbilisi.",
    alternates: {
      canonical: `https://spirtaura.com/${locale}/products`,
    },
  };
}

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params;
  const l = locale as "ka" | "en";
  const t = await getTranslations({ locale, namespace: "Products" });

  const products = await getCatalogProducts();

  // Flatten all products in category order, each tagged with its label badge.
  const orderedProducts = CATEGORIES.flatMap((cat) =>
    products
      .filter((p) => p.category === cat)
      .map((p) => ({
        product: p,
        categoryLabel: t(`categories.${cat}`),
      })),
  );

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      {/* Page header */}
      <div className="text-center mb-16">
        <h1 className="font-heading text-4xl sm:text-5xl mb-4">
          {t("pageTitle")}
        </h1>
        <span className="gold-divider mx-auto" />
        <p className="mt-5 text-charcoal/70 text-lg max-w-xl mx-auto">
          {t("intro")}
        </p>
      </div>

      {/* Single continuous grid — category label badge on each card */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
        {orderedProducts.map(({ product, categoryLabel }) => (
          <ProductCard
            key={product.slug}
            product={product}
            locale={l}
            abvLabel={t("abvLabel")}
            categoryLabel={categoryLabel}
          />
        ))}
      </div>
    </div>
  );
}
