// Tables for the editable pages (/admin/pages and /admin/redirects). Additive only: every statement is
// "if not exists", so running it again or on an older database changes nothing. lib/db.ts runs it on first use;
// db/migrations/2026-12-20-pages.sql is the same SQL for running by hand (test/schema.test.mjs keeps them equal).
export const PAGES_SCHEMA = `
create table if not exists pages (
  key text primary key,
  type text not null,
  schema_type text,
  updated_at timestamptz not null default now()
);
create table if not exists page_translations (
  page_key text not null,
  lang text not null check (lang in ('ar', 'en')),
  path text,
  meta_title text,
  meta_description text,
  h1 text,
  focus_keyword text,
  noindex boolean not null default false,
  canonical text,
  in_sitemap boolean not null default true,
  breadcrumb text,
  faq_custom boolean not null default false,
  updated_at timestamptz not null default now(),
  primary key (page_key, lang)
);
create unique index if not exists page_translations_path_key on page_translations (lang, path) where path is not null;
create table if not exists faqs (
  page_key text not null,
  lang text not null check (lang in ('ar', 'en')),
  position integer not null,
  question text not null,
  answer text not null,
  primary key (page_key, lang, position)
);
create table if not exists redirects (
  id serial primary key,
  from_path text not null unique,
  to_path text not null,
  status integer not null default 301,
  auto boolean not null default false,
  created_at timestamptz not null default now()
);
create table if not exists page_versions (
  id bigserial primary key,
  page_key text not null,
  lang text not null,
  data jsonb not null,
  created_at timestamptz not null default now()
);
create index if not exists page_versions_page_idx on page_versions (page_key, lang, id desc);
`;

/**
 * Social sharing fields (Open Graph / Twitter) of a page in one language, edited in /admin/pages and in the post
 * editor's SEO panel. Added later, so they are new nullable columns: existing rows keep their values and null means
 * the fallback (the meta title and description, the post cover, the default share image). Runs after PAGES_SCHEMA;
 * db/migrations/2026-12-22-page-og.sql is the same SQL (test/schema.test.mjs keeps them equal).
 */
export const PAGES_OG_SCHEMA = `
alter table page_translations add column if not exists og_title text;
alter table page_translations add column if not exists og_description text;
alter table page_translations add column if not exists og_image text;
alter table page_translations add column if not exists og_image_alt text;
alter table page_translations add column if not exists og_image_width integer;
alter table page_translations add column if not exists og_image_height integer;
`;

/**
 * Page content (/admin/pages "Page content"): the section texts, card lists and text cards a page shows in one
 * language, as JSON of field id -> value (lib/pages/content.ts), only the fields that differ from the code. Added
 * later, so it is a new nullable column: existing rows keep their values and null means every field is the code
 * default. Runs after PAGES_OG_SCHEMA; db/migrations/2026-12-23-page-content.sql is the same SQL.
 */
export const PAGES_CONTENT_SCHEMA = `
alter table page_translations add column if not exists content jsonb;
`;
