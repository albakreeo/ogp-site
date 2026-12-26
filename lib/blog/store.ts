// Database access for the blog: one read for the public pages, and the writes behind /admin/blog.
// Every write runs in a transaction; nothing is ever deleted (an article is taken down by making it a draft). Server only.
import type { Pool, PoolClient } from "pg";
import { db } from "../db";
import { publicPath } from "../pages/rules";
import { sanitizeDoc } from "./body";
import { ensureBlogImported } from "./import";
import { authorKey, categoryKey, postKey, slugError, validateAuthor, validateCategory, validatePost } from "./rules";
import type { AuthorInput, BlogAuthor, BlogCat, BlogData, BlogPost, BlogResult, CategoryInput, Lang, PostInput, PostStatus } from "./types";

const LANGS: Lang[] = ["ar", "en"];
/** The pages store takes the same lock when it changes URLs, so a new address cannot be given away twice at once. */
const URL_LOCK = 902401;
const EMPTY_BODY = JSON.stringify({ type: "doc", content: [] });
const TAKEN = "This address is taken by another page or by a redirect (see Redirects).";

type PostRow = {
  id: number;
  lang: Lang;
  slug: string;
  title: string;
  lead: string;
  summary: string;
  body: unknown;
  cover_alt: string;
  category_id: number | null;
  author_id: number | null;
  status: PostStatus;
  publish_at: Date | null;
  cover_url: string | null;
  toc: boolean;
  related_service: string | null;
  related_posts: number[];
  created_at: Date;
  content_at: Date;
  saved_at: Date;
  /** YYYY-MM-DD (read as text: pg would turn a date into a local-midnight Date). */
  updated_on: string | null;
  version: string;
};

/**
 * Every article with the settings in effect (`s`): its own once it was saved on its own, else the ones its two
 * languages shared in `posts`. Nothing here ever changes a `posts` row, so a posts.updated_at later than the
 * article's own save means the version of the site before the split saved the post since (an editor open during a
 * deploy, or that version deployed again): the later save counts.
 */
const ARTICLE_SQL = `
select p.id, p.slug, p.created_at, t.lang, t.title, t.lead, t.summary, t.body, t.cover_alt,
  coalesce(t.content_updated_at, p.updated_at) as content_at, s.*, s.saved_at::text as version
from posts p join post_translations t on t.post_id = p.id
cross join lateral (
  select t.category_id, t.author_id, t.status, t.publish_at, t.cover_url, t.toc, t.related_service, t.related_posts, t.updated_on::text as updated_on, t.saved_at
    where t.saved_at >= p.updated_at
  union all
  select p.category_id, p.author_id, p.status, p.publish_at, p.cover_url, p.toc, p.related_service, p.related_posts, p.updated_on::text, p.updated_at
    where t.saved_at is null or t.saved_at < p.updated_at
) s`;

const postOf = (r: PostRow): BlogPost => ({
  id: r.id,
  lang: r.lang,
  slug: r.slug,
  title: r.title,
  lead: r.lead,
  summary: r.summary,
  // The body was cleaned when it was saved; cleaning it again keeps a hand-edited row from reaching the page.
  body: sanitizeDoc(r.body).doc,
  coverAlt: r.cover_alt,
  categoryId: r.category_id,
  authorId: r.author_id,
  status: r.status,
  publishAt: r.publish_at ? r.publish_at.toISOString() : null,
  createdAt: r.created_at.toISOString(),
  updatedAt: r.saved_at.toISOString(),
  updatedOn: r.updated_on,
  contentAt: r.content_at.toISOString(),
  cover: r.cover_url,
  toc: r.toc,
  relatedService: r.related_service,
  relatedPosts: r.related_posts ?? [],
  version: r.version,
});

