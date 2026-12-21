// Tables for the blog in the database (/admin/blog): authors, categories, posts and their Arabic and English texts.
// Additive only: every statement is "if not exists" (a table, an index, or a column added to a table that may already
// exist), so running it again or on an older database changes nothing and keeps every row.
// lib/db.ts runs it on first use; db/migrations/2026-12-20-blog.sql is the same SQL for running by hand
// (test/schema.test.mjs keeps them equal).
export const BLOG_SCHEMA = `
create table if not exists authors (
  id serial primary key,
  slug text not null unique,
  photo_url text,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists author_translations (
  author_id integer not null references authors (id),
  lang text not null check (lang in ('ar', 'en')),
  name text not null default '',
  job_title text not null default '',
  bio text not null default '',
  primary key (author_id, lang)
);
create table if not exists blog_categories (
  id serial primary key,
  slug text not null unique,
  service text,
  position integer not null default 0,
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create table if not exists blog_category_translations (
  category_id integer not null references blog_categories (id),
  lang text not null check (lang in ('ar', 'en')),
  name text not null default '',
  description text not null default '',
  primary key (category_id, lang)
);
create table if not exists posts (
  id serial primary key,
  slug text not null unique,
  category_id integer references blog_categories (id),
  author_id integer references authors (id),
  status text not null default 'draft' check (status in ('draft', 'published')),
  publish_at timestamptz,
  cover_url text,
  toc boolean not null default false,
  related_service text,
  related_posts integer[] not null default '{}',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now()
);
create index if not exists posts_status_publish_idx on posts (status, publish_at);
create table if not exists post_translations (
  post_id integer not null references posts (id),
  lang text not null check (lang in ('ar', 'en')),
  title text not null default '',
  lead text not null default '',
  body jsonb not null,
  cover_alt text not null default '',
  primary key (post_id, lang)
);
alter table posts add column if not exists updated_on date;
alter table post_translations add column if not exists summary text not null default '';
alter table post_translations add column if not exists content_updated_at timestamptz;
`;
