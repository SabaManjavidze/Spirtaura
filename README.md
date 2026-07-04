# Spirtaura — Website

Bilingual (Georgian / English) brochure & brand-showcase site for Spirtaura craft distillery, Tbilisi.

## Stack

- **Next.js 16** — App Router, TypeScript
- **Tailwind CSS 4** — utility-first styling, design tokens in `globals.css`
- **next-intl 4** — i18n routing (`/ka/…` and `/en/…`)
- **Resend** — optional email delivery for the contact form
- **Vercel** — hosting target (free tier)

---

## Getting started

```bash
npm install
npm run dev        # http://localhost:3000  →  auto-redirects to /ka
```

Copy `.env.example` to `.env.local` and fill in values as needed:

```bash
cp .env.example .env.local
```

---

## Where to edit content

| What | File |
|---|---|
| Brand constants (address, phone, email, hours, social) | `content/site.ts` |
| Products (name, description, ABV, photo path) | `content/products.ts` |
| Retailers & delivery links | `content/retailers.ts` |
| About page copy — Georgian | `content/copy/about.ka.ts` |
| About page copy — English | `content/copy/about.en.ts` |
| All UI strings — Georgian | `messages/ka.json` |
| All UI strings — English | `messages/en.json` |

### Adding a product photo

1. Place the image in `public/products/` (e.g. `public/products/chacha-classic.jpg`).
2. In `content/products.ts`, update `image: '/products/chacha-classic.jpg'` for the relevant product.

### Adding real delivery links

In `content/retailers.ts`, replace any `url: 'TODO: ...'` entry with the real listing URL.  
Only entries with a real (non-TODO) URL are rendered as clickable links.

### Enabling the contact form email

Set `RESEND_API_KEY` and `CONTACT_TO_EMAIL` in `.env.local`.  
Without these, form submissions are logged to the server console.

### Enabling Google Analytics 4

Set `NEXT_PUBLIC_GA_ID=G-XXXXXXXXXX` in `.env.local` (or Vercel environment variables).  
The GA script will not load until the user accepts the cookie consent banner.

---

## Build & lint

```bash
npm run build      # production build (must pass with zero errors/warnings)
npm run lint       # ESLint
```

---

## Adding tRPC later

The contact form's server action lives at `src/server/actions/submitInquiry.ts`.  
The `InquiryPayload` and `InquiryResult` types are already exported.  
To convert to a tRPC procedure: create a router in `src/server/trpc/`, import the
action logic there, and update the form's `onSubmit` to call the tRPC mutation instead.
