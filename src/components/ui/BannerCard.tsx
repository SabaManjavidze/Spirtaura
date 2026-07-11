import type { ReactNode } from "react";
import RoundedCard from "./RoundedCard";

type Props = {
  children: ReactNode;
  /** Concentric translucent gold rings, centered on the right side. */
  rings?: boolean;
  className?: string;
};

const RINGS = [
  { size: 680, opacity: 0.07 },
  { size: 500, opacity: 0.1 },
  { size: 340, opacity: 0.13 },
];

/**
 * Dark rounded banner: charcoal gradient surface with optional
 * concentric gold rings as decoration. Content renders above both.
 */
export default function BannerCard({ children, rings = true, className = "" }: Props) {
  return (
    <RoundedCard variant="charcoal" className={className}>
      <div
        aria-hidden
        className="absolute inset-0"
        style={{
          background: "linear-gradient(120deg, #1a1a1a 0%, #242424 60%, #1d1d1d 100%)",
        }}
      />
      {rings && (
        <div
          aria-hidden
          className="absolute top-1/2 right-[12%] -translate-y-1/2 pointer-events-none"
        >
          {RINGS.map(({ size, opacity }) => (
            <span
              key={size}
              className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 rounded-full border"
              style={{
                width: size,
                height: size,
                borderColor: `rgba(192, 160, 80, ${opacity})`,
              }}
            />
          ))}
        </div>
      )}
      <div className="relative z-10">{children}</div>
    </RoundedCard>
  );
}
