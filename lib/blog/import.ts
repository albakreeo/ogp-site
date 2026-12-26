// One-time import of the blog as it is in the code (lib/blog/code.ts) into the database. It runs on the first read
// after the tables exist, never overwrites anything an editor has changed since, and costs one memoised promise later.
// Server only.
import type { Pool } from "pg";
import { CATEGORIES_UPDATED, codeBlog, codeSeo } from "./code";

/** Serialises the import (pg_advisory_xact_lock id; the pages store uses 902401). */
const LOCK = 902402;
const FLAG = "blog.imported";

let done = false;
let running: Promise<void> | undefined;

async function run(pool: Pool): Promise<void> {
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("select pg_advisory_xact_lock($1)", [LOCK]);
    const flag = await c.query("select 1 from site_settings where key = $1", [FLAG]);
    if (!flag.rowCount) {
      const blog = codeBlog();
      // One by one, in order, so a fresh database gets ids 1, 2, 3... as in the code.
      const catIds = new Map<string, number>();
      for (const cat of blog.categories) {
        await c.query(
          `insert into blog_categories (slug, service, position, created_at, updated_at) values ($1, $2, $3, $4, $4)
           on conflict (slug) do nothing`,
          [cat.slug, cat.service, cat.position, CATEGORIES_UPDATED],
        );
        const { rows } = await c.query<{ id: number }>("select id from blog_categories where slug = $1", [cat.slug]);
        catIds.set(cat.slug, rows[0].id);
        for (const lang of ["ar", "en"] as const) {
          await c.query(
            `insert into blog_category_translations (category_id, lang, name, description) values ($1, $2, $3, $4)
             on conflict (category_id, lang) do nothing`,
            [rows[0].id, lang, cat.t[lang].name, cat.t[lang].description],
          );
        }
      }
      const slugOfCat = new Map(blog.categories.map((cat) => [cat.id, cat.slug]));
      // the settings go to `posts`, for both languages, as they always did: an article gets its own when it is saved
      const ids = new Map<string, number>();
      for (const post of blog.posts) {
        if (ids.has(post.slug)) continue;
        const category = post.categoryId === null ? null : (catIds.get(slugOfCat.get(post.categoryId) ?? "") ?? null);
        await c.query(
          `insert into posts (slug, category_id, author_id, status, publish_at, cover_url, toc, related_service, related_posts, created_at, updated_at)
           values ($1, $2, null, $3, $4, null, false, null, '{}', $5, $6)
           on conflict (slug) do nothing`,
          [post.slug, category, post.status, post.publishAt, post.createdAt, post.updatedAt],
        );
        const { rows } = await c.query<{ id: number }>("select id from posts where slug = $1", [post.slug]);
        ids.set(post.slug, rows[0].id);
      }
      for (const post of blog.posts) {
        await c.query(
          `insert into post_translations (post_id, lang, title, lead, body, cover_alt) values ($1, $2, $3, $4, $5::jsonb, $6)
           on conflict (post_id, lang) do nothing`,
          [ids.get(post.slug), post.lang, post.title, post.lead, JSON.stringify(post.body), post.coverAlt],
        );
      }
      // The pages' current titles and descriptions. A row an editor saved in /admin/pages (a new URL, say) keeps
      // its values; only its empty fields, which showed these same code values until now, get them.
      for (const s of codeSeo()) {
        await c.query(
          `insert into page_translations (page_key, lang, meta_title, meta_description, updated_at) values ($1, $2, $3, $4, $5)
           on conflict (page_key, lang) do update set
             meta_title = coalesce(page_translations.meta_title, excluded.meta_title),
             meta_description = coalesce(page_translations.meta_description, excluded.meta_description)`,
          [s.key, s.lang, s.metaTitle, s.metaDescription, CATEGORIES_UPDATED],
        );
      }
      await c.query("insert into site_settings (key, value) values ($1, '1') on conflict (key) do nothing", [FLAG]);
    }
    await c.query("commit");
  } catch (err) {
    await c.query("rollback").catch(() => undefined);
    throw err;
  } finally {
    c.release();
  }
}

/** Copy the code's blog into the database once (idempotent; a second call, here or on another server, finds the flag and stops). */
export async function ensureBlogImported(pool: Pool): Promise<void> {
  if (done) return;
  running ??= run(pool).then(
    () => {
      done = true;
    },
    (err) => {
      running = undefined;
      throw err;
    },
  );
  await running;
}
