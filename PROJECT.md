# SPIRTAURA — Website Build Spec

This document is the single source of truth for the Spirtaura website. Claude Code
should read this file fully before scaffolding, and re-read it before any later change.

---

## 1. What this site is (and is NOT)

**Is:** A bilingual (Georgian / English) brochure & brand-showcase site for a craft
distillery. Its jobs, in priority order:
1. Make the brand discoverable and credible (SEO + storytelling).
2. Show the products.
3. Tell people **where to buy** — in person (the shop) and online (delivery apps).
4. Capture **wholesale / HoReCa inquiries** (bars, restaurants, shops).
5. Drive **tourist visits** to the distillery for tastings.

**Is NOT (for now):** An online store. No cart, no checkout, no payment. All "buy"
actions link OUT to delivery apps or point to the physical shop. (Architecture must
not preclude adding commerce later, but do not build it now.)

---

## 2. Tech stack

- **Framework:** Next.js (latest stable), **App Router**, TypeScript.
- **Styling:** Tailwind CSS.
- **Content:** Local files only. Products and copy live in typed `.ts`/`.json`/`.md`
  files under `/content`. No CMS, no database.
- **i18n:** Two locales, `ka` (Georgian, default) and `en` (English). Use
  `next-intl` (preferred) or built-in App Router i18n routing. URLs: `/ka/...` and
  `/en/...`. A visible language toggle in the header.
- **Backend:** NONE yet. BUT structure the project so **tRPC** can be added later
  (e.g. keep a clear `/server` boundary; the contact form should post to a single
  function that today just sends email / logs, and can become a tRPC procedure later).
- **Hosting target:** Vercel (free tier). Must build and run with zero paid services.
- **Analytics:** Google Analytics 4 + Google Search Console. Add a GA4 component
  gated behind an env var (`NEXT_PUBLIC_GA_ID`) so it's off until an ID is provided.
  Also acceptable: Vercel Web Analytics. Cookie/consent banner required (see §8).

---

## 3. Design system / tokens

Premium, heritage-meets-modern. Restrained. NOT busy.

- **Colors:**
  - `charcoal` `#1A1A1A` (primary dark / text)
  - `gold` `#C0A050` (accent)
  - `cream` `#F5F1E8` (light background / "paper")
  - white and a few neutral grays for UI
- **Type:**
  - Headings: an elegant **serif** (e.g. Cormorant Garamond, Playfair Display, or
    EB Garamond via `next/font`). Must support **Georgian glyphs** — verify the
    chosen font has Georgian coverage; if not, pair a Georgian-capable serif/sans
    for `ka` (e.g. "Noto Serif Georgian").
  - Body: a clean, readable sans or serif with Georgian support (Noto Sans/Serif
    Georgian is a safe bet for `ka`).
- **Feel:** generous whitespace, gold used sparingly as accent lines/dividers, large
  product imagery, subtle transitions. Mobile-first and fully responsive.
- **Logo:** Place at `/public/logo.svg` (+ PNG fallback). **PLACEHOLDER for now** —
  use a simple text "SPIRTAURA" lockup until the real logo asset is supplied. Favicon
  from the emblem.

---

## 4. Site structure (pages)

All pages exist in both locales. Nav order:

1. **Home** `/`
2. **Products** `/products` (+ optional detail `/products/[slug]`)
3. **About** `/about`
4. **Where to Buy** `/where-to-buy`
5. **Visit / Tasting** `/visit`
6. **Contact / Wholesale** `/contact`

Global: header (logo, nav, language toggle), footer (social + channel links,
Maps, TripAdvisor, mini contact, copyright, age statement).

