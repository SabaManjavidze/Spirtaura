'use client';

import { motion, useReducedMotion } from 'framer-motion';
import type { ReactNode } from 'react';

type Props = {
  children: ReactNode;
  delay?: number;
  duration?: number;
  direction?: 'up' | 'down' | 'left' | 'right' | 'none';
  className?: string;
  amount?: number;
};

export default function FadeIn({
  children,
  delay = 0,
  duration = 0.7,
  direction = 'up',
  className,
  amount = 0.15,
}: Props) {
  // Reduced motion: fade only, no movement.
  const reduceMotion = useReducedMotion();
  const y = reduceMotion ? 0 : direction === 'up' ? 32 : direction === 'down' ? -32 : 0;
  const x = reduceMotion ? 0 : direction === 'left' ? 32 : direction === 'right' ? -32 : 0;

  return (
    <motion.div
      initial={{ opacity: 0, y, x }}
      whileInView={{ opacity: 1, y: 0, x: 0 }}
      viewport={{ once: true, amount }}
      transition={{ duration, delay, ease: [0.22, 1, 0.36, 1] }}
      className={className}
    >
      {children}
    </motion.div>
  );
}