/** Everything the public pages and the admin lists read, in five small queries. A database error is thrown on purpose. */
export async function loadBlog(pool: Pool): Promise<BlogData> {
  // the admin screens may be the first to read: the articles from the code must be in before anything is listed
  await ensureBlogImported(pool);
  const [posts, cats, catTexts, authors, authorTexts] = await Promise.all([
    pool.query<PostRow>(`${ARTICLE_SQL} order by s.publish_at desc nulls last, p.id, t.lang`),
    pool.query<{ id: number; slug: string; service: string | null; position: number; updated_at: Date }>("select id, slug, service, position, updated_at from blog_categories order by position, id"),
    pool.query<{ category_id: number; lang: Lang; name: string; description: string }>("select category_id, lang, name, description from blog_category_translations"),
    pool.query<{ id: number; slug: string; photo_url: string | null; updated_at: Date }>("select id, slug, photo_url, updated_at from authors order by id"),
    pool.query<{ author_id: number; lang: Lang; name: string; job_title: string; bio: string }>("select author_id, lang, name, job_title, bio from author_translations"),
  ]);

  const catText = new Map(catTexts.rows.map((r) => [`${r.category_id}|${r.lang}`, r]));
  const authorText = new Map(authorTexts.rows.map((r) => [`${r.author_id}|${r.lang}`, r]));

  const catOf = (r: (typeof cats.rows)[number]): BlogCat => {
    const text = (lang: Lang) => ({ name: catText.get(`${r.id}|${lang}`)?.name ?? "", description: catText.get(`${r.id}|${lang}`)?.description ?? "" });
    return { id: r.id, slug: r.slug, service: r.service, position: r.position, t: { ar: text("ar"), en: text("en") }, updatedAt: r.updated_at.toISOString() };
  };
  const authorOf = (r: (typeof authors.rows)[number]): BlogAuthor => {
    const text = (lang: Lang) => {
      const t = authorText.get(`${r.id}|${lang}`);
      return { name: t?.name ?? "", jobTitle: t?.job_title ?? "", bio: t?.bio ?? "" };
    };
    return { id: r.id, slug: r.slug, photo: r.photo_url, t: { ar: text("ar"), en: text("en") }, updatedAt: r.updated_at.toISOString() };
  };

  return { fromDb: true, posts: posts.rows.map(postOf), categories: cats.rows.map(catOf), authors: authors.rows.map(authorOf) };
}

/** Runs `run` in a transaction (rolled back on any throw). `lock` also takes the URL lock, for writes that claim an address. */
async function tx<T>(run: (c: PoolClient) => Promise<T>, lock = false): Promise<T> {
  const pool = await db();
  // never before the import: a post created first would keep its slug and the imported article be dropped
  await ensureBlogImported(pool);
  const c = await pool.connect();
  try {
    await c.query("begin");
    if (lock) await c.query("select pg_advisory_xact_lock($1)", [URL_LOCK]);
    const out = await run(c);
    await c.query("commit");
    return out;
  } catch (err) {
    await c.query("rollback").catch(() => undefined);
    throw err;
  } finally {
    c.release();
  }
}

/** A unique-index hit on the slug (two creates at once, or a slug the checks above missed). */
const isTaken = (err: unknown) => typeof err === "object" && err !== null && (err as { code?: string }).code === "23505";

/** The first error of a field-to-message map as a result the form can show. */
function refuse(errors: Record<string, string>): { ok: false; error: string; field: string } {
  const [field, error] = Object.entries(errors)[0];
  return { ok: false, error, field };
}

/**
 * Whether `path` is already in use in one of `langs`: the address of a page whose URL was changed in /admin/pages, or
 * the old address of a redirect, which the proxy would keep sending elsewhere.
 */
async function pathUsed(c: PoolClient, path: string, langs: Lang[] = LANGS): Promise<boolean> {
  const { rowCount } = await c.query(
    "select 1 from page_translations where path = $1 and lang = any($2) union all select 1 from redirects where from_path = any($3)",
    [path, langs, langs.map((l) => publicPath(l, path))],
  );
  return Boolean(rowCount);
}

const num = (rows: { id: number }[]) => rows.map((r) => r.id);

/**
 * A new empty draft in one language. The address (slug) never changes afterwards; the other language can have an
 * article at the same address, now or later. The row in `posts` stays a draft for good: the version of the site before
 * the split reads it, and cannot show an article that exists in one language only.
 */
export async function createPost(a: { slug: string; lang: Lang; categoryId: number | null }): Promise<BlogResult<{ id: number }>> {
  if (!LANGS.includes(a.lang)) return { ok: false, error: "Choose the language of the article.", field: "lang" };
  const slug = a.slug.trim();
  const bad = slugError(slug);
  if (bad) return { ok: false, error: bad, field: "slug" };
  try {
    return await tx(async (c) => {
      const taken = await c.query("select 1 from posts p join post_translations t on t.post_id = p.id where p.slug = $1 and t.lang = $2", [slug, a.lang]);
      if (taken.rowCount || (await pathUsed(c, postKey(slug), [a.lang]))) return { ok: false as const, error: TAKEN, field: "slug" };
      if (a.categoryId !== null) {
        const cat = await c.query("select 1 from blog_categories where id = $1", [a.categoryId]);
        if (!cat.rowCount) return { ok: false as const, error: "This category does not exist.", field: "category" };
      }
      await c.query("insert into posts (slug, category_id) values ($1, $2) on conflict (slug) do nothing", [slug, a.categoryId]);
      const { rows } = await c.query<{ id: number }>(
        `insert into post_translations (post_id, lang, body, category_id, status, toc, related_posts, content_updated_at, saved_at)
         select id, $2, $3::jsonb, $4, 'draft', false, '{}', clock_timestamp(), greatest(clock_timestamp(), updated_at) from posts where slug = $1
         returning post_id as id`,
        [slug, a.lang, EMPTY_BODY, a.categoryId],
      );
      return { ok: true as const, id: rows[0].id };
    }, true);
  } catch (err) {
    if (isTaken(err)) return { ok: false, error: TAKEN, field: "slug" };
    throw err;
  }
}