### 4.1 Home
- Hero: brand emblem/wordmark, one-line positioning ("Craft distillery in the heart
  of Tbilisi"), primary CTAs → "Our Products" and "Visit Us".
- Short brand teaser (2–3 sentences from About) with link to full story.
- Product range preview (the 4 categories: Chacha, Vodka, Gin, Absinthe + Versus
  premium line) → links to Products.
- "Where to buy" quick strip (in-person + delivery app logos/links).
- Tourist/visit teaser → Visit page.
- Footer.

### 4.2 Products
- Intro line.
- Grid of products from `/content/products`. Each card: photo, name, type, short
  description, ABV. NO prices by default (prices change; keep them out unless a field
  is filled). NO "add to cart" — optional "Where to buy" link per card.
- Group by category: Chacha · Vodka (wheat/barley/corn/rye) · Gin · Absinthe ·
  Versus (premium rye vodka, highlighted).
- Optional detail page per product if `longDescription` exists.

### 4.3 About
- The full brand story (supplied copy, both languages). Sections:
  origin (2015, two friends, converted multicooker), heritage (generations of
  Georgian distillate, also used as folk medicine), method (tradition + modern
  precision; 96.6% rectified spirit), sourcing (named farmers across Imereti,
  Kakheti, Mtskheta-Mtianeti), product character (clean, smooth, drinks lighter
  than its strength). Use real interior/equipment photos.
- Keep claims experiential — **no health claims** (no "no hangover" etc.).

### 4.4 Where to Buy
- **In person:** shop name, address (Dezerter Bazaar, corner of Tsereteli &
  King Tamar Ave), embedded Google Map, hours, "find the CHACHA sign" line.
- **Online:** buttons/links to each delivery listing — Wolt, Glovo, Bolt Food,
  Veli — and Gildia.store. Use a `/content/retailers.ts` list so links are
  editable; render only entries that have a URL (so it grows as listings go live).
- **Stocked at:** venues currently carrying the product (ქართული სახლი,
  winenottbilisi, Gildia) — also data-driven.

### 4.5 Visit / Tasting
- Tourist-facing. "Taste at the source." Hours, location/map (reuse), what to
  expect, TripAdvisor link + reviews CTA, photos of the space and guests
  (only with permission for identifiable people). Soft CTA to contact for group
  visits.

### 4.6 Contact / Wholesale
- Two intents on one page:
  - **General contact:** email, phone, social links, map.
  - **Wholesale / HoReCa inquiry form:** name, business, email, phone, message.
    Form submits to a single server action `submitInquiry()` (today: send email via
    a service like Resend OR just `mailto:`/log; designed to become a tRPC procedure
    later). Include success/error states and basic validation. Spam honeypot field.
- This is the highest commercial-value page — make the form prominent and simple.

---

## 5. Content model (typed, in /content)

```ts
// content/products.ts
type Product = {
  slug: string;
  category: 'chacha' | 'vodka' | 'gin' | 'absinthe' | 'versus';
  name: { ka: string; en: string };
  type?: { ka: string; en: string };      // e.g. "wheat vodka"
  shortDescription: { ka: string; en: string };
  longDescription?: { ka: string; en: string };
  abv?: number;                             // e.g. 40, 50
  image: string;                            // /public/products/...
  whereToBuyUrl?: string;
};

// content/retailers.ts  -> online delivery + stockists (name, type, url, logo?)
// content/site.ts       -> brand constants: name, address, geo, hours,
//                          phone, email, social links, map embed, tripadvisor url
// content/copy/         -> longform About text per locale (md or ts)
```

All user-facing strings come from content/i18n files — **no hard-coded copy in
components**. Leave product photos referenced by path; I will supply the real images.

---

## 6. SEO & structured data

- Per-page `<title>` and meta description, localized, via Next metadata API.
- Open Graph + Twitter card images.
- `hreflang` tags linking `ka` and `en` versions.
- JSON-LD **`Distillery`/`LocalBusiness`** schema on Home/Visit: name, address,
  geo coordinates, opening hours, phone, sameAs (social links), priceRange.
- Sitemap (`/sitemap.xml`) and `robots.txt`.
- Semantic headings, alt text on all images (localized), fast LCP (optimize hero).
- Canonical URLs. Target keywords naturally: "craft distillery Tbilisi",
  "Georgian chacha", "ჭაჭა თბილისი", "დისტილერია თბილისი", etc.

---

## 7. Domain & deployment

- Final domain: **spirtaura.com** (NOT yet owned). Use `NEXT_PUBLIC_SITE_URL` env
  var for absolute URLs (sitemap, OG, canonical). Default to the Vercel preview URL
  until the domain is connected.
- Deploy: Vercel, free tier. Include a short `DEPLOY.md` with steps (connect repo,
  set env vars, add domain later).
- `.env.example` listing: `NEXT_PUBLIC_SITE_URL`, `NEXT_PUBLIC_GA_ID`,
  and (if email used) `RESEND_API_KEY` / `CONTACT_TO_EMAIL`.

---

## 8. Compliance (alcohol brand — important)

- **Age gate:** on first visit, a simple "Are you of legal drinking age?" interstitial
  (Yes / No). Store acceptance in a cookie/localStorage so it doesn't nag. "No" →
  friendly block page. Keep it lightweight.
- **No health/social-benefit claims** anywhere (affects ad-platform compliance too).
- **Responsible-drinking** line + age note in the footer.
- **Cookie/consent** banner for GA4 (don't load analytics until consent).
- Don't link the commercial site to any "how to distill" instructional content.

---

## 9. Build order (for Claude Code)

1. Scaffold Next.js (App Router, TS, Tailwind), i18n routing, fonts, design tokens.
2. Layout: header (nav + language toggle), footer, age gate, consent banner.
3. Content model + sample data (use real text where supplied; placeholders + clear
   `TODO:` where I must add photos/links).
4. Pages in nav order (Home → Products → About → Where to Buy → Visit → Contact).
5. Contact form with `submitInquiry()` server action (email or log), validation,
   honeypot.
6. SEO: metadata, JSON-LD, sitemap, robots, hreflang.
7. Analytics (env-gated) + consent wiring.
8. `README.md` (how to run, where to edit content) + `DEPLOY.md` + `.env.example`.
9. Accessibility & responsive pass. `npm run build` must pass clean.

## 10. Definition of done
- Builds with no errors/warnings; runs on `npm run dev`.
- Both locales work end-to-end with the toggle.
- Every page present and responsive (mobile + desktop).
- All copy/data editable from `/content`; nothing user-facing hard-coded.
- Clear `TODO:` markers for: real logo, product photos, delivery-app URLs,
  phone/email, exact hours, map embed, GA id, domain.
```
