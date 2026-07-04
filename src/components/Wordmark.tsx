// components/SpirtauraWordmark.tsx
import { Playfair_Display } from "next/font/google";

const playfair = Playfair_Display({
  subsets: ["latin"],
  weight: ["800"],
});

const goldGradient = {
  background:
    "linear-gradient(128deg, #8A6818 0%, #C09838 10%, #f0c23a 22%, #B08A30 34%, #D4A845 46%, #F2CE60 56%, #C09030 66%, #E4BA55 76%, #A07820 86%, #CCA040 95%, #f3ce5f 100%)",
  WebkitBackgroundClip: "text" as const,
  WebkitTextFillColor: "transparent" as const,
  backgroundClip: "text" as const,
};

interface Props {
  className?: string;
  darkBg?: boolean; // true = white SPIRT, false = charcoal SPIRT
}

export default function SpirtauraWordmark({
  className = "",
  darkBg = false,
}: Props) {
  return (
    <span
      className={`${playfair.className} tracking-widest ${className}`}
      style={{ lineHeight: 1 }}
    >
      <span style={{ color: darkBg ? "#F5F1E8" : "#1A1A1A" }}>SPIRT</span>
      <span style={goldGradient}>AURA</span>
    </span>
  );
}
