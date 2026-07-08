import type { ReactNode } from "react";

type Props = {
  children: ReactNode;
  className?: string;
};

/**
 * Full-width rounded "bubble" surface for feature sections.
 * Positioning context is provided so children can layer backgrounds,
 * overlays and decorative elements with `absolute`.
 */
export default function RoundedCard({ children, className = "" }: Props) {
  return (
    <div className={`relative overflow-hidden rounded-3xl ${className}`}>
      {children}
    </div>
  );
}
