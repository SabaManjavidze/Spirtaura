import type { CSSProperties, ReactNode } from "react";
import { site } from "@content/site";

/**
 * Branded social buttons — each rendered in its platform's own colour with
 * its logo, so a Facebook button looks like a Facebook button. Logos are
 * bundled inline SVG (no external icon CDN). Entries whose URL is still a
 * TODO placeholder are skipped.
 */

function FacebookIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M15.12 5.32H17V2.14A26.11 26.11 0 0 0 14.26 2c-2.72 0-4.58 1.66-4.58 4.7v2.6H6.61v3.56h3.07V22h3.68v-9.14h3.06l.46-3.56h-3.52V7.05c0-1.03.29-1.73 1.76-1.73z" />
    </svg>
  );
}

function InstagramIcon() {
  return (
    <svg viewBox="0 0 24 24" width="18" height="18" fill="currentColor" aria-hidden="true">
      <path d="M12 2.16c3.2 0 3.58.01 4.85.07 1.17.05 1.8.25 2.23.41.56.22.96.48 1.38.9.42.42.68.82.9 1.38.16.42.36 1.06.41 2.23.06 1.27.07 1.65.07 4.85s-.01 3.58-.07 4.85c-.05 1.17-.25 1.8-.41 2.23-.22.56-.48.96-.9 1.38-.42.42-.82.68-1.38.9-.42.16-1.06.36-2.23.41-1.27.06-1.65.07-4.85.07s-3.58-.01-4.85-.07c-1.17-.05-1.8-.25-2.23-.41a3.7 3.7 0 0 1-1.38-.9 3.7 3.7 0 0 1-.9-1.38c-.16-.42-.36-1.06-.41-2.23-.06-1.27-.07-1.65-.07-4.85s.01-3.58.07-4.85c.05-1.17.25-1.8.41-2.23.22-.56.48-.96.9-1.38.42-.42.82-.68 1.38-.9.42-.16 1.06-.36 2.23-.41C8.42 2.17 8.8 2.16 12 2.16zm0 1.62c-3.15 0-3.52.01-4.76.07-1.15.05-1.77.24-2.19.4-.55.21-.94.47-1.35.88-.41.41-.67.8-.88 1.35-.16.42-.35 1.04-.4 2.19-.06 1.24-.07 1.61-.07 4.76s.01 3.52.07 4.76c.05 1.15.24 1.77.4 2.19.21.55.47.94.88 1.35.41.41.8.67 1.35.88.42.16 1.04.35 2.19.4 1.24.06 1.61.07 4.76.07s3.52-.01 4.76-.07c1.15-.05 1.77-.24 2.19-.4.55-.21.94-.47 1.35-.88.41-.41.67-.8.88-1.35.16-.42.35-1.04.4-2.19.06-1.24.07-1.61.07-4.76s-.01-3.52-.07-4.76c-.05-1.15-.24-1.77-.4-2.19a3.63 3.63 0 0 0-.88-1.35 3.63 3.63 0 0 0-1.35-.88c-.42-.16-1.04-.35-2.19-.4-1.24-.06-1.61-.07-4.76-.07zm0 2.76A5.32 5.32 0 1 1 6.68 12 5.32 5.32 0 0 1 12 6.54zm0 8.78A3.46 3.46 0 1 0 8.54 12 3.46 3.46 0 0 0 12 15.32zm6.78-8.99a1.24 1.24 0 1 1-1.24-1.24 1.24 1.24 0 0 1 1.24 1.24z" />
    </svg>
  );
}

type Social = {
  key: string;
  name: string;
  url: string;
  icon: ReactNode;
  className: string;
  style?: CSSProperties;
};

const INSTAGRAM_GRADIENT =
  "linear-gradient(45deg, #f09433 0%, #e6683c 25%, #dc2743 50%, #cc2366 75%, #bc1888 100%)";

export default function SocialButtons({ className = "" }: { className?: string }) {
  const socials: Social[] = [
    {
      key: "facebook",
      name: "Facebook",
      url: site.social.facebook,
      icon: <FacebookIcon />,
      // Darker than the #1877F2 brand blue so white text clears 4.5:1 (WCAG AA).
      className: "bg-[#0B5CCA]",
    },
    {
      key: "instagram",
      name: "Instagram",
      url: site.social.instagram,
      icon: <InstagramIcon />,
      className: "",
      style: { background: INSTAGRAM_GRADIENT },
    },
  ].filter((s) => s.url && !s.url.startsWith("TODO"));

  if (socials.length === 0) return null;

  return (
    <div className={`flex flex-wrap gap-3 ${className}`}>
      {socials.map((s) => (
        <a
          key={s.key}
          href={s.url}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`Spirtaura on ${s.name}`}
          style={s.style}
          className={`inline-flex items-center gap-2 rounded-full px-4 py-2.5 text-sm font-semibold text-white shadow-sm transition-[transform,filter] duration-200 hover:brightness-110 hover:-translate-y-0.5 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-cream ${s.className}`}
        >
          {s.icon}
          {s.name}
        </a>
      ))}
    </div>
  );
}
