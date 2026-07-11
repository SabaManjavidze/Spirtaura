import type { ReactNode } from "react";

type Variant = "none" | "white" | "charcoal";

type Props = {
  children: ReactNode;
  /** `none` keeps the surface transparent (for image/gradient backgrounds). */
  variant?: Variant;
  /** Gold accent border for featured/premium content (e.g. Versus). */
  goldBorder?: boolean;
  /** Soft inner padding; off by default for full-bleed layouts. */
  padded?: boolean;
  className?: string;
};

const variantClasses: Record<Variant, string> = {
  none: "",
  white: "bg-white text-charcoal",
  charcoal: "bg-charcoal text-cream",
};

/**
 * Rounded "bubble" surface for cards and feature sections (24px radius).
 * Positioning context is provided so children can layer backgrounds,
 * overlays and decorative elements with `absolute`.
 */
export default function RoundedCard({
  children,
  variant = "none",
  goldBorder = false,
  padded = false,
  className = "",
}: Props) {
  return (
    <div
      className={`relative overflow-hidden rounded-card ${variantClasses[variant]} ${
        goldBorder ? "border border-gold/60" : ""
      } ${padded ? "p-6 sm:p-8" : ""} ${className}`}
    >
      {children}
    </div>
  );
}
