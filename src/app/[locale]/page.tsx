import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import Image from "next/image";
import { Link } from "@/i18n/navigation";
import StoreLocatorBanner from "@/components/StoreLocatorBanner";
import FadeIn from "@/components/ui/FadeIn";
import ProductCard from "@/components/ProductCard";
import SocialSection from "@/components/SocialSection";
import JsonLd from "@/components/JsonLd";
import SpirtauraWordmark from "@/components/Wordmark";
import { getCatalogProducts, type CatalogProduct } from "@/lib/catalog";
import { getRetailersByType } from "@content/retailers";
import { site } from "@content/site";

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

  const buyRetailers = [
    ...getRetailersByType("delivery"),
    ...getRetailersByType("online"),
  ];

  const products = await getCatalogProducts();
  const categoryOrder = [
    "chacha",
    "vodka",
    "gin",
    "absinthe",
    "versus",
  ] as const;
  const previewProducts = categoryOrder
    .map((cat) => products.find((p) => p.category === cat))
    .filter(Boolean) as CatalogProduct[];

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

      {/* ── Product range preview ─────────────────────────────────── */}
      <section className="bg-cream-dark py-24">
        <div className="max-w-6xl mx-auto px-6">
          <FadeIn className="text-center mb-14">
            <p className="text-xs tracking-widest uppercase text-charcoal/40 mb-3">
              {t("productsIntro")}
            </p>
            <h2 className="font-heading text-4xl sm:text-5xl">
              {t("productsSectionTitle")}
            </h2>
            <span className="gold-divider mx-auto" />
          </FadeIn>

          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-5 gap-4">
            {previewProducts.map((product, i) => (
              <FadeIn key={product.slug} delay={i * 0.08}>
                <ProductCard
                  product={product}
                  locale={l}
                  abvLabel={tp("abvLabel")}
                />
              </FadeIn>
            ))}
          </div>
          {/* ── About teaser ──────────────────────────────────────────── */}
          <section className="py-24 px-6">
            <FadeIn className="max-w-2xl mx-auto text-center">
              <p className="text-xs tracking-widest uppercase text-gold mb-4">
                {t("aboutSectionTitle")}
              </p>
              <h2 className="font-heading text-4xl sm:text-5xl mb-6 leading-tight">
                <SpirtauraWordmark className="text-4xl sm:text-5xl" />
              </h2>
              <span className="gold-divider mx-auto" />
              <p className="mt-6 text-charcoal/75 leading-relaxed text-lg">
                {t("aboutTeaser")}
              </p>
              <Link
                href="/about"
                className="inline-flex items-center gap-2 mt-8 text-xs tracking-widest uppercase text-gold hover:gap-3 transition-all duration-300"
              >
                {t("aboutLink")}
                <span aria-hidden>→</span>
              </Link>
            </FadeIn>
          </section>

          <FadeIn className="text-center mt-12">
            <Link
              href="/products"
              className="inline-block bg-charcoal text-cream px-10 py-3.5 text-xs tracking-widest uppercase hover:bg-gold transition-colors duration-300"
            >
              {t("productsLink")}
            </Link>
          </FadeIn>
        </div>
      </section>

      {/* ── Social / Follow us ────────────────────────────────────── */}
      <SocialSection />

      {/* ── Where to buy ──────────────────────────────────────────── */}
      <section className="py-24 px-6">
        <div className="max-w-4xl mx-auto">
          <FadeIn className="text-center mb-14">
            <h2 className="font-heading text-4xl sm:text-5xl mb-4">
              {t("buySectionTitle")}
            </h2>
            <span className="gold-divider mx-auto" />
          </FadeIn>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-8">
            {/* In person */}
            <FadeIn direction="right">
              <p className="text-xs tracking-widest uppercase text-charcoal/40 mb-4">
                {t("buyInPersonLabel")}
              </p>
              <Link
                href="/where-to-buy"
                className="group block border border-charcoal/12 px-7 py-6 hover:border-gold transition-colors duration-300"
              >
                <p className="font-heading text-2xl mb-2 group-hover:text-gold transition-colors">
                  {site.name}
                </p>
                <p className="text-charcoal/55 text-sm leading-relaxed">
                  {site.address.street}
                </p>
                <p className="text-charcoal/55 text-sm">{site.address.city}</p>
              </Link>
            </FadeIn>

            {/* Online */}
            <FadeIn direction="left">
              <p className="text-xs tracking-widest uppercase text-charcoal/40 mb-4">
                {t("buyOnlineLabel")}
              </p>
              <div className="flex flex-wrap gap-3">
                {buyRetailers.map((r) => (
                  <a
                    key={r.slug}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center gap-2.5 border border-charcoal/12 px-4 py-3 hover:border-gold hover:shadow-sm transition-all duration-300 text-sm"
                  >
                    {r.logo && (
                      <Image
                        src={r.logo}
                        alt={r.name}
                        width={22}
                        height={22}
                        className="rounded shrink-0"
                      />
                    )}
                    {r.name}
                  </a>
                ))}
                {buyRetailers.length === 0 && (
                  <Link
                    href="/where-to-buy"
                    className="text-sm text-charcoal/50 underline underline-offset-2"
                  >
                    {t("buyOnlineLabel")} →
                  </Link>
                )}
              </div>
            </FadeIn>
          </div>
        </div>
      </section>

      {/* ── Visit teaser ──────────────────────────────────────────── */}
      <section className="relative bg-charcoal text-cream py-28 px-6 overflow-hidden">
        {/* Decorative background glow */}
        <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(192,160,80,0.08)_0%,transparent_70%)]" />
        <FadeIn className="relative z-10 max-w-xl mx-auto text-center">
          <p className="text-xs tracking-widest uppercase text-gold/70 mb-4">
            {t("visitSectionTitle")}
          </p>
          <h2 className="font-heading text-4xl sm:text-5xl mb-4 leading-tight">
            {t("visitSectionTitle")}
          </h2>
          <span className="gold-divider mx-auto" />
          <p className="mt-6 text-cream/65 text-lg leading-relaxed">
            {t("visitTeaser")}
          </p>
          <Link
            href="/visit"
            className="inline-block mt-10 bg-gold text-charcoal px-10 py-3.5 text-xs tracking-widest uppercase font-semibold hover:brightness-110 transition-all duration-300"
          >
            {t("visitLink")}
          </Link>
        </FadeIn>
      </section>
    </>
  );
}
