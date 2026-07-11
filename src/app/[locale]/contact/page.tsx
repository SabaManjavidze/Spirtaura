import type { Metadata } from 'next';
import { getTranslations } from 'next-intl/server';
import ContactForm from '@/components/ContactForm';
import RoundedCard from '@/components/ui/RoundedCard';
import SectionHeading from '@/components/ui/SectionHeading';
import SocialButtons from '@/components/ui/SocialButtons';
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
      <SectionHeading title={t('pageTitle')} level={1} className="mb-14" />

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_2fr] gap-8 items-start">
        {/* ── Contact info ────────────────────────────────────────── */}
        <RoundedCard variant="white" padded className="sm:p-10">
          <h2 className="font-heading font-black text-2xl mb-6">
            {t('contactInfoTitle')}
          </h2>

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
          <SocialButtons className="mt-8" />
        </RoundedCard>

        {/* ── Wholesale / HoReCa form ──────────────────────────────── */}
        <RoundedCard variant="white" padded className="sm:p-10">
          <h2 className="font-heading font-black text-2xl mb-2">{t('formTitle')}</h2>
          <p className="text-charcoal/60 text-sm mb-6">{t('formSubtitle')}</p>
          <span className="gold-divider" />
          <div className="mt-6">
            <ContactForm />
          </div>
        </RoundedCard>
      </div>
    </div>
  );
}
