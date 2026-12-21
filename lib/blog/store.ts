// Database access for the blog: one read for the public pages, and the writes behind /admin/blog.
// Every write runs in a transaction; nothing is ever deleted (a post is taken down by making it a draft). Server only.
import type { Pool, PoolClient } from "pg";
import { db } from "../db";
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
  slug: string;
  category_id: number | null;
  author_id: number | null;
  status: PostStatus;
  publish_at: Date | null;
  cover_url: string | null;
  toc: boolean;
  related_service: string | null;
  related_posts: number[];
  created_at: Date;
  updated_at: Date;
  /** YYYY-MM-DD (read as text: pg would turn a date into a local-midnight Date). */
  updated_on: string | null;
  version: string;
};

/** Everything the public pages and the admin lists read, in six small queries. A database error is thrown on purpose. */
export async function loadBlog(pool: Pool): Promise<BlogData> {
  // the admin screens may be the first to read: the articles from the code must be in before anything is listed
  await ensureBlogImported(pool);
  const [posts, postTexts, cats, catTexts, authors, authorTexts] = await Promise.all([
    pool.query<PostRow>(
      `select id, slug, category_id, author_id, status, publish_at, cover_url, toc, related_service, related_posts, created_at, updated_at,
         updated_on::text as updated_on, updated_at::text as version from posts order by publish_at desc nulls last, id asc`,
    ),
    pool.query<{ post_id: number; lang: Lang; title: string; lead: string; summary: string; body: unknown; cover_alt: string; content_updated_at: Date | null }>(
      "select post_id, lang, title, lead, summary, body, cover_alt, content_updated_at from post_translations",
    ),
    pool.query<{ id: number; slug: string; service: string | null; position: number; updated_at: Date }>("select id, slug, service, position, updated_at from blog_categories order by position, id"),
    pool.query<{ category_id: number; lang: Lang; name: string; description: string }>("select category_id, lang, name, description from blog_category_translations"),
    pool.query<{ id: number; slug: string; photo_url: string | null; updated_at: Date }>("select id, slug, photo_url, updated_at from authors order by id"),
    pool.query<{ author_id: number; lang: Lang; name: string; job_title: string; bio: string }>("select author_id, lang, name, job_title, bio from author_translations"),
  ]);

  const postText = new Map(postTexts.rows.map((r) => [`${r.post_id}|${r.lang}`, r]));
  const catText = new Map(catTexts.rows.map((r) => [`${r.category_id}|${r.lang}`, r]));
  const authorText = new Map(authorTexts.rows.map((r) => [`${r.author_id}|${r.lang}`, r]));

  const postOf = (r: PostRow): BlogPost => {
    const text = (lang: Lang) => {
      const t = postText.get(`${r.id}|${lang}`);
      // The body was cleaned when it was saved; cleaning it again keeps a hand-edited row from reaching the page.
      return { title: t?.title ?? "", lead: t?.lead ?? "", summary: t?.summary ?? "", body: sanitizeDoc(t?.body).doc, coverAlt: t?.cover_alt ?? "" };
    };
    return {
      id: r.id,
      slug: r.slug,
      categoryId: r.category_id,
      authorId: r.author_id,
      status: r.status,
      publishAt: r.publish_at ? r.publish_at.toISOString() : null,
      createdAt: r.created_at.toISOString(),
      updatedAt: r.updated_at.toISOString(),
      updatedOn: r.updated_on,
      // a row saved before the column existed: the post's last save
      contentAt: {
        ar: (postText.get(`${r.id}|ar`)?.content_updated_at ?? r.updated_at).toISOString(),
        en: (postText.get(`${r.id}|en`)?.content_updated_at ?? r.updated_at).toISOString(),
      },
      cover: r.cover_url,
      toc: r.toc,
      relatedService: r.related_service,
      relatedPosts: r.related_posts ?? [],
      t: { ar: text("ar"), en: text("en") },
      version: r.version,
    };
  };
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
 * Whether `/path` is already in use: the address of a page whose URL was changed in /admin/pages, or the old
 * address of a redirect (in either language), which the proxy would keep sending elsewhere.
 */
async function pathUsed(c: PoolClient, path: string): Promise<boolean> {
  const { rowCount } = await c.query(
    "select 1 from page_translations where path = $1 union all select 1 from redirects where from_path = $1 or from_path = $2",
    [path, `/en${path}`],
  );
  return Boolean(rowCount);
}

const num = (rows: { id: number }[]) => rows.map((r) => r.id);

/** A new draft with both languages empty. The address (slug) never changes afterwards. */
export async function createPost(a: { slug: string; categoryId: number | null }): Promise<BlogResult<{ id: number }>> {
  const slug = a.slug.trim();
  const bad = slugError(slug);
  if (bad) return { ok: false, error: bad, field: "slug" };
  try {
    return await tx(async (c) => {
      const taken = await c.query("select 1 from posts where slug = $1", [slug]);
      if (taken.rowCount || (await pathUsed(c, postKey(slug)))) return { ok: false as const, error: TAKEN, field: "slug" };
      if (a.categoryId !== null) {
        const cat = await c.query("select 1 from blog_categories where id = $1", [a.categoryId]);
        if (!cat.rowCount) return { ok: false as const, error: "This category does not exist.", field: "category" };
      }
      const { rows } = await c.query<{ id: number }>("insert into posts (slug, category_id) values ($1, $2) returning id", [slug, a.categoryId]);
      for (const lang of LANGS) await c.query("insert into post_translations (post_id, lang, body) values ($1, $2, $3::jsonb)", [rows[0].id, lang, EMPTY_BODY]);
      return { ok: true as const, id: rows[0].id };
    }, true);
  } catch (err) {
    if (isTaken(err)) return { ok: false, error: TAKEN, field: "slug" };
    throw err;
  }
}

/**
 * Save a post, both languages. `input.version` is what the editor loaded; another save in between is a conflict
 * unless `force`. `services` is every service slug (for the related-service check). A language's content date
 * (content_updated_at, the post's date in that language) moves only when its title, lead, takeaways, body or cover
 * alt text, or the cover itself, changes; updated_at moves on every save and stays the version for the conflict check.
 */
export async function savePost(input: PostInput, services: string[], force = false): Promise<BlogResult<{ version: string }>> {
  return tx(async (c) => {
    const cur = await c.query<{ version: string; cover_url: string | null }>("select updated_at::text as version, cover_url from posts where id = $1 for update", [input.id]);
    if (!cur.rows[0]) return { ok: false as const, error: "This post no longer exists." };
    if (!force && input.version !== cur.rows[0].version) {
      return { ok: false as const, conflict: true, error: "Someone saved this post after you opened it. Reload to see their changes." };
    }
    const [cats, authors, posts] = await Promise.all([c.query<{ id: number }>("select id from blog_categories"), c.query<{ id: number }>("select id from authors"), c.query<{ id: number }>("select id from posts")]);
    const { errors, t } = validatePost(input, { categories: num(cats.rows), authors: num(authors.rows), posts: num(posts.rows), services });
    if (Object.keys(errors).length) return refuse(errors);

    const { rows } = await c.query<{ version: string }>(
      `update posts set category_id = $2, author_id = $3, status = $4, publish_at = $5, cover_url = $6, toc = $7, related_service = $8,
         related_posts = $9, updated_on = $10::date, updated_at = clock_timestamp() where id = $1 returning updated_at::text as version`,
      [
        input.id,
        input.categoryId,
        input.authorId,
        input.status,
        input.publishAt ? new Date(input.publishAt).toISOString() : null,
        input.cover || null,
        Boolean(input.toc),
        input.relatedService || null,
        input.relatedPosts,
        input.updatedOn?.trim() || null,
      ],
    );
    const coverChanged = (input.cover || null) !== cur.rows[0].cover_url;
    for (const lang of LANGS) {
      // jsonb compares the body by value (key order does not count); a row from before the column keeps the last save as its date
      await c.query(
        `insert into post_translations (post_id, lang, title, lead, summary, body, cover_alt, content_updated_at)
         values ($1, $2, $3, $4, $5, $6::jsonb, $7, clock_timestamp())
         on conflict (post_id, lang) do update set title = excluded.title, lead = excluded.lead, summary = excluded.summary, body = excluded.body,
           cover_alt = excluded.cover_alt,
           content_updated_at = case
             when $8::boolean or (post_translations.title, post_translations.lead, post_translations.summary, post_translations.body, post_translations.cover_alt)
               is distinct from (excluded.title, excluded.lead, excluded.summary, excluded.body, excluded.cover_alt) then clock_timestamp()
             else coalesce(post_translations.content_updated_at, $9::timestamptz) end`,
        [input.id, lang, t[lang].title, t[lang].lead, t[lang].summary, JSON.stringify(t[lang].body), t[lang].coverAlt, coverChanged, cur.rows[0].version],
      );
    }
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
