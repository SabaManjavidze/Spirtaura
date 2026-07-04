import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import Image from 'next/image';
import { getAllRetailersByType } from '@content/retailers';
import { site } from '@content/site';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return { title: t('whereToBuyTitle') };
}

export default async function WhereToBuyPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'WhereToBuy' });

  const deliveryRetailers = getAllRetailersByType('delivery');
  const onlineRetailers = getAllRetailersByType('online');
  const stockists = getAllRetailersByType('stockist');

  const hours = site.hours[locale as 'ka' | 'en'];

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      {/* Page header */}
      <div className="text-center mb-16">
        <h1 className="font-heading text-4xl sm:text-5xl mb-4">{t('pageTitle')}</h1>
        <span className="gold-divider mx-auto" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-16">
        {/* ── In person ─────────────────────────────────────────── */}
        <section>
          <h2 className="font-heading text-2xl mb-6">{t('inPersonTitle')}</h2>

          <address className="not-italic space-y-3 text-charcoal/80 mb-6">
            <p className="font-medium text-lg">{site.name}</p>
            <p>{t('address')}</p>
            <p className="text-charcoal/60 text-sm">
              <span className="text-xs tracking-widest uppercase text-charcoal/40 mr-2">
                {t('hoursLabel')}:
              </span>
              {hours}
            </p>
          </address>

          <p className="text-sm text-gold italic mb-8">{t('chachaSign')}</p>

          {/* Google Map embed */}
          {site.mapEmbedUrl.startsWith('TODO') ? (
            <div className="w-full h-64 bg-cream-dark flex items-center justify-center text-xs text-charcoal/40 tracking-widest uppercase border border-dashed border-charcoal/20">
              TODO: Google Maps embed
            </div>
          ) : (
            <iframe
              title="Spirtaura location map"
              src={site.mapEmbedUrl}
              width="100%"
              height="256"
              className="border-0 w-full"
              loading="lazy"
              referrerPolicy="no-referrer-when-downgrade"
              allowFullScreen
            />
          )}

          <a
            href={`https://www.google.com/maps/search/?api=1&query=${site.address.lat},${site.address.lng}`}
            target="_blank"
            rel="noopener noreferrer"
            className="inline-block mt-4 text-xs tracking-widest uppercase text-charcoal/60 hover:text-gold transition-colors border-b border-charcoal/20 pb-0.5"
          >
            {t('viewMap')} →
          </a>
        </section>

        {/* ── Online & stockists ────────────────────────────────── */}
        <div className="space-y-12">
          {/* Delivery / online */}
          <section>
            <h2 className="font-heading text-2xl mb-2">{t('onlineTitle')}</h2>
            <p className="text-charcoal/60 text-sm mb-6">{t('onlineDescription')}</p>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              {[...deliveryRetailers, ...onlineRetailers].map((r) => {
                const isTodo = !r.url || r.url.startsWith('TODO');
                const inner = (
                  <span className="flex items-center gap-3">
                    {r.logo && (
                      <Image src={r.logo} alt={r.name} width={28} height={28} className="rounded-md shrink-0" />
                    )}
                    <span className="text-sm">{r.name}</span>
                  </span>
                );
                return isTodo ? (
                  <span
                    key={r.slug}
                    className="flex items-center border border-dashed border-charcoal/20 px-4 py-3 opacity-40"
                  >
                    {inner}
                    <span className="ml-auto text-[10px] text-charcoal/50">{t('noUrl')}</span>
                  </span>
                ) : (
                  <a
                    key={r.slug}
                    href={r.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex items-center justify-between border border-charcoal/15 px-4 py-3 hover:border-gold transition-colors"
                  >
                    {inner}
                    <span className="text-charcoal/35 text-sm">→</span>
                  </a>
                );
              })}
            </div>
          </section>

          {/* Stockists */}
          <section>
            <h2 className="font-heading text-2xl mb-6">{t('stockistsTitle')}</h2>
            <ul className="space-y-3">
              {stockists.map((s) => (
                <li key={s.slug} className="flex items-center justify-between border-b border-charcoal/8 pb-3">
                  <span className="text-sm">{s.name}</span>
                  {s.url && !s.url.startsWith('TODO') ? (
                    <a
                      href={s.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs tracking-widest uppercase text-charcoal/40 hover:text-gold transition-colors"
                    >
                      {t('visitStore')} →
                    </a>
                  ) : null}
                </li>
              ))}
            </ul>
          </section>
        </div>
      </div>
    </div>
  );
}
