import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { Link } from '@/i18n/navigation';
import { site } from '@content/site';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return { title: t('visitTitle') };
}

export default async function VisitPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Visit' });

  const hours = site.hours[locale as 'ka' | 'en'];

  return (
    <div className="max-w-4xl mx-auto px-6 py-16">
      {/* Page header */}
      <div className="text-center mb-16">
        <h1 className="font-heading text-4xl sm:text-5xl mb-4">{t('pageTitle')}</h1>
        <span className="gold-divider mx-auto" />
        <p className="mt-5 font-heading italic text-2xl text-charcoal/60">{t('tagline')}</p>
      </div>

      {/* Intro */}
      <p className="text-lg text-charcoal/80 leading-relaxed text-center max-w-2xl mx-auto mb-16">
        {t('intro')}
      </p>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-12">
        {/* What to expect */}
        <section>
          <h2 className="font-heading text-2xl mb-4">{t('whatToExpectTitle')}</h2>
          <span className="gold-divider" />
          <p className="mt-4 text-charcoal/70 leading-relaxed">{t('whatToExpect')}</p>
        </section>

        {/* Hours & location */}
        <section className="space-y-8">
          <div>
            <h2 className="font-heading text-2xl mb-4">{t('hoursTitle')}</h2>
            <span className="gold-divider" />
            <p className="mt-4 text-charcoal/70">{hours}</p>
          </div>
          <div>
            <h2 className="font-heading text-2xl mb-4">{t('locationTitle')}</h2>
            <span className="gold-divider" />
            <address className="not-italic mt-4 text-charcoal/70 space-y-1">
              <p>{site.address.street},</p>
              <p>{site.address.city}</p>
            </address>
          </div>
        </section>
      </div>

      {/* Map */}
      <div className="mt-14">
        {site.mapEmbedUrl.startsWith('TODO') ? (
          <div className="w-full h-72 bg-cream-dark flex items-center justify-center text-xs text-charcoal/40 tracking-widest uppercase border border-dashed border-charcoal/20">
            TODO: Google Maps embed
          </div>
        ) : (
          <iframe
            title="Spirtaura distillery location"
            src={site.mapEmbedUrl}
            width="100%"
            height="288"
            className="border-0 w-full"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        )}
      </div>

      {/* TripAdvisor */}
      <div className="mt-14 border-t border-charcoal/10 pt-10 text-center">
        <h2 className="font-heading text-2xl mb-4">{t('tripAdvisorTitle')}</h2>
        {!site.tripAdvisorUrl.startsWith('TODO') ? (
          <a
            href={site.tripAdvisorUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block bg-charcoal text-cream px-8 py-3 text-xs tracking-widest uppercase hover:bg-gold transition-colors"
          >
            {t('tripAdvisorCta')} →
          </a>
        ) : (
          <span className="text-charcoal/40 text-sm">TODO: TripAdvisor link</span>
        )}
      </div>

      {/* Group visit CTA */}
      <div className="mt-14 bg-cream-dark p-10 text-center">
        <h2 className="font-heading text-2xl mb-4">{t('groupVisitTitle')}</h2>
        <span className="gold-divider mx-auto" />
        <Link
          href="/contact"
          className="inline-block mt-6 bg-charcoal text-cream px-8 py-3 text-xs tracking-widest uppercase hover:bg-gold transition-colors"
        >
          {t('groupVisitCta')} →
        </Link>
      </div>
    </div>
  );
}
