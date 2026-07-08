import type { CSSProperties } from "react";

type Props = {
  className?: string;
  style?: CSSProperties;
};

/**
 * Decorative bottle silhouette. Inherits color via `currentColor` so the
 * parent controls the tint (e.g. `text-gold/40`). Purely ornamental —
 * always hidden from assistive tech.
 */
export default function BottleShape({ className = "", style }: Props) {
  return (
    <svg
      viewBox="0 0 60 180"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
      className={className}
      style={style}
    >
      {/* Cap */}
      <rect x="24" y="2" width="12" height="10" rx="2" fill="currentColor" opacity="0.9" />
      {/* Neck, shoulders, body */}
      <path
        d="M26 12 L34 12 L34 40 C34 46 52 52 52 64 L52 168 A6 6 0 0 1 46 174 L14 174 A6 6 0 0 1 8 168 L8 64 C8 52 26 46 26 40 Z"
        fill="currentColor"
        opacity="0.45"
      />
      {/* Label */}
      <rect x="16" y="88" width="28" height="46" rx="2" fill="currentColor" opacity="0.55" />
    </svg>
  );
}
