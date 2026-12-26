// Database access for the editable pages: one read for the public pages, saves with version history,
// redirect bookkeeping and the Redirects screen. Server only.
import type { PoolClient } from "pg";
import { db, isDbConfigured } from "../db";
import { codeBlog, codeSeo } from "../blog/code";
import { ensureBlogImported } from "../blog/import";
import { loadBlog } from "../blog/store";
import { UPDATED } from "./updated";
import { planMove, planRedirect, publicPath, restoredValues } from "./rules";
import type { PageContent } from "./content";
import type { FaqItem, Lang, PageType, SchemaChoice, SiteData, StoredTranslation, StoredValues, TranslationInput } from "./types";

const LANGS: Lang[] = ["ar", "en"];
const KEEP_VERSIONS = 20;
/** Serialises saves that touch URLs and redirects (pg_advisory_xact_lock id). */
const LOCK = 902401;

/** The homepage's title, description and H1 live in site_settings, shared with /admin/seo. */
const HOME_KEYS = (lang: Lang) => ({
  metaTitle: `seo.title.${lang}`,
  metaDescription: `seo.description.${lang}`,
  h1: `content.hero_h1.${lang}`,
});

type Row = {
  page_key: string;
  lang: Lang;
  path: string | null;
  meta_title: string | null;
  meta_description: string | null;
  h1: string | null;
  focus_keyword: string | null;
  noindex: boolean;
  canonical: string | null;
  in_sitemap: boolean;
  breadcrumb: string | null;
  faq_custom: boolean;
  og_title: string | null;
  og_description: string | null;
  og_image: string | null;
  og_image_alt: string | null;
  og_image_width: number | null;
  og_image_height: number | null;
  content: PageContent | null;
  updated_at: Date;
  version: string;
};

const ROW_SQL = `select page_key, lang, path, meta_title, meta_description, h1, focus_keyword, noindex, canonical, in_sitemap,
  breadcrumb, faq_custom, og_title, og_description, og_image, og_image_alt, og_image_width, og_image_height, content,
  updated_at, updated_at::text as version from page_translations`;

export const emptyTranslation = (key: string, lang: Lang): StoredTranslation => ({
  key,
  lang,
  path: null,
  metaTitle: null,
  metaDescription: null,
  h1: null,
  focusKeyword: null,
  noindex: false,
  canonical: null,
  inSitemap: true,
  breadcrumb: null,
  faq: null,
  ogTitle: null,
  ogDescription: null,
  ogImage: null,
  ogImageAlt: null,
  ogImageWidth: null,
  ogImageHeight: null,
  content: null,
  updatedAt: null,
  version: "",
});

function fromRow(r: Row, faqs: FaqItem[] | undefined): StoredTranslation {
  return {
    key: r.page_key,
    lang: r.lang,
    path: r.path,
    metaTitle: r.meta_title,
    metaDescription: r.meta_description,
    h1: r.h1,
    focusKeyword: r.focus_keyword,
    noindex: r.noindex,
    canonical: r.canonical,
    inSitemap: r.in_sitemap,
    breadcrumb: r.breadcrumb,
    faq: r.faq_custom ? (faqs ?? []) : null,
    ogTitle: r.og_title,
    ogDescription: r.og_description,
    ogImage: r.og_image,
    ogImageAlt: r.og_image_alt,
    ogImageWidth: r.og_image_width,
    ogImageHeight: r.og_image_height,
    content: r.content && typeof r.content === "object" && !Array.isArray(r.content) && Object.keys(r.content).length ? r.content : null,
    updatedAt: r.updated_at.toISOString(),
    version: r.version,
  };
}

/** Fold the /admin/seo values into the homepage translations. */
function withHome(t: Record<string, StoredTranslation>, settings: Record<string, string>) {
  for (const lang of LANGS) {
    const k = HOME_KEYS(lang);
    const cur = t[`/|${lang}`] ?? emptyTranslation("/", lang);
    t[`/|${lang}`] = { ...cur, metaTitle: settings[k.metaTitle] || null, metaDescription: settings[k.metaDescription] || null, h1: settings[k.h1] || null };
  }
}

