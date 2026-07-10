import type { MouseEventHandler } from "react";
import { Link } from "@/i18n/navigation";

type Variant = "dark" | "gold" | "cream" | "outline";
type Badge = "dark" | "gold" | "none";
type Icon = "arrow-right" | "arrow-up-right";

type Props = {
  label: string;
  /** External URLs render an <a target="_blank">; internal paths use the locale-aware Link. */
  href?: string;
  /** Without href, renders a <button>. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  /** Button type (ignored when href is set). */
  type?: "button" | "submit";
  /** Disabled state (button mode only). */
  disabled?: boolean;
  /** Fill style. `cream` is for dark backgrounds; `outline` for light ones. */
  variant?: Variant;
  /** Trailing circular icon badge. */
  badge?: Badge;
  /** Badge arrow. Defaults to up-right for external links, right otherwise. */
  icon?: Icon;
  ariaLabel?: string;
  className?: string;
};

const variantClasses: Record<Variant, string> = {
  dark: "bg-charcoal text-cream hover:bg-charcoal/85",
  gold: "bg-gold text-charcoal hover:brightness-110",
  cream: "bg-cream text-charcoal hover:bg-white",
  outline:
    "bg-transparent border border-charcoal/25 text-charcoal hover:border-gold",
};

const badgeClasses: Record<Exclude<Badge, "none">, string> = {
  dark: "bg-charcoal text-cream group-hover:bg-gold group-hover:text-charcoal",
  gold: "bg-gold text-charcoal group-hover:bg-cream",
};

function ArrowBadge({ badge, icon }: { badge: Exclude<Badge, "none">; icon: Icon }) {
  return (
    <span
      aria-hidden
      className={`flex items-center justify-center w-9 h-9 rounded-full transition-colors duration-300 shrink-0 ${badgeClasses[badge]}`}
    >
      <svg
        width="14"
        height="14"
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
      >
        {icon === "arrow-up-right" ? (
          <>
            <line x1="7" y1="17" x2="17" y2="7" />
            <polyline points="7 7 17 7 17 17" />
          </>
        ) : (
          <>
            <line x1="5" y1="12" x2="19" y2="12" />
            <polyline points="12 5 19 12 12 19" />
          </>
        )}
      </svg>
    </span>
  );
}

/**
 * The site-wide pill CTA. Fill variants: dark | gold | cream | outline,
 * with an optional trailing circular arrow badge. Renders a link when
 * `href` is given, otherwise a button.
 */
export default function PillButton({
  label,
  href,
  onClick,
  type = "button",
  disabled = false,
  variant = "cream",
  badge = "dark",
  icon,
  ariaLabel,
  className = "",
}: Props) {
  const isExternal = href !== undefined && /^https?:\/\//.test(href);
  const resolvedIcon: Icon = icon ?? (isExternal ? "arrow-up-right" : "arrow-right");
  const hasBadge = badge !== "none";

  const classes =
    "group inline-flex items-center gap-4 rounded-full " +
    `${hasBadge ? "pl-7 pr-2" : "px-7"} py-2 min-h-[52px] ` +
    "text-xs tracking-widest uppercase font-semibold " +
    "transition-colors duration-300 " +
    "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold " +
    "disabled:opacity-50 disabled:pointer-events-none " +
    `${variantClasses[variant]} ${className}`;

  const content = (
    <>
      {label}
      {hasBadge && <ArrowBadge badge={badge} icon={resolvedIcon} />}
    </>
  );

  if (href) {
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          className={classes}
        >
          {content}
        </a>
      );
    }
    return (
      <Link href={href} aria-label={ariaLabel} className={classes}>
        {content}
      </Link>
    );
  }

  return (
    <button
      type={type}
      onClick={onClick}
      disabled={disabled}
      aria-label={ariaLabel}
      className={classes}
    >
      {content}
    </button>
  );
}
