import Link from "next/link";
import "./globals.css";

/**
 * Root 404 for paths outside any locale segment (e.g. /xyz). It renders
 * its own <html>/<body> because the root layout is a passthrough, and it
 * sits outside the next-intl provider, so copy here is bilingual-static
 * rather than from message files. Locale-scoped 404s (bad slugs etc.) use
 * the richer [locale]/not-found.tsx instead.
 */
export default function GlobalNotFound() {
  return (
    <html lang="ka">
      <body className="bg-cream text-charcoal font-body antialiased">
        <main className="min-h-screen flex flex-col items-center justify-center px-6 text-center">
          <p className="text-xs tracking-widest uppercase text-gold font-bold mb-4">404</p>
          <h1 className="font-heading font-black text-4xl sm:text-5xl mb-4 leading-[1.05]">
            გვერდი ვერ მოიძებნა
            <span className="block text-charcoal/50 text-2xl sm:text-3xl mt-1">
              Page not found
            </span>
          </h1>
          <Link
            href="/"
            className="mt-8 inline-flex items-center gap-3 rounded-full bg-charcoal text-cream pl-7 pr-2 py-2 min-h-[52px] text-xs tracking-widest uppercase font-semibold hover:bg-charcoal/85 transition-colors"
          >
            მთავარ გვერდზე / Home
            <span
              aria-hidden
              className="flex items-center justify-center w-9 h-9 rounded-full bg-gold text-charcoal"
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
          </Link>
        </main>
      </body>
    </html>
  );
}