/**
 * Save one article: its text and its settings, in its own language. The article in the other language is never touched,
 * nor is the shared row in `posts` (see ARTICLE_SQL). `input.version` is what the editor loaded; another save of this
 * article in between is a conflict unless `force`. `services` is every service slug (for the related-service check).
 * The content date (content_updated_at) moves only when the title, lead, takeaways, body, cover alt text or the cover
 * changes; saved_at moves on every save and is the version for the conflict check.
 */
export async function savePost(input: PostInput, services: string[], force = false): Promise<BlogResult<{ version: string }>> {
  return tx(async (c) => {
    // the row every writer of the post locks first, the version of the site before the split included
    await c.query("select 1 from posts where id = $1 for update", [input.id]);
    const cur = (await c.query<PostRow>(`${ARTICLE_SQL} where p.id = $1 and t.lang = $2`, [input.id, input.lang])).rows[0];
    if (!cur) return { ok: false as const, error: "This post no longer exists." };
    if (!force && input.version !== cur.version) {
      return { ok: false as const, conflict: true, error: "Someone saved this post after you opened it. Reload to see their changes." };
    }
    const [cats, authors, posts] = await Promise.all([
      c.query<{ id: number }>("select id from blog_categories"),
      c.query<{ id: number }>("select id from authors"),
      c.query<{ id: number }>("select post_id as id from post_translations where lang = $1", [input.lang]),
    ]);
    const { errors, text } = validatePost(input, { categories: num(cats.rows), authors: num(authors.rows), posts: num(posts.rows), services });
    if (Object.keys(errors).length) return refuse(errors);

    const cover = input.cover || null;
    // jsonb compares the body by value (key order does not count); a row from before content_updated_at keeps the post's
    // last save as its date. greatest(): should the server's clock ever step back, this save still counts as the later one.
    const { rows } = await c.query<{ version: string }>(
      `update post_translations t set title = $3, lead = $4, summary = $5, body = $6::jsonb, cover_alt = $7, category_id = $8, author_id = $9, status = $10,
         publish_at = $11, cover_url = $12, toc = $13, related_service = $14, related_posts = $15, updated_on = $16::date,
         content_updated_at = case
           when $17::boolean or (t.title, t.lead, t.summary, t.body, t.cover_alt) is distinct from ($3::text, $4::text, $5::text, $6::jsonb, $7::text) then clock_timestamp()
           else coalesce(t.content_updated_at, p.updated_at) end,
         saved_at = greatest(clock_timestamp(), p.updated_at)
       from posts p where p.id = t.post_id and t.post_id = $1 and t.lang = $2 returning t.saved_at::text as version`,
      [
        input.id,
        input.lang,
        text.title,
        text.lead,
        text.summary,
        JSON.stringify(text.body),
        text.coverAlt,
        input.categoryId,
        input.authorId,
        input.status,
        input.publishAt ? new Date(input.publishAt).toISOString() : null,
        cover,
        Boolean(input.toc),
        input.relatedService || null,
        input.relatedPosts,
        input.updatedOn?.trim() || null,
        cover !== cur.cover_url,
      ],
    );
    return { ok: true as const, version: rows[0].version };
  });
}

/** Both languages of a category or an author, written the same way for create and save. */
async function writeTexts(c: PoolClient, table: "blog_category_translations" | "author_translations", id: number, texts: Record<Lang, string[]>) {
  const sql =
    table === "blog_category_translations"
      ? `insert into blog_category_translations (category_id, lang, name, description) values ($1, $2, $3, $4)
         on conflict (category_id, lang) do update set name = excluded.name, description = excluded.description`
      : `insert into author_translations (author_id, lang, name, job_title, bio) values ($1, $2, $3, $4, $5)
         on conflict (author_id, lang) do update set name = excluded.name, job_title = excluded.job_title, bio = excluded.bio`;
  for (const lang of LANGS) await c.query(sql, [id, lang, ...texts[lang]]);
}