/** When the blog import stores its SEO values (the date the inner pages were last changed in the code). */
const IMPORTED_AT = `${UPDATED.inner}T00:00:00.000Z`;

let codeData: SiteData | undefined;

/**
 * No database: the code defaults, the blog articles from the code, and the SEO values the blog import would
 * store for them (their titles and descriptions differ from what a post's own fields give), so the pages look
 * the same with and without a database.
 */
function codeSiteData(): SiteData {
  codeData ??= {
    translations: Object.fromEntries(
      codeSeo().map((r) => [`${r.key}|${r.lang}`, { ...emptyTranslation(r.key, r.lang), metaTitle: r.metaTitle, metaDescription: r.metaDescription, updatedAt: IMPORTED_AT }]),
    ),
    schemaTypes: {},
    settings: {},
    settingsUpdatedAt: null,
    blog: codeBlog(),
  };
  return codeData;
}

/**
 * Everything the public pages read, in a few small queries. Without a database the code defaults apply.
 * The first read moves the blog articles from the code into the database (once; see lib/blog/import.ts).
 * A database error is thrown on purpose: during a refresh Next.js then keeps serving the last good page
 * instead of quietly showing the defaults.
 */
export async function loadSiteData(): Promise<SiteData> {
  if (!isDbConfigured) return codeSiteData();
  const pool = await db();
  await ensureBlogImported(pool);
  const [rows, faqs, pages, settings, blog] = await Promise.all([
    pool.query<Row>(ROW_SQL),
    pool.query<{ page_key: string; lang: Lang; question: string; answer: string }>("select page_key, lang, question, answer from faqs order by page_key, lang, position"),
    pool.query<{ key: string; schema_type: string }>("select key, schema_type from pages where schema_type is not null"),
    // visits.* is the visit counter's own row (lib/visits-store.ts) and files.* are robots.txt and llms.txt
    // (lib/files.ts, read by their own routes): not page text, and they must not move the homepage lastmod
    pool.query<{ key: string; value: string; updated_at: Date }>("select key, value, updated_at from site_settings where key not like 'visits.%' and key not like 'files.%'"),
    loadBlog(pool),
  ]);
  const byPage = new Map<string, FaqItem[]>();
  for (const f of faqs.rows) {
    const id = `${f.page_key}|${f.lang}`;
    byPage.set(id, [...(byPage.get(id) ?? []), { q: f.question, a: f.answer }]);
  }
  const translations: Record<string, StoredTranslation> = {};
  for (const r of rows.rows) translations[`${r.page_key}|${r.lang}`] = fromRow(r, byPage.get(`${r.page_key}|${r.lang}`));
  const s = Object.fromEntries(settings.rows.map((r) => [r.key, r.value]));
  withHome(translations, s);
  // the blog's own bookkeeping ("blog.imported") and the sitemap rules (/admin/files) are no edit of the homepage
  const latest = settings.rows.filter((r) => !r.key.startsWith("blog.") && !r.key.startsWith("sitemap.")).reduce<Date | null>((m, r) => (!m || r.updated_at > m ? r.updated_at : m), null);
  return {
    translations,
    schemaTypes: Object.fromEntries(pages.rows.map((p) => [p.key, p.schema_type])),
    settings: s,
    settingsUpdatedAt: latest ? latest.toISOString() : null,
    blog,
  };
}

