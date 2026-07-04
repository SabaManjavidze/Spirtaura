import type { Metadata } from "next";
import { getTranslations } from "next-intl/server";
import CheckoutForm, { type CheckoutZone } from "@/components/checkout/CheckoutForm";
import { getAvailableZones } from "@content/shipping";
import { isTbcConfigured } from "@/lib/payments/tbc";
import { isSupabaseConfigured } from "@/lib/supabase/config";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Checkout" });
  return { title: t("pageTitle"), robots: { index: false } };
}

export default async function CheckoutPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Checkout" });

  const zones: CheckoutZone[] = getAvailableZones().map((z) => ({
    slug: z.slug,
    name: z.name,
    feeGel: z.feeGel ?? 0,
    freeAboveGel: z.freeAboveGel ?? null,
    eta: z.eta,
  }));

  return (
    <div className="max-w-5xl mx-auto px-6 py-14">
      <div className="text-center mb-12">
        <h1 className="font-heading text-4xl sm:text-5xl mb-4">{t("pageTitle")}</h1>
        <span className="gold-divider mx-auto" />
      </div>

      <CheckoutForm
        zones={zones}
        tbcAvailable={isTbcConfigured()}
        commerceEnabled={isSupabaseConfigured()}
      />
    </div>
  );
}
