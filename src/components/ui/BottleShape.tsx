import type { CSSProperties } from "react";

type BottleColor = "green" | "gold" | "neutral";

type Props = {
  /** Product-family tint: green = chacha, gold = Versus, neutral = clear
      spirits. Omit to inherit `currentColor` from the parent. */
  color?: BottleColor;
  /** Tilt in degrees (positive = clockwise). */
  tilt?: number;
  className?: string;
  style?: CSSProperties;
};

// The only non-palette color allowed: chacha's bottle-glass green
// (product-specific accent per the design rules).
const colorValues: Record<BottleColor, string> = {
  green: "#3E5C46",
  gold: "#C0A050",
  neutral: "#B8B2A6",
};

/**
 * Decorative bottle silhouette. Purely ornamental — always hidden from
 * assistive tech.
 *
 * TODO: replace with real cut-out product photos when supplied; keep the
 * same tilt/positioning API so call sites only swap the visual.
 */
export default function BottleShape({
  color,
  tilt = 0,
  className = "",
  style,
}: Props) {
  const fill = color ? colorValues[color] : "currentColor";
  return (
    <svg
      viewBox="0 0 60 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      style={{
        ...(tilt !== 0 ? { transform: `rotate(${tilt}deg)` } : {}),
        ...style,
      }}
    >
      {/* Cap */}
      <rect x="24" y="2" width="12" height="10" rx="2" fill={fill} opacity="0.9" />
      {/* Neck, shoulders, body */}
      <path
        d="M26 12 L34 12 L34 40 C34 46 52 52 52 64 L52 168 A6 6 0 0 1 46 174 L14 174 A6 6 0 0 1 8 168 L8 64 C8 52 26 46 26 40 Z"
        fill={fill}
        opacity="0.45"
      />
      {/* Label */}
      <rect x="16" y="88" width="28" height="46" rx="2" fill={fill} opacity="0.55" />
      {/* Ground shadow */}
      <ellipse cx="30" cy="176" rx="24" ry="3" fill={fill} opacity="0.15" />
    </svg>
  );
}
