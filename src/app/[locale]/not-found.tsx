"use client";

import { useTranslations } from "next-intl";
import PillButton from "@/components/ui/PillButton";

export default function NotFound() {
  const t = useTranslations("NotFound");
  return (
    <div className="max-w-2xl mx-auto px-6 py-28 sm:py-36 text-center">
      <p className="text-xs tracking-widest uppercase text-gold font-bold mb-4">404</p>
      <h1 className="font-heading font-black text-5xl sm:text-6xl mb-5 leading-[1.05]">
        {t("title")}
      </h1>
      <p className="text-charcoal/70 text-lg mb-10">{t("message")}</p>
      <div className="flex justify-center">
        <PillButton label={t("cta")} href="/" variant="dark" badge="gold" />
      </div>
    </div>
  );
}
