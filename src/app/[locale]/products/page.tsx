import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ProductCard from "@/components/ProductCard";
import { products } from "@content/products";

type Props = { params: Promise<{ locale: string }> };

const CATEGORIES = ["vodka", "chacha", "versus", "absinthe", "gin"] as const;

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return { title: t("productsTitle") };
}

export default async function ProductsPage({ params }: Props) {
  const { locale } = await params;
  const l = locale as "ka" | "en";
  const t = await getTranslations({ locale, namespace: "Products" });

  // Flatten all products in category order.
  // Tag the first product of each category so it gets a label badge.
  const orderedProducts = CATEGORIES.flatMap((cat) =>
    products
      .filter((p) => p.category === cat)
      .map((p, i) => ({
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

      {/* Single continuous grid — category label badge on the first card of each group */}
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
