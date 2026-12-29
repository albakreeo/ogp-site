# OGP — Online Growth Partner (site)

Bilingual (AR/EN) marketing site. Next.js (App Router); Tiptap and @vercel/blob for the blog admin only.

## Run locally
```bash
npm install
npm run dev      # http://localhost:3000
npm run build && npm start
```

## Structure
- `lib/site/` — the pages: `home-sections.tsx` (homepage), `pages.tsx` (all inner pages), `blocks.tsx` (section bands, cards,
  tables), `ui.tsx` (header, footer, lead form), `sprite.ts` and `art.tsx` (icons, illustrations), `data.ts` and `content/` (texts)
- `app/body.html` — default homepage headings and texts that `/admin/seo` can override, in both languages
- `app/(ar)`, `app/(en)`, `app/(admin)` — separate root layouts (`<html lang dir>` per language)
- `lib/shell.tsx` — shared `<html>`: self-hosted fonts (`lib/fonts.ts`), GTM, JSON-LD (`lib/schema.tsx`)
- `lib/seo.ts` — titles, descriptions, canonical, hreflang, Open Graph and Twitter tags per language (`lib/pages/share.ts`
  picks the share image: the page's own, else the post cover, else the `/admin/seo` image on the homepage, else `/og-default.png`)
- `app/global-not-found.tsx` — the 404 page; `app/sitemap.ts` — sitemap with lastmod and language alternates
- `app/site.css` — all public styles; `public/site.js` — mobile menu, growth simulator, form, animations
- `public/img/` — client logos and photos; `public/icons/`, `public/favicon.ico` — site icons
- `app/robots.txt/route.ts`, `app/llms.txt/route.ts` — robots.txt and the company summary for AI assistants (in English, with
  a short summary in Arabic), edited in `/admin/files` and stored in `site_settings` (`files.robots`, `files.llms`); the
  defaults are in `lib/files.ts`. llms.txt also gets a generated "## Blog" section below the edited text (`llmsBlogSection`)

When you edit a page or the privacy text, bump the dates in `lib/pages/updated.ts` (the sitemap lastmod).

## Check
`npm run build && node --test test/*.test.mjs` starts the build without a database and checks every public URL against
`test/baseline.json` (titles, descriptions, canonical, hreflang, JSON-LD, form fields, hashes of the visible text and of the
links), the homepage sections, links and ids, and the page rules in `lib/pages/rules.ts`. `test/share.test.mjs` checks the
Open Graph and Twitter tags of every page, `test/files.test.mjs` robots.txt and llms.txt, and `test/jsonld.test.mjs` the
JSON-LD of every article against what the article shows (`test/jsonld-check.mjs`: headline = H1, description = the lead,
category, dates, byline, cover, breadcrumbs, FAQ). `test/content.test.mjs` checks the page content rules
(`lib/pages/content.ts`), and `test/fields.test.mjs` loads the page templates in Node (`test/tsx-hooks.mjs` compiles the TSX
with the project's TypeScript) and checks every inner page's content fields in both languages: ids, defaults shown on the
page, every field edited at once, icons, and rich-text links to page keys. `test/articles.test.mjs` runs the blog's
database code on an in-process PGlite: the upgrade of a database from before articles were split by language (twice, and
twice at once), one-language articles, saves and conflicts per language, and the version before the split on the upgraded
database (its queries are kept in `test/fixtures/`).

`test/e2e/admin.e2e.mjs` drives `/admin/pages` and `/admin/redirects` in headless Chromium against a local PGlite database
(Omar's acceptance list: meta title, URL change with 301, noindex and sitemap, FAQ with schema, English edit leaving the
Arabic page alone, conflicts, restore, sharing fields, robots.txt, llms.txt and sitemap rules). After `npm run build`:
`PLAYWRIGHT_CORE=<playwright-core dir> CHROMIUM=<chrome-headless-shell> node --test test/e2e/admin.e2e.mjs`
(and `test/e2e/blog.e2e.mjs` for `/admin/blog`, `test/e2e/content.e2e.mjs` for the page content editor: a section edited in
English with Arabic untouched, cards, Reset, a link to a page key after a URL change, a picture with and without alt
text, a conflict and Restore; same variables).

Rich Results Test (https://search.google.com/test/rich-results) after a deploy that touches structured data: `/`, `/en`,
`/faq`, `/en/faq`, `/services/seo`, `/en/services/seo`, `/blog`, `/en/blog`, `/blog/roas-vs-roi`, `/en/blog/roas-vs-roi`,
`/blog/track-whatsapp-and-call-conversions`.
`test/e2e/leads.e2e.mjs` (fetch only, no browser) checks the optional email field (stored, listed, searched, exported) and
the visit counter on the same stack: `node --test test/e2e/leads.e2e.mjs`.
`test/e2e/leads-edit.e2e.mjs` (browser, same variables as above) saves a lead's status, tags and note in `/admin/leads`.

## Deploy (Vercel)
Import this repository in Vercel (Add New → Project). No settings needed — Next.js is detected automatically.

## Leads, email and admin
The contact form posts to `/api/lead` (name, phone, an optional email checked only when filled in, site, need). Each
request is saved to Postgres first; the notification email (`lib/lead-notify.ts`, reply-to set to the visitor's email)
is then sent after the answer, so the visitor never waits and a mail error cannot lose the lead. Without a stored copy
(no database, or the insert failed) the email is sent before answering, as it is then the only copy.
The admin is at `/admin/leads` (HTTP Basic Auth) and shows where every lead came from
(channel, UTM labels, ad click ids, landing page, referrer), with status, tags, notes and CSV export.

Environment variables (Vercel → Project → Settings → Environment Variables):

| Variable | Purpose |
| --- | --- |
| `DATABASE_URL` | Set automatically when a Neon Postgres database is added from the project's Storage tab. The `leads` table is created on first use. |
| `ADMIN_USER`, `ADMIN_PASSWORD` | The single login for `/admin/leads` (one user). The admin returns 503 until both are set. |
| `RESEND_API_KEY` | Sends the notification email for every new lead (Resend free tier). `/admin` shows "Email notifications: on/off". |
| `LEAD_TO_EMAIL` | Recipient, default `info@ogpdigital.com`. |
| `LEAD_FROM_EMAIL` | Sender, e.g. `OGP Website <noreply@ogpdigital.com>` once the domain is verified in Resend. With the default `onboarding@resend.dev`, Resend delivers only to the address of the Resend account owner. |
| `BLOB_READ_WRITE_TOKEN` | Set automatically when a Vercel Blob store (public access) is connected from the Storage tab. Turns on image upload in `/admin/blog`; without it the editor says upload is off and everything else works. |

Admin pages: `/admin` (dashboard), `/admin/leads` (leads), `/admin/pages` (every page in both languages: meta title and
description, H1, URL, focus keyword, index/noindex, canonical, sitemap, breadcrumb name, FAQ, schema type, social sharing,
page content, version history), `/admin/redirects` (301s), `/admin/seo` (homepage tags and headings), `/admin/files` (robots.txt,
llms.txt and which page types sitemap.xml leaves out), `/admin/blog` (articles, one row per
language with a language and a state filter, drafts and scheduled publishing, the Tiptap text editor with simple tables, key takeaways and an editable "Updated" date, covers and pictures
uploaded to Vercel Blob with required alt text, authors and their pages at `/authors/<slug>`, categories).

An article is written for one language, Arabic or English, chosen in New post. It has its own texts, state, publish time,
"Updated" date, category, author, cover, table of contents, related service, related posts, search fields and URL; saving
or unpublishing it never changes the article of the other language. The same address may be used once in each language
(`/blog/x` and `/en/blog/x`): two articles that share only the address. An article is shown and
listed (blog, category and author pages, related posts, sitemap.xml, llms.txt) in its own language only and only while it
is live; the same address in the other language is a 404 unless there is an article for it. Articles have no
hreflang (neither in the head nor in sitemap.xml) and are canonical to themselves, and their language switch (the EN/AR button
and the mobile menu) goes to the blog in the other language. Authors and categories are shared, with names in both
languages; they and every other page keep their Arabic/English hreflang pair.

The blog lives in the database (`lib/blog/schema.ts`). On first use the articles in `lib/site/content/` are imported once
with the same URLs, dates and texts (`lib/blog/import.ts`); after that only `/admin/blog` changes them, and without a
database the site shows the articles from the code. Blog pages refresh every 10 minutes, so a scheduled post goes live
within about 10 minutes of its time with no cron. A row of `posts` is an address, a row of `post_translations` the article
in one language: its texts and, since 2026-12-26, its settings (`db/migrations/2026-12-26-blog-articles.sql`). An article
that was not saved since then (`saved_at` empty, or older than `posts.updated_at`) still uses the settings in `posts`, which
both languages shared before; its first save gives it its own. So the upgrade only adds empty columns, and the version of
the site from before the split keeps working on the same database if it is deployed again: it shows the articles it knew
with their latest texts and the settings from before the split, and hides articles made since (a draft there). What it
saves counts as the last save of both languages; nothing is lost when the newer version returns. Post bodies are Tiptap JSON kept to a whitelist (`lib/blog/body.ts`) on
save and when shown; tables are plain-text cells, at most 40 rows by 8 columns, with no merged cells. Every article ends
with a box with the free-audit and WhatsApp buttons. The "Updated" date of an article is the date set by
hand in the editor, else the date of the last change to its text (title, lead, key takeaways, body, cover
alt text) or to the cover (`post_translations.content_updated_at`; a save that changes none of them keeps it), and never
before the publish date. It is also the article's `dateModified`, its `article:modified_time` and its sitemap lastmod;
saving the post's SEO panel in `/admin/pages` does not move it. The post editor asks before it is left with unsaved changes. Pictures are uploaded from the browser straight to the Blob store: `/admin/blog/upload` (behind the
admin login) hands out a 10-minute permit for one PNG, JPEG, WebP or AVIF of at most 8 MB in the blog folders.
Everything is stored in the database as overrides: a value equal to the text in the code is not stored, so the code stays
the default. A page keeps its key (its original path) when its URL changes: `proxy.ts` serves the new URL from that route
and answers the old one with a 301. The proxy keeps the URL and redirect list in memory for a minute, and reads it again at
once when an address comes in that it does not know (a URL changed moments ago), at most every 5 seconds; so an old page
address can keep answering for up to a minute after its page moves. Redirect sources can be Arabic paths and old-site
addresses ending in `.html`, `.htm`, `.php`, `.asp` or `.aspx`; other paths with a dot are files and never reach the proxy.
`lib/pages/keys.ts` lists every page key for the proxy; the build stops when it no longer matches the pages in the code.
Saving refreshes every page and the sitemap.

Page content (in `/admin/pages`, inner pages only): the section headings, the lines under them, the hero text, the card
grids (title and text per card, at most 12; icons and the layout stay in the code, repeating in order when there are more
cards) and the text cards (heading and rich text: paragraphs, H3, bold, italic, lists, links and pictures with required
alt text, no tables), one collapsible block per section with "Reset to default". The fields come from the templates in
`lib/site/pages.tsx`: each section text is read through the page's View (`v.text`, `v.list`, `v.points`, `v.prose`), and
running a page once with a collecting View lists its fields and defaults, so a new wrapped text appears in the editor by
itself. Stored per page and language in `page_translations.content` (JSON, field id → value), only the fields that differ
from the code; an empty field means the default, ids no longer in the code are ignored, and a version saved before this
existed restores to the defaults. Rich text goes through the blog whitelist (`lib/blog/body.ts`) on save and when shown.
Links picked from the page list store the page key ("/services/seo"), which renders as the page's live address in its
language, so they follow URL changes (the blog editor has the same picker). Pictures go to the Blob store's `pages/`
folder. HowTo schema (when picked) follows the page's step list as edited (`stepsField` of the page). Kept in the
code: the closing band, the shared 4-step process, tables, cards built from other pages, the per-topic bands on `/faq`,
the homepage (`/admin/seo`), the blog and the privacy text.

Social sharing (in `/admin/pages` and the post editor's SEO panel): share title, description and image with required alt
text, per language. Empty fields use the meta title and description; no image uses the post cover, else (homepage) the
share image of `/admin/seo`, else `/og-default.png` (1200 × 630). Images go to the Blob store's `og/` folder and their size is
read in the browser. Posts get `og:type` article with `article:published_time` and `modified_time`, the dates the article shows.

`/admin/files`: robots.txt is checked before saving (known directives only, rules after a User-agent line, at most
10,000 characters), the site's Sitemap line is added back when removed, and "Disallow: /" for every robot needs a ticked
confirmation. llms.txt must start with a "# " title, has no HTML and at most 30,000 characters. "Reset to default" goes back
to the text in the code. Saving serves the new text at once. Below the edited text the site adds a "## Blog" section by
itself: `/blog` and `/en/blog`, every category page in both languages and every live, indexable post under "Articles in
Arabic" and "Articles in English", with its title and live address. Publishing, editing or unpublishing an article refreshes
it at once (otherwise every 10 minutes, so a scheduled post is listed soon after its time); the checks and the limit
apply to the edited text only. A copy of llms.txt saved in `/admin/files` before the Arabic summary existed keeps its own
text: add the Arabic line there by hand (or use "Reset to default"). Sitemap rules leave whole page types out of sitemap.xml
(`sitemap.exclude_types`); the pages stay indexable, and `/admin/pages` shows them as not in the sitemap.

With `DATABASE_URL` set, the build reads the overrides and fails if the database cannot be reached (Vercel then keeps the
previous deployment live; redeploy once the database answers). This is on purpose: a build with the code defaults would
publish pages without the SEO team's titles, URLs and noindex settings for up to a day. If the database fails while the
site runs, each page keeps its last good version. A server instance that starts during a database outage does not know
the changed URLs until the database answers again: those URLs return 404 and the old addresses show the page meanwhile.

Tables: `lib/pages/schema.ts` and `lib/blog/schema.ts` (the same SQL is in `db/migrations/`). They are created with
`create table if not exists`, and later columns added with `alter table ... add column if not exists`, on first use, so a
deploy needs no manual step and existing rows are kept.

Visits: `public/site.js` sends one beacon per page view to `/api/hit` after the page loads (none from automated browsers).
The endpoint answers 204 at once and counts after the answer; bots, other sites, `/admin` and floods (over 60 views in
10 minutes from one address) are left out. No cookies and no raw IP: `visits_daily` keeps daily page views and visitors,
`visitor_hashes` keeps one-way codes (sha256 of the Riyadh day, a random salt kept in `site_settings` as `visits.salt`,
the IP and the browser) that are deleted after 35 days. The dashboard shows visitors and views for today, 7 and 28
days, leads per day and the conversion (leads ÷ visitors, counted only since the first counted day).
Tables: `lib/visits-schema.ts` (same SQL in `db/migrations/2026-12-21-visits.sql`), created on first use.

Campaign links: `?utm_source=...&utm_medium=...&utm_campaign=...`. For Google Ads add
`&campaignid={campaignid}&adgroupid={adgroupid}&keyword={keyword}` to the tracking template.
