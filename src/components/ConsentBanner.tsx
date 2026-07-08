'use client';

import { useState, useEffect } from 'react';
import { useTranslations } from 'next-intl';
import PillButton from '@/components/ui/PillButton';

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
      className="fixed bottom-4 inset-x-4 sm:inset-x-auto sm:right-6 sm:max-w-md z-50 bg-charcoal text-cream rounded-card shadow-2xl"
    >
      <div className="flex flex-col items-start gap-4 px-6 py-5">
        <p className="text-sm text-cream/80">{t('message')}</p>
        <div className="flex items-center gap-4">
          <PillButton
            label={t('accept')}
            onClick={() => dismiss('accepted')}
            variant="gold"
            badge="none"
          />
          <button
            onClick={() => dismiss('declined')}
            className="text-sm text-cream/60 hover:text-cream underline underline-offset-2 transition-colors"
          >
            {t('decline')}
          </button>
        </div>
      </div>
    </div>
  );
}
