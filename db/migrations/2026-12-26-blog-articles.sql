-- OGP blog: the Arabic and the English article at an address get settings of their own (lib/blog/schema.ts, ARTICLES_SCHEMA).
-- Additive only: new nullable columns; null = the settings in posts still apply. Safe to run more than once. The site also runs it on first use.
alter table post_translations add column if not exists status text check (status = 'draft' or status = 'published');
alter table post_translations add column if not exists publish_at timestamptz;
alter table post_translations add column if not exists category_id integer references blog_categories (id);
alter table post_translations add column if not exists author_id integer references authors (id);
alter table post_translations add column if not exists cover_url text;
alter table post_translations add column if not exists toc boolean;
alter table post_translations add column if not exists related_service text;
alter table post_translations add column if not exists related_posts integer[];
alter table post_translations add column if not exists updated_on date;
alter table post_translations add column if not exists saved_at timestamptz;