async function readOne(c: PoolClient, key: string, lang: Lang): Promise<StoredTranslation> {
  const { rows } = await c.query<Row>(`${ROW_SQL} where page_key = $1 and lang = $2 for update`, [key, lang]);
  const faqs = await c.query<{ question: string; answer: string }>("select question, answer from faqs where page_key = $1 and lang = $2 order by position", [key, lang]);
  const t = rows[0] ? fromRow(rows[0], faqs.rows.map((f) => ({ q: f.question, a: f.answer }))) : emptyTranslation(key, lang);
  if (key === "/") {
    const k = HOME_KEYS(lang);
    const s = await c.query<{ key: string; value: string }>("select key, value from site_settings where key = any($1)", [Object.values(k)]);
    const v = Object.fromEntries(s.rows.map((r) => [r.key, r.value]));
    return { ...t, metaTitle: v[k.metaTitle] || null, metaDescription: v[k.metaDescription] || null, h1: v[k.h1] || null };
  }
  return t;
}

const valuesOf = (t: StoredTranslation): StoredValues => ({
  path: t.path,
  metaTitle: t.metaTitle,
  metaDescription: t.metaDescription,
  h1: t.h1,
  focusKeyword: t.focusKeyword,
  noindex: t.noindex,
  canonical: t.canonical,
  inSitemap: t.inSitemap,
  breadcrumb: t.breadcrumb,
  faq: t.faq,
  ogTitle: t.ogTitle,
  ogDescription: t.ogDescription,
  ogImage: t.ogImage,
  ogImageAlt: t.ogImageAlt,
  ogImageWidth: t.ogImageWidth,
  ogImageHeight: t.ogImageHeight,
  content: t.content,
});

export type SaveResult =
  | { ok: true; version: string; redirect: { from: string; to: string } | null }
  | { ok: false; conflict: true }
  | { ok: false; conflict?: false; error: string; field?: keyof TranslationInput };

