-- OGP pages: edited page content per page and language (lib/pages/schema.ts, PAGES_CONTENT_SCHEMA).
-- Additive only: one new nullable column; null = every section shows the text in the code. Safe to run more than once. The site also runs it on first use.
alter table page_translations add column if not exists content jsonb;
