import { ImageResponse } from "next/og";
import { readFile } from "node:fs/promises";
import { join } from "node:path";
import { getProductBySlug } from "@content/products";

export const size = { width: 1200, height: 630 };
export const contentType = "image/png";

const CHARCOAL = "#1a1a1a";
const GOLD = "#c0a050";
const CREAM = "#f5f1e8";

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string; slug: string }>;
}) {
  const { locale, slug } = await params;
  const l = locale as "ka" | "en";
  const product = getProductBySlug(slug);

  if (!product) return new Response("Not Found", { status: 404 });

  let productImgSrc: string | null = null;
  if (product.image) {
    try {
      const imgPath = join(
        process.cwd(),
        "public",
        product.image.replace(/^\//, ""),
      );
      const imgData = await readFile(imgPath, "base64");
      const ext = product.image.endsWith(".png") ? "png" : "jpeg";
      productImgSrc = `data:image/${ext};base64,${imgData}`;
    } catch {
      // image not available; render text-only card
    }
  }

  return new ImageResponse(
    <div
      style={{
        width: "100%",
        height: "100%",
        display: "flex",
        background: CHARCOAL,
        position: "relative",
      }}
    >
      {/* Top gold bar */}
      <div
        style={{
          position: "absolute",
          top: 0,
          left: 0,
          right: 0,
          height: 8,
          background: GOLD,
        }}
      />

      {/* Text column */}
      <div
        style={{
          flex: 1,
          display: "flex",
          flexDirection: "column",
          justifyContent: "center",
          padding: "60px 48px 60px 64px",
        }}
      >
        {/* Site label */}
        <div
          style={{
            fontSize: 18,
            fontFamily: "Georgia, serif",
            color: GOLD,
            letterSpacing: "4px",
            textTransform: "uppercase",
            marginBottom: 28,
          }}
        >
          Spirtaura
        </div>

        {/* Product name */}
        <div
          style={{
            fontSize: productImgSrc ? 60 : 72,
            fontFamily: "Georgia, serif",
            color: CREAM,
            lineHeight: 1.1,
            marginBottom: 16,
          }}
        >
          {product.name.en}
        </div>

        {/* Short description */}
        <div
          style={{
            fontSize: 20,
            fontFamily: "Georgia, serif",
            color: CREAM,
            opacity: 0.65,
            lineHeight: 1.5,
            maxWidth: productImgSrc ? 560 : 900,
          }}
        >
          {product.shortDescription.en}
        </div>

        {/* ABV */}
        {product.abv && (
          <div
            style={{
              marginTop: 28,
              fontSize: 18,
              fontFamily: "Georgia, serif",
              color: GOLD,
              letterSpacing: "1px",
            }}
          >
            {product.abv}% ABV
          </div>
        )}
      </div>

      {/* Product image column */}
      {productImgSrc && (
        <div
          style={{
            width: 360,
            display: "flex",
            alignItems: "center",
            justifyContent: "center",
            padding: "48px 48px 48px 0",
          }}
        >
          {/* eslint-disable-next-line @next/next/no-img-element */}
          <img
            src={productImgSrc}
            alt={product.name.en}
            style={{
              maxHeight: "100%",
              maxWidth: "100%",
              objectFit: "contain",
            }}
          />
        </div>
      )}

      {/* Bottom gold bar */}
      <div
        style={{
          position: "absolute",
          bottom: 0,
          left: 0,
          right: 0,
          height: 8,
          background: GOLD,
        }}
      />
    </div>,
    { ...size },
  );
}