async function tx<T>(run: (c: PoolClient) => Promise<T>): Promise<T> {
  const pool = await db();
  const c = await pool.connect();
  try {
    await c.query("begin");
    await c.query("select pg_advisory_xact_lock($1)", [LOCK]);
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

class Refused extends Error {
  constructor(public result: SaveResult) {
    super("refused");
  }
}

/**
 * Save one language of a page. `values` must come from toStored() (null = the code default).
 * `version` is what the editor loaded; another save in between returns { conflict } unless `force`.
 * The previous state goes to page_versions (last 20 kept). A new URL adds a 301 from the old one and
 * points older redirects straight at the new address. `allKeys` is every page key of this language (lib/pages/registry.ts).
 */
export async function saveTranslation(a: { key: string; lang: Lang; values: StoredValues; version: string; force?: boolean; allKeys: string[] }): Promise<SaveResult> {
  const { key, lang, values } = a;
  try {
    return await tx(async (c) => {
      const cur = await readOne(c, key, lang);
      if (!a.force && cur.version !== a.version) throw new Refused({ ok: false, conflict: true });

      await c.query("insert into page_versions (page_key, lang, data) values ($1, $2, $3)", [key, lang, JSON.stringify(valuesOf(cur))]);
      await c.query(
        `delete from page_versions where page_key = $1 and lang = $2 and id not in
           (select id from page_versions where page_key = $1 and lang = $2 order by id desc limit ${KEEP_VERSIONS})`,
        [key, lang],
      );

      let redirect: { from: string; to: string } | null = null;
      const oldUrl = publicPath(lang, cur.path ?? key);
      const newUrl = publicPath(lang, key === "/" ? "/" : (values.path ?? key));
      if (oldUrl !== newUrl) {
        const others = await c.query<{ page_key: string; path: string | null }>("select page_key, path from page_translations where lang = $1 and page_key <> $2", [lang, key]);
        const stored = new Map(others.rows.map((r) => [r.page_key, r.path]));
        // the articles of this language, the categories and authors are read again here: one created since the caller
        // listed the keys (it takes the same lock) must not lose its address
        const blog = await c.query<{ k: string }>(
          `select '/blog/' || p.slug as k from posts p join post_translations t on t.post_id = p.id where t.lang = $1
           union all select '/blog/category/' || slug from blog_categories union all select '/authors/' || slug from authors`,
          [lang],
        );
        const keys = [...new Set([...a.allKeys, ...blog.rows.map((r) => r.k)])];
        const owner = keys.find((k) => k !== key && publicPath(lang, k === "/" ? "/" : (stored.get(k) ?? k)) === newUrl);
        if (owner) throw new Refused({ ok: false, error: `${newUrl} is already the address of another page (${owner}).`, field: "path" });
        const existing = await c.query<{ from_path: string; to_path: string }>("select from_path, to_path from redirects");
        const plan = planMove(existing.rows.map((r) => ({ from: r.from_path, to: r.to_path })), oldUrl, newUrl);
        if (plan.deleteFrom.length) await c.query("delete from redirects where from_path = any($1)", [plan.deleteFrom]);
        for (const r of plan.retarget) await c.query("update redirects set to_path = $2 where from_path = $1", [r.from, r.to]);
        if (plan.insert) {
          await c.query(
            `insert into redirects (from_path, to_path, status, auto) values ($1, $2, 301, true)
             on conflict (from_path) do update set to_path = excluded.to_path, status = 301, auto = true`,
            [plan.insert.from, plan.insert.to],
          );
          redirect = plan.insert;
        }
      }

      const home = key === "/";
      const { rows } = await c.query<{ version: string }>(
        `insert into page_translations (page_key, lang, path, meta_title, meta_description, h1, focus_keyword, noindex, canonical, in_sitemap, breadcrumb, faq_custom,
           og_title, og_description, og_image, og_image_alt, og_image_width, og_image_height, content, updated_at)
         values ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, $19::jsonb, now())
         on conflict (page_key, lang) do update set path = excluded.path, meta_title = excluded.meta_title, meta_description = excluded.meta_description,
           h1 = excluded.h1, focus_keyword = excluded.focus_keyword, noindex = excluded.noindex, canonical = excluded.canonical,
           in_sitemap = excluded.in_sitemap, breadcrumb = excluded.breadcrumb, faq_custom = excluded.faq_custom,
           og_title = excluded.og_title, og_description = excluded.og_description, og_image = excluded.og_image, og_image_alt = excluded.og_image_alt,
           og_image_width = excluded.og_image_width, og_image_height = excluded.og_image_height, content = excluded.content, updated_at = now()
         returning updated_at::text as version`,
        [
          key,
          lang,
          home ? null : values.path,
          home ? null : values.metaTitle,
          home ? null : values.metaDescription,
          home ? null : values.h1,
          values.focusKeyword,
          values.noindex,
          values.canonical,
          values.inSitemap,
          values.breadcrumb,
          values.faq !== null,
          values.ogTitle,
          values.ogDescription,
          values.ogImage,
          values.ogImage ? values.ogImageAlt : null,
          values.ogImage ? values.ogImageWidth : null,
          values.ogImage ? values.ogImageHeight : null,
          values.content && Object.keys(values.content).length ? JSON.stringify(values.content) : null,
        ],
      );
      await c.query("delete from faqs where page_key = $1 and lang = $2", [key, lang]);
      for (const [n, f] of (values.faq ?? []).entries()) {
        await c.query("insert into faqs (page_key, lang, position, question, answer) values ($1, $2, $3, $4, $5)", [key, lang, n, f.q, f.a]);
      }
      if (home) {
        const k = HOME_KEYS(lang);
        for (const [field, setting] of Object.entries(k) as [keyof typeof k, string][]) {
          const v = values[field];
          if (v) {
            await c.query(
              `insert into site_settings (key, value) values ($1, $2)
               on conflict (key) do update set value = excluded.value, updated_at = now()`,
              [setting, v],
            );
          } else {
            await c.query("delete from site_settings where key = $1", [setting]);
          }
        }
      }
      return { ok: true as const, version: rows[0].version, redirect };
    });
  } catch (err) {
    if (err instanceof Refused) return err.result;
    throw err;
  }
}

export type Version = { id: number; key: string; lang: Lang; createdAt: string; values: StoredValues };

/** Saved states of one language, newest first (the state before each save). */
export async function listVersions(key: string, lang: Lang): Promise<Version[]> {
  if (!isDbConfigured) return [];
  const pool = await db();
  const { rows } = await pool.query<{ id: string; created_at: Date; data: Partial<StoredValues> }>(
    "select id, created_at, data from page_versions where page_key = $1 and lang = $2 order by id desc limit $3",
    [key, lang, KEEP_VERSIONS],
  );
  return rows.map((r) => ({ id: Number(r.id), key, lang, createdAt: r.created_at.toISOString(), values: restoredValues(r.data) }));
}

/**
 * Put a saved state back. It goes through saveTranslation, so the state it replaces is kept and URLs get redirects.
 * `allKeys` gives every page key of a language.
 */
export async function restoreVersion(id: number, allKeys: (lang: Lang) => string[]): Promise<SaveResult & { key?: string; lang?: Lang }> {
  const pool = await db();
  const { rows } = await pool.query<{ page_key: string; lang: Lang; data: Partial<StoredValues> }>("select page_key, lang, data from page_versions where id = $1", [id]);
  if (!rows[0]) return { ok: false, error: "This version no longer exists." };
  const r = rows[0];
  // a version saved before the sharing fields or the page content existed puts them back to the fallbacks and defaults
  const res = await saveTranslation({ key: r.page_key, lang: r.lang, values: restoredValues(r.data), version: "", force: true, allKeys: allKeys(r.lang) });
  return { ...res, key: r.page_key, lang: r.lang };
}

/** The main schema type of a page, both languages ("auto" = the code's default). */
export async function setSchemaType(key: string, lang: Lang, type: PageType, choice: SchemaChoice): Promise<void> {
  const pool = await db();
  // an article is one language's: its choice has a row of its own, "auto" included, so it also overrules a type picked
  // for both languages before articles were split
  const own = type === "article";
  await pool.query(
    `insert into pages (key, type, schema_type, updated_at) values ($1, $2, $3, now())
     on conflict (key) do update set type = excluded.type, schema_type = excluded.schema_type, updated_at = now()`,
    [own ? `${key}|${lang}` : key, type, choice === "auto" && !own ? null : choice],
  );
}

export type RedirectRow = { id: number; from: string; to: string; status: number; auto: boolean; createdAt: string };

export async function listRedirects(): Promise<RedirectRow[]> {
  if (!isDbConfigured) return [];
  const pool = await db();
  const { rows } = await pool.query<{ id: number; from_path: string; to_path: string; status: number; auto: boolean; created_at: Date }>(
    "select id, from_path, to_path, status, auto, created_at from redirects order by created_at desc, id desc",
  );
  return rows.map((r) => ({ id: r.id, from: r.from_path, to: r.to_path, status: r.status, auto: r.auto, createdAt: r.created_at.toISOString() }));
}

/** Add (or change) a 301. `live` is every live public path, so a live page cannot be redirected away. */
export async function addRedirect(from: string, to: string, live: Set<string>): Promise<{ ok: true; from: string; to: string } | { ok: false; error: string }> {
  return tx(async (c) => {
    const existing = await c.query<{ from_path: string; to_path: string }>("select from_path, to_path from redirects");
    const plan = planRedirect(
      from,
      to,
      existing.rows.map((r) => ({ from: r.from_path, to: r.to_path })),
      live,
    );
    if ("error" in plan) return { ok: false as const, error: plan.error };
    await c.query(
      `insert into redirects (from_path, to_path, status, auto) values ($1, $2, 301, false)
       on conflict (from_path) do update set to_path = excluded.to_path, status = 301, auto = false`,
      [plan.from, plan.to],
    );
    for (const r of plan.retarget) await c.query("update redirects set to_path = $2 where from_path = $1", [r.from, r.to]);
    return { ok: true as const, from: plan.from, to: plan.to };
  });
}

export async function deleteRedirect(id: number): Promise<void> {
  const pool = await db();
  await pool.query("delete from redirects where id = $1", [id]);
}