const categoryTexts = (i: CategoryInput): Record<Lang, string[]> => ({
  ar: [i.t.ar.name.trim(), i.t.ar.description.trim()],
  en: [i.t.en.name.trim(), i.t.en.description.trim()],
});
const authorTexts = (i: AuthorInput): Record<Lang, string[]> => ({
  ar: [i.t.ar.name.trim(), i.t.ar.jobTitle.trim(), i.t.ar.bio.trim()],
  en: [i.t.en.name.trim(), i.t.en.jobTitle.trim(), i.t.en.bio.trim()],
});

export async function createCategory(input: CategoryInput, services: string[]): Promise<BlogResult<{ id: number }>> {
  const slug = input.slug.trim();
  const errors = validateCategory({ ...input, slug }, services);
  if (Object.keys(errors).length) return refuse(errors);
  try {
    return await tx(async (c) => {
      const taken = await c.query("select 1 from blog_categories where slug = $1", [slug]);
      if (taken.rowCount || (await pathUsed(c, categoryKey(slug)))) return { ok: false as const, error: TAKEN, field: "slug" };
      const { rows } = await c.query<{ id: number }>("insert into blog_categories (slug, service, position) values ($1, $2, $3) returning id", [slug, input.service || null, input.position]);
      await writeTexts(c, "blog_category_translations", rows[0].id, categoryTexts(input));
      return { ok: true as const, id: rows[0].id };
    }, true);
  } catch (err) {
    if (isTaken(err)) return { ok: false, error: TAKEN, field: "slug" };
    throw err;
  }
}

/** Save a category. Its address never changes: whatever slug comes in, the stored one stays. */
export async function saveCategory(input: CategoryInput, services: string[]): Promise<BlogResult<{ id: number }>> {
  const id = input.id;
  if (!id) return { ok: false, error: "This category does not exist." };
  return tx(async (c) => {
    const cur = await c.query<{ slug: string }>("select slug from blog_categories where id = $1 for update", [id]);
    if (!cur.rows[0]) return { ok: false as const, error: "This category does not exist." };
    const errors = validateCategory({ ...input, slug: cur.rows[0].slug }, services);
    if (Object.keys(errors).length) return refuse(errors);
    await c.query("update blog_categories set service = $2, position = $3, updated_at = clock_timestamp() where id = $1", [id, input.service || null, input.position]);
    await writeTexts(c, "blog_category_translations", id, categoryTexts(input));
    return { ok: true as const, id };
  });
}

export async function createAuthor(input: AuthorInput): Promise<BlogResult<{ id: number }>> {
  const slug = input.slug.trim();
  const errors = validateAuthor({ ...input, slug });
  if (Object.keys(errors).length) return refuse(errors);
  try {
    return await tx(async (c) => {
      const taken = await c.query("select 1 from authors where slug = $1", [slug]);
      if (taken.rowCount || (await pathUsed(c, authorKey(slug)))) return { ok: false as const, error: TAKEN, field: "slug" };
      const { rows } = await c.query<{ id: number }>("insert into authors (slug, photo_url) values ($1, $2) returning id", [slug, input.photo || null]);
      await writeTexts(c, "author_translations", rows[0].id, authorTexts(input));
      return { ok: true as const, id: rows[0].id };
    }, true);
  } catch (err) {
    if (isTaken(err)) return { ok: false, error: TAKEN, field: "slug" };
    throw err;
  }
}

/** Save an author. Its address never changes: whatever slug comes in, the stored one stays. */
export async function saveAuthor(input: AuthorInput): Promise<BlogResult<{ id: number }>> {
  const id = input.id;
  if (!id) return { ok: false, error: "This author does not exist." };
  return tx(async (c) => {
    const cur = await c.query<{ slug: string }>("select slug from authors where id = $1 for update", [id]);
    if (!cur.rows[0]) return { ok: false as const, error: "This author does not exist." };
    const errors = validateAuthor({ ...input, slug: cur.rows[0].slug });
    if (Object.keys(errors).length) return refuse(errors);
    await c.query("update authors set photo_url = $2, updated_at = clock_timestamp() where id = $1", [id, input.photo || null]);
    await writeTexts(c, "author_translations", id, authorTexts(input));
    return { ok: true as const, id };
  });
}
