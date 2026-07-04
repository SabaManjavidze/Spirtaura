import { ImageResponse } from 'next/og';
import { readFile } from 'node:fs/promises';
import { join } from 'node:path';

export const size = { width: 1200, height: 630 };
export const contentType = 'image/png';

const CHARCOAL = '#1a1a1a';
const GOLD = '#c0a050';
const CREAM = '#f5f1e8';

const taglines: Record<string, string> = {
  ka: 'Craft Distillery · Tbilisi',
  en: 'Craft Distillery · Tbilisi',
};

export default async function Image({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const tagline = taglines[locale] ?? taglines.en;

  const logoData = await readFile(join(process.cwd(), 'public/logo.png'), 'base64');
  const logoSrc = `data:image/png;base64,${logoData}`;

  return new ImageResponse(
    (
      <div
        style={{
          width: '100%',
          height: '100%',
          display: 'flex',
          flexDirection: 'column',
          alignItems: 'center',
          justifyContent: 'center',
          background: CHARCOAL,
          position: 'relative',
        }}
      >
        {/* Top gold bar */}
        <div
          style={{
            position: 'absolute',
            top: 0,
            left: 0,
            right: 0,
            height: 8,
            background: GOLD,
          }}
        />

        {/* Logo */}
        {/* eslint-disable-next-line @next/next/no-img-element */}
        <img
          src={logoSrc}
          width={120}
          height={120}
          alt="Spirtaura"
          style={{ marginBottom: 32, objectFit: 'contain' }}
        />

        {/* Brand name */}
        <div
          style={{
            fontSize: 80,
            fontFamily: 'Georgia, serif',
            color: GOLD,
            letterSpacing: '-1px',
            marginBottom: 16,
          }}
        >
          Spirtaura
        </div>

        {/* Tagline */}
        <div
          style={{
            fontSize: 28,
            fontFamily: 'Georgia, serif',
            color: CREAM,
            opacity: 0.8,
            letterSpacing: '1px',
          }}
        >
          {tagline}
        </div>

        {/* Bottom gold bar */}
        <div
          style={{
            position: 'absolute',
            bottom: 0,
            left: 0,
            right: 0,
            height: 8,
            background: GOLD,
          }}
        />
      </div>
    ),
    { ...size }
  );
}
