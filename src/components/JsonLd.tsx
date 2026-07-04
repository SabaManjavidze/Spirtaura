import { site } from '@content/site';

export default function JsonLd() {
  const schema = {
    '@context': 'https://schema.org',
    '@type': ['Distillery', 'LocalBusiness', 'FoodEstablishment'],
    name: site.name,
    description: 'Craft distillery in the heart of Tbilisi — Chacha, Vodka, Gin, Absinthe',
    url: process.env.NEXT_PUBLIC_SITE_URL ?? 'https://spirtaura.com',
    foundingDate: String(site.established),
    address: {
      '@type': 'PostalAddress',
      streetAddress: site.address.street,
      addressLocality: site.address.city,
      addressCountry: site.address.country,
    },
    geo: {
      '@type': 'GeoCoordinates',
      latitude: site.address.lat,
      longitude: site.address.lng,
    },
    // TODO: add real opening hours once confirmed
    openingHours: 'Mo-Su 10:00-20:00',
    telephone: site.phone.startsWith('TODO') ? undefined : site.phone,
    email: site.email.startsWith('TODO') ? undefined : site.email,
    priceRange: site.priceRange,
    servesCuisine: 'Georgian spirits',
    sameAs: Object.values(site.social).filter((u) => !u.startsWith('TODO')),
  };

  return (
    <script
      type="application/ld+json"
      dangerouslySetInnerHTML={{ __html: JSON.stringify(schema) }}
    />
  );
}
