'use client';

import { motion } from 'framer-motion';
import Image from 'next/image';
import { Link } from '@/i18n/navigation';
import SpirtauraWordmark from '@/components/Wordmark';

type Props = {
  tagline: string;
  ctaProducts: string;
  ctaVisit: string;
};

export default function AnimatedHero({ tagline, ctaProducts, ctaVisit }: Props) {
  return (
    <section className="relative min-h-[92dvh] flex flex-col items-center justify-center text-center px-6 py-24 overflow-hidden">
      {/* Background — subtle Ken Burns zoom */}
      <motion.div
        className="absolute inset-0"
        initial={{ scale: 1.07 }}
        animate={{ scale: 1 }}
        transition={{ duration: 3, ease: [0.25, 0.46, 0.45, 0.94] }}
      >
        <Image
          src="/products/cover.png"
          alt=""
          fill
          priority
          sizes="100vw"
          style={{ objectPosition: 'center 65%' }}
          className="object-cover"
        />
      </motion.div>
      {/* Gradient overlay — richer than a flat tint */}
      <div className="absolute inset-0 bg-gradient-to-b from-charcoal/75 via-charcoal/55 to-charcoal/70" />

      {/* Content */}
      <div className="relative z-10 flex flex-col items-center text-cream">
        {/* Wordmark */}
        <motion.div
          initial={{ opacity: 0, y: -16 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.9, ease: [0.22, 1, 0.36, 1] }}
          className="mb-8"
        >
          <SpirtauraWordmark className="text-4xl sm:text-5xl" darkBg />
        </motion.div>

        {/* Gold accent line — draws in */}
        <motion.span
          className="block h-px bg-gold mx-auto mb-10"
          initial={{ width: 0, opacity: 0 }}
          animate={{ width: '4rem', opacity: 1 }}
          transition={{ duration: 0.8, delay: 0.5, ease: 'easeOut' }}
        />

        {/* Tagline */}
        <motion.h1
          className="font-heading text-4xl sm:text-5xl lg:text-6xl xl:text-7xl max-w-3xl leading-[1.1] mb-10 drop-shadow-lg"
          initial={{ opacity: 0, y: 36 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 1, delay: 0.65, ease: [0.22, 1, 0.36, 1] }}
        >
          {tagline}
        </motion.h1>

        {/* CTAs */}
        <motion.div
          className="flex flex-col sm:flex-row gap-4"
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.8, delay: 1.05, ease: 'easeOut' }}
        >
          <Link
            href="/products"
            className="bg-gold text-charcoal px-10 py-3.5 text-xs tracking-widest uppercase font-semibold hover:brightness-110 transition-all duration-300"
          >
            {ctaProducts}
          </Link>
          <Link
            href="/visit"
            className="border border-cream/50 text-cream px-10 py-3.5 text-xs tracking-widest uppercase hover:bg-cream/10 hover:border-cream transition-all duration-300"
          >
            {ctaVisit}
          </Link>
        </motion.div>

        {/* Scroll indicator */}
        <motion.div
          className="absolute bottom-8 left-1/2 -translate-x-1/2"
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ delay: 1.8, duration: 0.6 }}
        >
          <motion.div
            animate={{ y: [0, 8, 0] }}
            transition={{ repeat: Infinity, duration: 1.8, ease: 'easeInOut' }}
          >
            <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" className="text-cream/40">
              <polyline points="6 9 12 15 18 9" />
            </svg>
          </motion.div>
        </motion.div>
      </div>
    </section>
  );
}
