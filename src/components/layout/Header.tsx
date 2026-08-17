"use client";

import { useState } from "react";
import Image from "next/image";
import { AnimatePresence, motion } from "framer-motion";
import { useTranslations } from "next-intl";
import { Link, usePathname } from "@/i18n/navigation";
import LanguageToggle from "./LanguageToggle";
import SpirtauraWordmark from "../Wordmark";
import PillButton from "../ui/PillButton";
import CartButton from "../cart/CartButton";

const NAV_LINKS = [
  { key: "products", href: "/products" },
  { key: "about", href: "/about" },
  { key: "whereToBuy", href: "/where-to-buy" },
  { key: "visit", href: "/visit" },
  { key: "contact", href: "/contact" },
] as const;

export default function Header() {
  const [open, setOpen] = useState(false);
  const t = useTranslations("Nav");
  const pathname = usePathname();

  return (
    <>
      <header className="sticky top-0 z-40 px-4 pt-4">
        <div className="max-w-6xl mx-auto px-5 h-16 flex items-center justify-between gap-6 rounded-full bg-charcoal/90 backdrop-blur-xl border border-cream/10 shadow-lg shadow-charcoal/20 text-cream">
          {/* Logo — emblem + wordmark side by side */}
          <Link
            href="/"
            className="shrink-0 flex items-center gap-2.5"
            aria-label="Spirtaura — Home"
          >
            {/* Square emblem: 1024×1024, displayed at 48px */}
            <Image
              src="/logo.png"
              alt="Spirtaura"
              width={1024}
              height={1024}
              sizes="48px"
              className="h-12 w-auto md:h-12"
              priority
            />
            <SpirtauraWordmark className="text-2xl" darkBg />
          </Link>

          {/* Desktop nav — centered */}
          <nav
            className="hidden md:flex flex-1 items-center justify-center gap-7 text-xs tracking-widest uppercase"
            aria-label="Main navigation"
          >
            {NAV_LINKS.map(({ key, href }) => (
              <Link
                key={key}
                href={href}
                className={`transition-colors hover:text-gold ${
                  pathname === href ? "text-gold" : "text-cream/70"
                }`}
              >
                {t(key)}
              </Link>
            ))}
          </nav>

          {/* Right side */}
          <div className="flex items-center gap-4 shrink-0">
            <LanguageToggle dark />
            <div className="hidden lg:block">
              <PillButton
                label={t("findUs")}
                href="/where-to-buy"
                variant="dark"
                badge="gold"
                ariaLabel={t("findUs")}
              />
            </div>
            {/* <CartButton /> */}
            {/* Mobile hamburger */}
            <button
              type="button"
              className="md:hidden p-2.5 rounded-full bg-charcoal border border-cream/10 text-cream/80 hover:text-cream transition-colors"
              aria-label={open ? t("closeMenu") : t("openMenu")}
              aria-expanded={open}
              aria-controls="mobile-nav"
              onClick={() => setOpen((v) => !v)}
            >
              {open ? (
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
              ) : (
                <svg
                  width="22"
                  height="22"
                  viewBox="0 0 24 24"
                  fill="none"
                  stroke="currentColor"
                  strokeWidth="1.5"
                >
                  <line x1="3" y1="7" x2="21" y2="7" />
                  <line x1="3" y1="12" x2="21" y2="12" />
                  <line x1="3" y1="17" x2="21" y2="17" />
                </svg>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Mobile nav — fixed sibling, animated with AnimatePresence */}
      <AnimatePresence>
        {open && (
          <motion.div
            id="mobile-nav"
            key="mobile-nav"
            initial={{ opacity: 0, y: -8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -8 }}
            transition={{ duration: 0.2, ease: "easeOut" }}
            className="fixed inset-x-4 top-[88px] z-40 rounded-card bg-charcoal/80 backdrop-blur-xl border border-cream/10 shadow-xl shadow-charcoal/30 overflow-hidden md:hidden"
          >
            <nav aria-label="Mobile navigation">
              <ul className="flex flex-col px-5 py-3">
                <li>
                  <Link
                    href="/"
                    onClick={() => setOpen(false)}
                    className={`block py-3 text-sm tracking-widest uppercase transition-colors hover:text-gold ${
                      pathname === "/" ? "text-gold" : "text-cream/70"
                    }`}
                  >
                    {t("home")}
                  </Link>
                </li>
                {NAV_LINKS.map(({ key, href }, i) => (
                  <motion.li
                    key={key}
                    initial={{ opacity: 0, x: -12 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.05 + i * 0.05, duration: 0.25 }}
                  >
                    <Link
                      href={href}
                      onClick={() => setOpen(false)}
                      className={`block py-3 text-sm tracking-widest uppercase transition-colors hover:text-gold ${
                        pathname === href ? "text-gold" : "text-cream/70"
                      }`}
                    >
                      {t(key)}
                    </Link>
                  </motion.li>
                ))}
              </ul>
            </nav>
          </motion.div>
        )}
      </AnimatePresence>
    </>
  );
}
