type Props = {
  /** Small gold letter-spaced label above the title. */
  eyebrow?: string;
  title: string;
  subhead?: string;
  align?: "left" | "center";
  /** Set when rendered on a charcoal background. */
  dark?: boolean;
  /** Heading level — use 1 for a page's primary heading. */
  level?: 1 | 2;
  className?: string;
};

/**
 * Section heading pattern: gold eyebrow, heavy (900) serif title,
 * optional muted subhead.
 */
export default function SectionHeading({
  eyebrow,
  title,
  subhead,
  align = "center",
  dark = false,
  level = 2,
  className = "",
}: Props) {
  const Heading = level === 1 ? "h1" : "h2";
  return (
    <div
      className={`${align === "center" ? "text-center" : "text-left"} ${className}`}
    >
      {/* {eyebrow && (
        <p className="text-xs tracking-widest uppercase text-gold font-bold mb-3">
          {eyebrow}
        </p>
      )} */}
      <Heading
        className={`font-heading uppercase font-black text-4xl sm:text-5xl leading-[1.08] ${
          dark ? "text-cream" : "text-charcoal"
        }`}
      >
        {title}
      </Heading>
      {subhead && (
        <p
          className={`mt-4 text-lg leading-relaxed ${
            dark ? "text-cream/65" : "text-charcoal/70"
          } ${align === "center" ? "max-w-2xl mx-auto" : "max-w-2xl"}`}
        >
          {subhead}
        </p>
      )}
    </div>
  );
}
