import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ContactForm from '@/components/ContactForm';
import { site } from '@content/site';

type Props = { params: Promise<{ locale: string }> };

export async function generateMetadata({ params }: Props): Promise<Metadata> {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Metadata' });
  return { title: t('contactTitle') };
}

export default async function ContactPage({ params }: Props) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: 'Contact' });

  return (
    <div className="max-w-5xl mx-auto px-6 py-16">
      {/* Page header */}
      <div className="text-center mb-16">
        <h1 className="font-heading text-4xl sm:text-5xl mb-4">{t('pageTitle')}</h1>
        <span className="gold-divider mx-auto" />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-16">
        {/* ── Contact info ────────────────────────────────────────── */}
        <section>
          <h2 className="font-heading text-2xl mb-6">{t('contactInfoTitle')}</h2>

          <dl className="space-y-5 text-sm">
            {!site.email.startsWith('TODO') && (
              <div>
                <dt className="text-[10px] tracking-widest uppercase text-charcoal/40 mb-1">
                  {t('emailLabel')}
                </dt>
                <dd>
                  <a
                    href={`mailto:${site.email}`}
                    className="hover:text-gold transition-colors"
                  >
                    {site.email}
                  </a>
                </dd>
              </div>
            )}
            {site.email.startsWith('TODO') && (
              <div>
                <dt className="text-[10px] tracking-widest uppercase text-charcoal/40 mb-1">
                  {t('emailLabel')}
                </dt>
                <dd className="text-charcoal/40">TODO: add email</dd>
              </div>
            )}

            {!site.phone.startsWith('TODO') && (
              <div>
                <dt className="text-[10px] tracking-widest uppercase text-charcoal/40 mb-1">
                  {t('phoneLabel')}
                </dt>
                <dd>
                  <a
                    href={`tel:${site.phone}`}
                    className="hover:text-gold transition-colors"
                  >
                    {site.phone}
                  </a>
                </dd>
              </div>
            )}
            {site.phone.startsWith('TODO') && (
              <div>
                <dt className="text-[10px] tracking-widest uppercase text-charcoal/40 mb-1">
                  {t('phoneLabel')}
                </dt>
                <dd className="text-charcoal/40">TODO: add phone</dd>
              </div>
            )}

            <div>
              <dt className="text-[10px] tracking-widest uppercase text-charcoal/40 mb-1">
                {t('addressLabel')}
              </dt>
              <dd className="text-charcoal/70 leading-relaxed">
                {site.address.street},<br />
                {site.address.city}
              </dd>
            </div>
          </dl>

          {/* Social links */}
          <div className="mt-8 flex gap-4">
            {!site.social.instagram.startsWith('TODO') && (
              <a
                href={site.social.instagram}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs tracking-widest uppercase text-charcoal/50 hover:text-gold transition-colors"
              >
                Instagram
              </a>
            )}
            {!site.social.facebook.startsWith('TODO') && (
              <a
                href={site.social.facebook}
                target="_blank"
                rel="noopener noreferrer"
                className="text-xs tracking-widest uppercase text-charcoal/50 hover:text-gold transition-colors"
              >
                Facebook
              </a>
            )}
          </div>
        </section>

        {/* ── Wholesale / HoReCa form ──────────────────────────────── */}
        <section>
          <h2 className="font-heading text-2xl mb-2">{t('formTitle')}</h2>
          <p className="text-charcoal/60 text-sm mb-8">{t('formSubtitle')}</p>
          <span className="gold-divider" />
          <div className="mt-8">
            <ContactForm />
          </div>
        </section>
      </div>
    </div>
  );
}
