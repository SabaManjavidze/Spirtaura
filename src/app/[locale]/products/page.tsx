import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import ProductGrid from "@/components/ProductGrid";
import SectionHeading from "@/components/ui/SectionHeading";
import { getCatalogProducts, type CatalogProduct } from "@/lib/catalog";

type Props = { params: Promise<{ locale: string }> };

// Grid order: the five spirit families first (Versus highlighted), then
// anything else (gift sets, accessories) — only visible under "All".
const CATEGORY_ORDER = [
  "chacha",
  "vodka",
  "gin",
  "absinthe",
  "versus",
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

  // Spirit families first (Versus highlighted), then gift sets/accessories.
  const orderedProducts: CatalogProduct[] = [
    ...CATEGORY_ORDER.flatMap((cat) => products.filter((p) => p.category === cat)),
    ...products.filter(
      (p) => !(CATEGORY_ORDER as readonly string[]).includes(p.category),
    ),
  ];

  return (
    <div className="max-w-6xl mx-auto px-6 py-16">
      {/* Page header */}
      <SectionHeading
        title={t("pageTitle")}
        subhead={t("intro")}
        level={1}
        className="mb-14"
      />

      <ProductGrid
        products={orderedProducts}
        locale={l}
        abvLabel={t("abvLabel")}
        filterLabel={t("filterLabel")}
      />
    </div>
  );
}
