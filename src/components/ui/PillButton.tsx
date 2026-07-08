import type { MouseEventHandler } from "react";
import { Link } from "@/i18n/navigation";

type Props = {
  label: string;
  /** External URLs render an <a target="_blank">; internal paths use the locale-aware Link. */
  href?: string;
  /** Without href, renders a <button>. */
  onClick?: MouseEventHandler<HTMLButtonElement>;
  ariaLabel?: string;
  className?: string;
};

const baseClasses =
  "group inline-flex items-center gap-4 bg-cream text-charcoal rounded-full " +
  "pl-7 pr-2 py-2 text-xs tracking-widest uppercase font-semibold " +
  "hover:bg-white transition-colors duration-300 " +
  "focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-gold";

function ArrowBadge() {
  return (
    <span
      aria-hidden
      className="flex items-center justify-center w-9 h-9 rounded-full bg-charcoal text-cream group-hover:bg-gold group-hover:text-charcoal transition-colors duration-300 shrink-0"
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
        <line x1="5" y1="12" x2="19" y2="12" />
        <polyline points="12 5 19 12 12 19" />
      </svg>
    </span>
  );
}

/**
 * Pill CTA: cream capsule, charcoal text, circular dark badge with an
 * arrow at the trailing end. Renders a link when `href` is given,
 * otherwise a button.
 */
export default function PillButton({
  label,
  href,
  onClick,
  ariaLabel,
  className = "",
}: Props) {
  const classes = `${baseClasses} ${className}`;

  if (href) {
    const isExternal = /^https?:\/\//.test(href);
    if (isExternal) {
      return (
        <a
          href={href}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={ariaLabel}
          className={classes}
        >
          {label}
          <ArrowBadge />
        </a>
      );
    }
    return (
      <Link href={href} aria-label={ariaLabel} className={classes}>
        {label}
        <ArrowBadge />
      </Link>
    );
  }

  return (
    <button type="button" onClick={onClick} aria-label={ariaLabel} className={classes}>
      {label}
      <ArrowBadge />
    </button>
  );
}
