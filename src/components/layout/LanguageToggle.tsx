'use client';

import { useLocale } from 'next-intl';
import { usePathname, Link } from '@/i18n/navigation';
import { routing } from '@/i18n/routing';

export default function LanguageToggle({ dark = false }: { dark?: boolean }) {
  const locale = useLocale();
  const pathname = usePathname();

  return (
    <div className="flex items-center gap-1 text-xs tracking-widest" aria-label="Language switcher">
      {routing.locales.map((l, idx) => (
        <span key={l} className="flex items-center gap-1">
          {idx > 0 && (
            <span className={dark ? 'text-cream/25' : 'text-charcoal/25'} aria-hidden>
              |
            </span>
          )}
          <Link
            href={pathname}
            locale={l}
            aria-label={`${l.toUpperCase()} — ${l === 'ka' ? 'ქართული' : 'English'}`}
            aria-current={l === locale ? 'true' : undefined}
            className={
              l === locale
                ? 'text-gold font-medium'
                : dark
                  ? 'text-cream/80 hover:text-cream transition-colors'
                  : 'text-charcoal/60 hover:text-charcoal transition-colors'
            }
          >
            {l.toUpperCase()}
          </Link>
        </span>
      ))}
    </div>
  );
}
