import type { Metadata } from "next";
import {
  Cormorant_Garamond,
  Noto_Serif_Georgian,
  Noto_Sans_Georgian,
} from "next/font/google";
import { NextIntlClientProvider, hasLocale } from "next-intl";
import { getMessages, getTranslations } from "next-intl/server";
import { notFound } from "next/navigation";
import { routing } from "@/i18n/routing";
import Header from "@/components/layout/Header";
import Footer from "@/components/layout/Footer";
import AgeGate from "@/components/AgeGate";
import ConsentBanner from "@/components/ConsentBanner";
import CartProvider from "@/components/cart/CartProvider";
import CartDrawer from "@/components/cart/CartDrawer";
import Analytics from "@/components/Analytics";
import { Analytics as VercelAnalytics } from "@vercel/analytics/next";
import { getSiteUrl } from "@/lib/seo";
import "../globals.css";

// Elegant Latin serif for headings.
// Georgian characters fall back to Noto Serif Georgian via CSS font-family cascade.
const cormorant = Cormorant_Garamond({
  subsets: ["latin"],
  weight: ["300", "400", "500", "600"],
  style: ["normal", "italic"],
  variable: "--font-cormorant",
  display: "swap",
});

// Georgian serif for headings in ka locale.
const notoSerifGeorgian = Noto_Serif_Georgian({
  subsets: ["georgian"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-noto-serif-georgian",
  display: "swap",
});

// Georgian + Latin sans for body text across both locales.
const notoSansGeorgian = Noto_Sans_Georgian({
  subsets: ["georgian", "latin"],
  weight: ["300", "400", "500", "600"],
  variable: "--font-noto-sans-georgian",
  display: "swap",
});

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "Metadata" });
  const siteUrl = getSiteUrl();

  return {
    metadataBase: new URL(siteUrl),
    title: {
      template: `%s | ${t("siteName")}`,
      default: t("homeTitle"),
    },
    description: t("siteDescription"),
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        ka: `${siteUrl}/ka`,
        en: `${siteUrl}/en`,
        "x-default": `${siteUrl}/ka`,
      },
    },
    openGraph: {
      siteName: t("siteName"),
      title: t("homeTitle"),
      description: t("siteDescription"),
      locale: locale === "ka" ? "ka_GE" : "en_US",
      alternateLocale: locale === "ka" ? "en_US" : "ka_GE",
      type: "website",
      url: `${siteUrl}/${locale}`,
      images: [
        {
          url: `${siteUrl}/favicon/apple-touch-icon.png`,
          width: 180,
          height: 180,
          alt: t("siteName"),
        },
      ],
    },
    twitter: {
      card: "summary_large_image",
    },
    icons: {
      icon: [
        {
          url: "/favicon/favicon-16x16.png",
          sizes: "16x16",
          type: "image/png",
        },
        {
          url: "/favicon/favicon-32x32.png",
          sizes: "32x32",
          type: "image/png",
        },
        { url: "/favicon/favicon.ico", sizes: "any" },
      ],
      apple: {
        url: "/favicon/apple-touch-icon.png",
        sizes: "180x180",
        type: "image/png",
      },
    },
    manifest: "/favicon/site.webmanifest",
  };
}

export function generateStaticParams() {
  return routing.locales.map((locale) => ({ locale }));
}

export default async function LocaleLayout({
  children,
  params,
}: {
  children: React.ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;

  if (!hasLocale(routing.locales, locale)) {
    notFound();
  }

  const messages = await getMessages();

  const fontVars = [
    cormorant.variable,
    notoSerifGeorgian.variable,
    notoSansGeorgian.variable,
  ].join(" ");

  return (
    <html lang={locale} className={fontVars}>
      <body className="flex flex-col min-h-screen">
        <NextIntlClientProvider messages={messages}>
          <CartProvider>
            <AgeGate />
            <ConsentBanner />
            <Analytics />
            <VercelAnalytics />
            <Header />
            <main id="main-content" className="flex-1">
              {children}
            </main>
            <Footer />
            <CartDrawer />
          </CartProvider>
        </NextIntlClientProvider>
      </body>
    </html>
  );
}
