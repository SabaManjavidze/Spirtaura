import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import FadeIn from "@/components/ui/FadeIn";
import RoundedCard from "@/components/ui/RoundedCard";
import SectionHeading from "@/components/ui/SectionHeading";
import { aboutEn } from "@content/copy/about.en";
import { aboutKa } from "@content/copy/about.ka";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  return {
    title: t("aboutTitle"),
    description:
      locale === "ka"
        ? "Spirtaura-ს ისტორია, ტრადიციული ქართული მეთოდები და თანამედროვე კრაფტული დისტილერია თბილისის გულში."
        : "Learn about Spirtaura: Georgian traditions, modern craft distillation, and the story behind our spirits in Tbilisi.",
    alternates: {
      canonical: `https://spirtaura.com/${locale}/about`,
    },
  };
}

export default async function AboutPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "About" });

  const copy = locale === "ka" ? aboutKa : aboutEn;

  const sections = [
    { key: "origin", data: copy.origin },
    { key: "heritage", data: copy.heritage },
    { key: "name", data: copy.name },
    { key: "method", data: copy.method },
    { key: "sourcing", data: copy.sourcing },
    { key: "character", data: copy.character },
  ] as const;

  return (
    <div className="max-w-4xl mx-auto px-6 py-20">
      {/* Page header */}
      <FadeIn className="mb-16">
        <SectionHeading title={t("pageTitle")} level={1} />
      </FadeIn>

      {/* Story sections — alternating cream / white rounded cards */}
      <div className="space-y-6">
        {sections.map(({ key, data }, idx) => {
          const dark = idx % 2 === 1;
          return (
            <FadeIn key={key} delay={0.05} direction={idx % 2 === 0 ? "left" : "right"}>
              <RoundedCard
                variant={dark ? "charcoal" : "white"}
                padded
                className="sm:p-12"
              >
                <h2
                  className={`font-heading font-black text-2xl sm:text-3xl mb-3 leading-tight ${
                    dark ? "text-cream" : "text-charcoal"
                  }`}
                >
                  {data.title}
                </h2>
                <span className="gold-divider" />
                <p
                  className={`leading-relaxed text-lg ${
                    dark ? "text-cream/70" : "text-charcoal/75"
                  }`}
                >
                  {data.body}
                </p>
              </RoundedCard>
            </FadeIn>
          );
        })}
      </div>

      {/* Founding note */}
      <FadeIn className="mt-16 text-center">
        <p className="text-charcoal/60 text-base italic mb-6">{t("findUs")}</p>
        <span className="text-sm text-charcoal/30 tracking-widest uppercase">
          Spirtaura · Tbilisi · est. 2015
        </span>
      </FadeIn>
    </div>
  );
}
