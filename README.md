# OGP — Online Growth Partner (site)

Bilingual (AR/EN) one-page marketing site. Next.js (App Router), no extra dependencies.

## Run locally
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Structure
- `app/body.html` — homepage markup, both languages side by side (`<span class="en">` / `<span class="ar">`)
- `lib/localize.ts` — builds one language from it on the server: `/` is Arabic, `/en` is English
  (the other language is removed from the HTML, images go through the Next.js optimizer)
- `app/(ar)`, `app/(en)`, `app/(admin)` — separate root layouts (`<html lang dir>` per language)
- `lib/shell.tsx` — shared `<html>`: self-hosted fonts (`lib/fonts.ts`), GTM, JSON-LD (`lib/schema.tsx`)
- `lib/seo.ts` — titles, descriptions, canonical, hreflang, Open Graph per language
- `app/global-not-found.tsx` — the 404 page; `app/sitemap.ts` — sitemap with lastmod and language alternates
- `app/site.css` — homepage styles; `public/site.js` — mobile menu, growth calculator, form, animations
- `public/img/` — client logos and photos; `public/icons/`, `public/favicon.ico` — site icons
- `public/llms.txt` — company summary for AI assistants

When you edit `app/body.html` or the privacy text, bump the dates in `app/sitemap.ts`.

## Deploy (Vercel)
Import this repository in Vercel (Add New → Project). No settings needed — Next.js is detected automatically.

## Leads, email and admin
The contact form posts to `/api/lead`. Each request is saved to Postgres and emailed.
The admin is at `/admin/leads` (HTTP Basic Auth) and shows where every lead came from
(channel, UTM labels, ad click ids, landing page, referrer), with status, tags, notes and CSV export.

Environment variables (Vercel → Project → Settings → Environment Variables):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Set automatically when a Neon Postgres database is added from the project's Storage tab. The `leads` table is created on first use. |
| `ADMIN_USER`, `ADMIN_PASSWORD` | The single login for `/admin/leads` (one user). The admin returns 503 until both are set. |
| `RESEND_API_KEY` | Sends the notification email (optional if the database is connected). |
| `LEAD_TO_EMAIL` | Recipient, default `info@ogpdigital.com`. |
| `LEAD_FROM_EMAIL` | Sender, e.g. `OGP Website <noreply@ogpdigital.com>` once the domain is verified in Resend. |

Admin pages: `/admin` (dashboard), `/admin/leads` (leads), `/admin/seo` (SEO tags and page headings).
SEO tags and headings are stored in the database; an empty field means the default text from the code.

Campaign links: `?utm_source=...&utm_medium=...&utm_campaign=...`. For Google Ads add
`&campaignid={campaignid}&adgroupid={adgroupid}&keyword={keyword}` to the tracking template.
