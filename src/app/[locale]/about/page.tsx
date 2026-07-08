import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import FadeIn from "@/components/ui/FadeIn";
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
    <div className="max-w-3xl mx-auto px-6 py-20">
      {/* Page header */}
      <FadeIn className="text-center mb-20">
        <h1 className="font-heading text-5xl sm:text-6xl mb-4">
          {t("pageTitle")}
        </h1>
        <span className="gold-divider mx-auto" />
      </FadeIn>

      {/* Story sections */}
      <div className="space-y-20">
        {sections.map(({ key, data }, idx) => (
          <FadeIn
            key={key}
            delay={0.05}
            direction={idx % 2 === 0 ? "left" : "right"}
          >
            <section
              className={`grid grid-cols-1 md:grid-cols-[1fr_2fr] gap-8 items-start ${
                idx % 2 !== 0 ? "md:grid-cols-[2fr_1fr]" : ""
              }`}
            >
              <div className={idx % 2 !== 0 ? "md:order-2" : ""}>
                <h2 className="font-heading text-2xl sm:text-3xl mb-3 leading-tight">
                  {data.title}
                </h2>
                <span className="gold-divider" />
              </div>
              <p
                className={`text-charcoal/75 leading-relaxed text-lg ${
                  idx % 2 !== 0 ? "md:order-1" : ""
                }`}
              >
                {data.body}
              </p>
            </section>
          </FadeIn>
        ))}
      </div>

      {/* Founding note */}
      <FadeIn className="mt-24 border-t border-charcoal/10 pt-10 text-center">
        <p className="text-charcoal/60 text-base italic mb-6">{t("findUs")}</p>
        <span className="text-sm text-charcoal/30 tracking-widest uppercase">
          Spirtaura · Tbilisi · est. 2015
        </span>
      </FadeIn>
    </div>
  );
}
