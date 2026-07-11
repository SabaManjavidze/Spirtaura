import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import StoreLocatorBanner from "@/components/StoreLocatorBanner";
import FadeIn from "@/components/ui/FadeIn";
import ProductShowcase from "@/components/ProductShowcase";
import SocialSection from "@/components/SocialSection";
import SectionHeading from "@/components/ui/SectionHeading";
import PillButton from "@/components/ui/PillButton";
import RoundedCard from "@/components/ui/RoundedCard";
import JsonLd from "@/components/JsonLd";
import SpirtauraWordmark from "@/components/Wordmark";
import { getCatalogProducts, type CatalogProduct } from "@/lib/catalog";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("homeTitle"),
    description: t("siteDescription"),
    alternates: {
      canonical: `https://spirtaura.com/${locale}`,
    },
  };
}

export default async function HomePage({ params }: Props) {
  const { locale } = await params;
  const l = locale as "ka" | "en";
  const t = await getTranslations({ locale, namespace: "Home" });
  const tp = await getTranslations({ locale, namespace: "Products" });

  const products = await getCatalogProducts();
  const categoryOrder = [
    "chacha",
    "vodka",
    "gin",
    "absinthe",
    "versus",
  ] as const;
  // Carousel order: the five spirit families first, anything else after.
  const showcaseProducts: CatalogProduct[] = [
    ...categoryOrder.flatMap((cat) =>
      products.filter((p) => p.category === cat),
    ),
    ...products.filter(
      (p) => !(categoryOrder as readonly string[]).includes(p.category),
    ),
  ];

  return (
    <>
      <JsonLd />

      {/* ── Store locator banner (replaces hero per redesign brief) ── */}
      <StoreLocatorBanner
        eyebrow={t("locatorEyebrow")}
        headline={t("locatorHeadline")}
        tagline={t("heroTagline")}
        ctaLabel={t("locatorCta")}
      />

      {/* ── Product showcase ──────────────────────────────────────── */}
      <section className="pt-20">
        <div className="max-w-6xl mx-auto px-6">
          <FadeIn>
            <SectionHeading
              eyebrow={t("productsIntro")}
              title={t("productsSectionTitle")}
            />
          </FadeIn>
          <ProductShowcase
            products={showcaseProducts}
            locale={l}
            abvLabel={tp("abvLabel")}
            carouselLabel={t("carouselLabel")}
            filterLabel={t("filterLabel")}
          />
          <FadeIn className="text-center mt-10">
            <PillButton
              label={t("productsLink")}
              href="/products"
              variant="dark"
              badge="gold"
            />
          </FadeIn>
        </div>
      </section>

      {/* ── Social / Follow us ────────────────────────────────────── */}
      <SocialSection />

      {/* ── About & Visit teaser cards ────────────────────────────── */}
      <section className="px-6 pb-20 pt-4">
        <div className="max-w-6xl mx-auto grid sm:grid-cols-2 gap-6">
          <FadeIn direction="right" className="h-full">
            <RoundedCard
              variant="white"
              padded
              className="h-full flex flex-col"
            >
              <p className="text-xs tracking-widest uppercase text-gold font-bold mb-3">
                {t("aboutSectionTitle")}
              </p>
              <h2 className="font-heading font-black text-3xl sm:text-4xl leading-tight mb-4">
                <SpirtauraWordmark className="text-3xl sm:text-4xl" />
              </h2>
              <p className="text-charcoal/70 leading-relaxed">
                {t("aboutTeaser")}
              </p>
              <div className="mt-auto pt-8">
                <PillButton
                  label={t("aboutLink")}
                  href="/about"
                  variant="dark"
                  badge="gold"
                />
              </div>
            </RoundedCard>
          </FadeIn>
          <FadeIn direction="left" delay={0.08} className="h-full">
            <RoundedCard
              variant="white"
              padded
              className="h-full flex flex-col"
            >
              <p className="text-xs tracking-widest uppercase text-gold font-bold mb-3">
                {t("visitEyebrow")}
              </p>
              <h2 className="font-heading font-black text-3xl sm:text-4xl leading-tight mb-4">
                {t("visitSectionTitle")}
              </h2>
              <p className="text-charcoal/70 leading-relaxed">
                {t("visitTeaser")}
              </p>
              <div className="mt-auto pt-8">
                <PillButton
                  label={t("visitLink")}
                  href="/visit"
                  variant="gold"
                  badge="dark"
                />
              </div>
            </RoundedCard>
          </FadeIn>
        </div>
      </section>
    </>
  );
}
