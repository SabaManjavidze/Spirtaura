"use client";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import Image from "next/image";

type Status = "loading" | "pending" | "verified" | "blocked";

const STORAGE_KEY = "spirtaura_age_verified";

export default function AgeGate() {
  const [status, setStatus] = useState<Status>("loading");
  const t = useTranslations("AgeGate");

  useEffect(() => {
    const stored = localStorage.getItem(STORAGE_KEY);
    setStatus(stored === "yes" ? "verified" : "pending");
  }, []);

  if (status === "loading" || status === "verified") return null;

  const handleYes = () => {
    localStorage.setItem(STORAGE_KEY, "yes");
    setStatus("verified");
  };

  const handleNo = () => {
    setStatus("blocked");
  };

  if (status === "blocked") {
    return (
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby="age-blocked-title"
        className="fixed inset-0 z-[100] flex flex-col items-center justify-center bg-charcoal text-cream text-center px-6"
      >
        <Image
          src="/logo.png"
          alt="Spirtaura"
          width={180}
          height={48}
          className="mb-10 invert"
        />
        <h1 id="age-blocked-title" className="font-heading text-3xl mb-4">
          {t("blockedTitle")}
        </h1>
        <p className="text-cream/80 max-w-xs">{t("blockedMessage")}</p>
        <p className="mt-6 text-sm text-cream/50">{t("blockedCta")}</p>
      </div>
    );
  }

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="age-gate-title"
      className="fixed inset-0 z-[100] flex items-center justify-center bg-charcoal/90 backdrop-blur-sm px-4"
    >
      <div className="bg-cream text-charcoal text-center px-10 py-12 max-w-sm w-full rounded-sm shadow-2xl">
        <Image
          src="/logo.png"
          alt="Spirtaura"
          width={180}
          height={48}
          className="mx-auto mb-8"
        />
        <span className="gold-divider mx-auto" />
        <h2 id="age-gate-title" className="font-heading text-2xl mt-2 mb-2">
          {t("question")}
        </h2>
        <p className="text-charcoal/60 text-sm mb-8">{t("subtitle")}</p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={handleYes}
            className="flex-1 bg-charcoal text-cream py-3 px-6 text-sm tracking-widest uppercase hover:bg-gold transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-gold"
          >
            {t("yes")}
          </button>
          <button
            onClick={handleNo}
            className="flex-1 border border-charcoal/30 text-charcoal/70 py-3 px-6 text-sm tracking-widest uppercase hover:border-charcoal transition-colors duration-200 focus-visible:outline-2 focus-visible:outline-charcoal"
          >
            {t("no")}
          </button>
        </div>
      </div>
    </div>
  );
}
