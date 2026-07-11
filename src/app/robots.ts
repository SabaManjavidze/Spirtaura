import type { MetadataRoute } from "next";
import { getSiteUrl } from "@/lib/seo";

const BASE_URL = getSiteUrl();

export default function robots(): MetadataRoute.Robots {
  const isProduction =
    process.env.NODE_ENV === "production" &&
    !process.env.VERCEL_URL?.includes("vercel.app");

  return {
    rules: [
      {
        userAgent: "*",
        allow: "/",
        ...(isProduction ? {} : { disallow: ["/"] }),
      },
    ],
    sitemap: `${BASE_URL}/sitemap.xml`,
  };
}
