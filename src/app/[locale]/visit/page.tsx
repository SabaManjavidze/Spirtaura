import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import { site } from '@content/site';
import BannerCard from '@/components/ui/BannerCard';
import BottleShape from '@/components/ui/BottleShape';
import RoundedCard from '@/components/ui/RoundedCard';
import PillButton from '@/components/ui/PillButton';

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
    <div className="max-w-4xl mx-auto px-6 pb-16">
      {/* Rounded hero banner (photo TODO — dark overlay recipe for now) */}
      <section className="pt-6 mb-14">
        <BannerCard>
          {/*
            TODO: replace the flat charcoal banner with a real photo of the
            distillery/tasting space behind the same dark overlay:
            linear-gradient(105deg, rgba(26,26,26,0.92) 30%, rgba(26,26,26,0.55) 55%, rgba(26,26,26,0.15) 100%).
          */}
          <div className="relative min-h-[300px] flex items-center p-8 sm:p-14">
            <div aria-hidden className="absolute inset-0 pointer-events-none">
              <BottleShape
                color="gold"
                tilt={-7}
                className="absolute right-[10%] bottom-[8%] w-24 hidden sm:block"
              />
              <BottleShape
                color="green"
                tilt={11}
                className="absolute right-[26%] -bottom-4 w-16 hidden md:block"
              />
            </div>
            <div className="relative max-w-lg">
              <h1 className="font-heading font-black text-cream text-4xl sm:text-6xl leading-[1.05] mb-4">
                {t('pageTitle')}
              </h1>
              <p className="font-heading italic text-2xl text-gold mb-4">{t('tagline')}</p>
              <p className="text-cream/70 leading-relaxed">{t('intro')}</p>
            </div>
          </div>
        </BannerCard>
      </section>

      {/* Info blocks */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {/* What to expect */}
        <RoundedCard variant="white" padded className="sm:p-10">
          <h2 className="font-heading font-black text-2xl mb-3">{t('whatToExpectTitle')}</h2>
          <span className="gold-divider" />
          <p className="text-charcoal/70 leading-relaxed">{t('whatToExpect')}</p>
        </RoundedCard>

        {/* Hours & location */}
        <RoundedCard variant="white" padded className="sm:p-10 space-y-6">
          <div>
            <h2 className="font-heading font-black text-2xl mb-3">{t('hoursTitle')}</h2>
            <span className="gold-divider" />
            <p className="text-charcoal/70">{hours}</p>
          </div>
          <div>
            <h2 className="font-heading font-black text-2xl mb-3">{t('locationTitle')}</h2>
            <span className="gold-divider" />
            <address className="not-italic text-charcoal/70 space-y-1">
              <p>{site.address.street},</p>
              <p>{site.address.city}</p>
            </address>
          </div>
        </RoundedCard>
      </div>

      {/* Map */}
      <div className="mt-6 rounded-card overflow-hidden">
        {site.mapEmbedUrl.startsWith('TODO') ? (
          <div className="w-full h-72 bg-cream-dark flex items-center justify-center text-xs text-charcoal/40 tracking-widest uppercase">
            TODO: Google Maps embed
          </div>
        ) : (
          <iframe
            title="Spirtaura distillery location"
            src={site.mapEmbedUrl}
            width="100%"
            height="288"
            className="border-0 w-full block"
            loading="lazy"
            referrerPolicy="no-referrer-when-downgrade"
            allowFullScreen
          />
        )}
      </div>

      {/* TripAdvisor + group visit */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mt-6">
        <RoundedCard variant="white" padded className="sm:p-10 flex flex-col">
          <h2 className="font-heading font-black text-2xl mb-3">{t('tripAdvisorTitle')}</h2>
          <span className="gold-divider" />
          <div className="mt-auto pt-4">
            {!site.tripAdvisorUrl.startsWith('TODO') ? (
              <PillButton
                label={t('tripAdvisorCta')}
                href={site.tripAdvisorUrl}
                variant="dark"
                badge="gold"
              />
            ) : (
              <span className="text-charcoal/40 text-sm">TODO: TripAdvisor link</span>
            )}
          </div>
        </RoundedCard>

        <RoundedCard variant="charcoal" padded className="sm:p-10 flex flex-col">
          <h2 className="font-heading font-black text-2xl text-cream mb-3">
            {t('groupVisitTitle')}
          </h2>
          <span className="gold-divider" />
          <div className="mt-auto pt-4">
            <PillButton
              label={t('groupVisitCta')}
              href="/contact"
              variant="gold"
              badge="dark"
            />
          </div>
        </RoundedCard>
      </div>
    </div>
  );
}
