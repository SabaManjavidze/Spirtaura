import type { Metadata } from "next";
import { Suspense } from "react";
import { getTranslations } from "next-intl/server";
import ConfirmationContent from "@/components/checkout/ConfirmationContent";

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Confirmation" });
  return { title: t("pageTitle"), robots: { index: false } };
}

export default async function ConfirmationPage({ params }: Props) {
  await params;
  return (
    <div className="max-w-2xl mx-auto px-6 py-16">
      <Suspense>
        <ConfirmationContent />
      </Suspense>
    </div>
  );
}
