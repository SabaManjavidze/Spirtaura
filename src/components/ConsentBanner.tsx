'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';

const STORAGE_KEY = 'spirtaura_analytics_consent';

export default function ConsentBanner() {
  const [show, setShow] = useState(false);
  const t = useTranslations('Consent');

  useEffect(() => {
    if (!process.env.NEXT_PUBLIC_GA_ID) return;
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) setShow(true);
  }, []);

  if (!show) return null;

  const dismiss = (value: 'accepted' | 'declined') => {
    localStorage.setItem(STORAGE_KEY, value);
    setShow(false);
    if (value === 'accepted') {
      // Reload so Analytics component picks up new consent on next render.
      window.location.reload();
    }
  };

  return (
    <div
      role="region"
      aria-label="Cookie consent"
      className="fixed bottom-0 inset-x-0 z-50 bg-charcoal text-cream"
    >
      <div className="max-w-5xl mx-auto flex flex-col sm:flex-row items-start sm:items-center gap-4 px-6 py-4">
        <p className="flex-1 text-sm text-cream/80">{t('message')}</p>
        <div className="flex gap-3 shrink-0">
          <button
            onClick={() => dismiss('declined')}
            className="text-sm text-cream/60 hover:text-cream underline underline-offset-2 transition-colors"
          >
            {t('decline')}
          </button>
          <button
            onClick={() => dismiss('accepted')}
            className="bg-gold text-charcoal text-sm px-5 py-2 tracking-widest uppercase font-medium hover:opacity-90 transition-opacity"
          >
            {t('accept')}
          </button>
        </div>
      </div>
    </div>
  );
}
