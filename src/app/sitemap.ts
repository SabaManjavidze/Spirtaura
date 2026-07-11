import type { MetadataRoute } from "next";
import { routing } from "@/i18n/routing";
import { products } from "@content/products";
import { getSiteUrl } from "@/lib/seo";

const BASE_URL = getSiteUrl();

const STATIC_PATHS = [
  "",
  "/products",
  "/about",
  "/where-to-buy",
  "/visit",
  "/contact",
];

export default function sitemap(): MetadataRoute.Sitemap {
  const entries: MetadataRoute.Sitemap = [];

  for (const locale of routing.locales) {
    // Static pages
    for (const path of STATIC_PATHS) {
      entries.push({
        url: `${BASE_URL}/${locale}${path}`,
        lastModified: new Date(),
        changeFrequency: path === "" ? "weekly" : "monthly",
        priority: path === "" ? 1 : 0.8,
        alternates: {
          languages: Object.fromEntries(
            routing.locales.map((l) => [l, `${BASE_URL}/${l}${path}`]),
          ),
        },
      });
    }

    // Product detail pages
    for (const product of products) {
      entries.push({
        url: `${BASE_URL}/${locale}/products/${product.slug}`,
        lastModified: new Date(),
        changeFrequency: "monthly",
        priority: 0.6,
        alternates: {
          languages: Object.fromEntries(
            routing.locales.map((l) => [
              l,
              `${BASE_URL}/${l}/products/${product.slug}`,
            ]),
          ),
        },
      });
    }
  }

  return entries;
}
