"use client";

import { useEffect, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import RoundedCard from "@/components/ui/RoundedCard";
import PillButton from "@/components/ui/PillButton";
import BottleShape from "@/components/ui/BottleShape";
import FadeIn from "@/components/ui/FadeIn";
import { site } from "@content/site";

export default function SocialSection() {
  const t = useTranslations("Social");
  const [isOpen, setIsOpen] = useState(false);
  const close = () => setIsOpen(false);

  // Close on Escape; lock body scroll while open.
  useEffect(() => {
    if (!isOpen) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && close();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [isOpen]);

  const socials = [
    {
      key: "instagram",
      name: "Instagram",
      url: site.social.instagram,
      aria: t("instagramAria"),
    },
    {
      key: "facebook",
      name: "Facebook",
      url: site.social.facebook,
      aria: t("facebookAria"),
    },
  ].filter((s) => s.url && !s.url.startsWith("TODO"));

  return (
    <section className="py-16 px-6">
      <FadeIn className="max-w-6xl mx-auto">
        <RoundedCard className="min-h-[340px] flex items-end">
          {/*
            TODO: replace with real lifestyle photo - bottle in hand /
            poured glass / supra table. Do not launch this section with a
            mismatched photo. The striped layer below is a placeholder only.
          */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "repeating-linear-gradient(135deg, #1f1f1f 0px, #1f1f1f 28px, #161616 28px, #161616 56px)",
            }}
          />

          {/* Readability overlay: strong charcoal on the text side, fading right */}
          <div
            aria-hidden
            className="absolute inset-0"
            style={{
              background:
                "linear-gradient(105deg, rgba(26,26,26,0.92) 30%, rgba(26,26,26,0.55) 55%, rgba(26,26,26,0.15) 100%)",
            }}
          />

          {/* Decorative bottles, right side, varied tilt */}
          <div aria-hidden className="absolute inset-0 pointer-events-none">
            <BottleShape
              tilt={-8}
              className="absolute right-[6%] bottom-[8%] w-20 sm:w-24 text-cream/25"
            />
            <BottleShape
              tilt={10}
              className="absolute right-[19%] -bottom-[6%] w-16 sm:w-20 text-gold/35 hidden sm:block"
            />
            <BottleShape
              tilt={18}
              className="absolute right-[30%] bottom-[22%] w-12 sm:w-14 text-gold/20 hidden md:block"
            />
          </div>

          {/* Content — bottom-left */}
          <div className="relative z-10 p-8 sm:p-12 max-w-[320px]">
            <p className="text-xs tracking-widest uppercase text-gold font-bold mb-4">
              {t("eyebrow")}
            </p>
            <h2 className="font-heading font-black text-cream text-3xl sm:text-4xl md:text-5xl leading-[1.08] whitespace-pre-line">
              {t("headline")}
            </h2>
            <div className="mt-8">
              <PillButton
                label={t("followUs")}
                ariaLabel={t("followAria")}
                variant="cream"
                badge="dark"
                onClick={() => setIsOpen(true)}
              />
            </div>
          </div>
        </RoundedCard>
      </FadeIn>

      {/* Social links modal */}
      <AnimatePresence>
        {isOpen && (
          <>
            <motion.div
              key="social-backdrop"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              transition={{ duration: 0.2 }}
              className="fixed inset-0 z-[80] bg-charcoal/60 backdrop-blur-[2px]"
              onClick={close}
              aria-hidden
            />
            <motion.div
              key="social-panel"
              initial={{ opacity: 0, y: 16 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 16 }}
              transition={{ duration: 0.25, ease: [0.22, 1, 0.36, 1] }}
              className="fixed inset-0 z-[90] flex items-center justify-center p-6"
              onClick={close}
            >
              <div
                role="dialog"
                aria-modal="true"
                aria-label={t("modalTitle")}
                onClick={(e) => e.stopPropagation()}
                className="w-full max-w-sm bg-cream rounded-3xl shadow-2xl p-8"
              >
                <div className="flex items-center justify-between mb-6">
                  <h3 className="font-heading text-2xl">{t("modalTitle")}</h3>
                  <button
                    type="button"
                    onClick={close}
                    aria-label={t("close")}
                    className="p-2.5 -mr-2 text-charcoal/60 hover:text-charcoal transition-colors"
                  >
                    <svg
                      width="22"
                      height="22"
                      viewBox="0 0 24 24"
                      fill="none"
                      stroke="currentColor"
                      strokeWidth="1.5"
                    >
                      <line x1="18" y1="6" x2="6" y2="18" />
                      <line x1="6" y1="6" x2="18" y2="18" />
                    </svg>
                  </button>
                </div>
                <ul className="space-y-3">
                  {socials.map((s) => (
                    <li key={s.key}>
                      <a
                        href={s.url}
                        target="_blank"
                        rel="noopener noreferrer"
                        aria-label={s.aria}
                        className="group flex items-center justify-between border border-charcoal/12 rounded-xl px-5 py-4 hover:border-gold transition-colors duration-300"
                      >
                        <span className="text-sm tracking-widest uppercase">
                          {s.name}
                        </span>
                        <span
                          aria-hidden
                          className="text-gold group-hover:translate-x-1 transition-transform duration-300"
                        >
                          →
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
              </div>
            </motion.div>
          </>
        )}
      </AnimatePresence>
    </section>
  );
}
