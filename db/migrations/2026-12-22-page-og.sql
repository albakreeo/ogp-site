-- OGP pages: social sharing fields (Open Graph / Twitter) per page and language (lib/pages/schema.ts, PAGES_OG_SCHEMA).
-- Additive only: new nullable columns; null = the fallback. Safe to run more than once. The site also runs it on first use.
alter table page_translations add column if not exists og_title text;
alter table page_translations add column if not exists og_description text;
alter table page_translations add column if not exists og_image text;
alter table page_translations add column if not exists og_image_alt text;
alter table page_translations add column if not exists og_image_width integer;
alter table page_translations add column if not exists og_image_height integer;
