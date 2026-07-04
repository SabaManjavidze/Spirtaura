# Deployment — Spirtaura

Target: **Vercel free tier**

---

## Steps

### 1. Create a GitHub repository and push

```bash
git init
git add .
git commit -m "Initial build"
git remote add origin https://github.com/YOUR_ORG/spirtaura-website.git
git push -u origin main
```

### 2. Connect to Vercel

1. Go to [vercel.com](https://vercel.com) → **Add New → Project**
2. Import the GitHub repo
3. Framework preset: **Next.js** (detected automatically)
4. Click **Deploy**

### 3. Set environment variables in Vercel

Go to **Project → Settings → Environment Variables** and add:

| Variable | Value | Notes |
|---|---|---|
| `NEXT_PUBLIC_SITE_URL` | `https://your-preview-url.vercel.app` | Update to real domain once connected |
| `NEXT_PUBLIC_GA_ID` | `G-XXXXXXXXXX` | Leave blank to disable GA |
| `RESEND_API_KEY` | `re_...` | From resend.com — leave blank to log-only |
| `CONTACT_TO_EMAIL` | `info@spirtaura.com` | Recipient for wholesale inquiries |

### 4. Redeploy after setting env vars

Trigger a manual redeploy so the variables take effect.

### 5. Connect the domain (once spirtaura.com is registered)

1. In Vercel: **Project → Settings → Domains** → Add `spirtaura.com` and `www.spirtaura.com`
2. In your domain registrar, point the DNS records as Vercel instructs (A record or CNAME)
3. Update `NEXT_PUBLIC_SITE_URL` to `https://spirtaura.com`
4. Redeploy

### 6. Google Search Console

1. Verify ownership at [search.google.com/search-console](https://search.google.com/search-console)
   — use the **URL prefix** method with `https://spirtaura.com`
2. Submit `https://spirtaura.com/sitemap.xml`

---

## Required env vars checklist

- [ ] `NEXT_PUBLIC_SITE_URL` — set after Vercel project is created
- [ ] `NEXT_PUBLIC_GA_ID` — set after GA4 property is created
- [ ] `RESEND_API_KEY` — set after Resend account + sending domain verified
- [ ] `CONTACT_TO_EMAIL` — real inbox for wholesale inquiries
