-- OGP admin, phase 1: editable pages, FAQs, redirects and page versions.
-- Additive only ("if not exists"); safe to run more than once. The site also runs it itself on first use.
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
