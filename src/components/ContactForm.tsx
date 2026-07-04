'use client';

import { useState, useRef } from 'react';
import { useTranslations } from 'next-intl';
import { submitInquiry } from '@/server/actions/submitInquiry';

type FormState = 'idle' | 'submitting' | 'success' | 'error';

export default function ContactForm() {
  const t = useTranslations('Contact');
  const [state, setState] = useState<FormState>('idle');
  const formRef = useRef<HTMLFormElement>(null);

  async function handleSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setState('submitting');

    const form = e.currentTarget;
    const get = (name: string) =>
      (form.elements.namedItem(name) as HTMLInputElement | HTMLTextAreaElement)
        ?.value ?? '';

    const result = await submitInquiry({
      name: get('name'),
      business: get('business'),
      email: get('email'),
      phone: get('phone'),
      message: get('message'),
      honeypot: get('website'),
    });

    setState(result.success ? 'success' : 'error');
    if (result.success) formRef.current?.reset();
  }

  if (state === 'success') {
    return (
      <div className="py-12 text-center">
        <span className="gold-divider mx-auto" />
        <h3 className="font-heading text-2xl mt-4 mb-3">{t('successTitle')}</h3>
        <p className="text-charcoal/70">{t('successMessage')}</p>
      </div>
    );
  }

  const inputClass =
    'w-full border-b border-charcoal/25 bg-transparent py-2.5 text-sm placeholder:text-charcoal/35 focus:outline-none focus:border-gold transition-colors duration-200';

  const labelClass = 'block text-[10px] tracking-widest uppercase mb-1.5 text-charcoal/60';

  return (
    <form ref={formRef} onSubmit={handleSubmit} noValidate className="space-y-7">
      {/* Honeypot — hidden from sighted users and assistive tech */}
      <input
        type="text"
        name="website"
        tabIndex={-1}
        aria-hidden="true"
        className="absolute left-[-9999px] opacity-0 pointer-events-none"
        autoComplete="off"
      />

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-7">
        <div>
          <label htmlFor="name" className={labelClass}>
            {t('nameLabel')} <span className="text-gold">*</span>
          </label>
          <input
            id="name"
            name="name"
            type="text"
            required
            placeholder={t('namePlaceholder')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="business" className={labelClass}>
            {t('businessLabel')}
          </label>
          <input
            id="business"
            name="business"
            type="text"
            placeholder={t('businessPlaceholder')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="email" className={labelClass}>
            {t('emailFieldLabel')} <span className="text-gold">*</span>
          </label>
          <input
            id="email"
            name="email"
            type="email"
            required
            placeholder={t('emailPlaceholder')}
            className={inputClass}
          />
        </div>
        <div>
          <label htmlFor="phone" className={labelClass}>
            {t('phoneFieldLabel')}
          </label>
          <input
            id="phone"
            name="phone"
            type="tel"
            placeholder={t('phonePlaceholder')}
            className={inputClass}
          />
        </div>
      </div>

      <div>
        <label htmlFor="message" className={labelClass}>
          {t('messageLabel')} <span className="text-gold">*</span>
        </label>
        <textarea
          id="message"
          name="message"
          required
          rows={5}
          placeholder={t('messagePlaceholder')}
          className={`${inputClass} resize-none`}
        />
      </div>

      {state === 'error' && (
        <p role="alert" className="text-sm text-red-700">
          {t('errorMessage')}
        </p>
      )}

      <button
        type="submit"
        disabled={state === 'submitting'}
        className="bg-charcoal text-cream px-10 py-3 text-[11px] tracking-widest uppercase hover:bg-gold transition-colors duration-200 disabled:opacity-50 focus-visible:outline-2 focus-visible:outline-gold"
      >
        {state === 'submitting' ? t('submitting') : t('submitButton')}
      </button>
    </form>
  );
}
