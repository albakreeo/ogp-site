// The Arabic and English articles in the database (lib/blog/store.ts), each with settings of its own, on a local
// PGlite database: the upgrade of today's tables (twice, and twice at once), every rule that keeps one language from
// changing the other, and the version of the site before the split still working on the upgraded database.
import assert from "node:assert/strict";
import { execFile } from "node:child_process";
import fs from "node:fs";
import { register } from "node:module";
import { createServer } from "node:net";
import { after, before, test } from "node:test";
import { promisify } from "node:util";
import { PGlite } from "@electric-sql/pglite";
import { PGLiteSocketServer } from "@electric-sql/pglite-socket";
import { oldCreate, oldLoad, oldSave } from "./fixtures/blog-store-2026-12-23.mjs";

register("./tsx-hooks.mjs", import.meta.url);

const freePort = () =>
  new Promise((resolve) => {
    const s = createServer().listen(0, () => {
      const { port } = s.address();
      s.close(() => resolve(port));
    });
  });
const migration = (f) => fs.readFileSync(new URL(`../db/migrations/${f}`, import.meta.url), "utf8");
/** The tables as the version before the split left them. */
const BEFORE = ["2026-12-20-pages.sql", "2026-12-20-blog.sql", "2026-12-21-visits.sql", "2026-12-22-page-og.sql", "2026-12-23-page-content.sql"];

const IMG = "https://abc123.public.blob.vercel-storage.com/blog/covers/c.png";
const IMG2 = "https://abc123.public.blob.vercel-storage.com/blog/covers/d.png";
const doc = (text) => ({ type: "doc", content: [{ type: "paragraph", content: [{ type: "text", text }] }] });
const EMPTY = { type: "doc", content: [] };

const servers = [];
async function startDb() {
  const db = await PGlite.create();
  const port = await freePort();
  const server = new PGLiteSocketServer({ db, port, host: "127.0.0.1", maxConnections: 20 });
  await server.start();
  servers.push({ db, server });
  return { db, url: `postgresql://postgres:postgres@127.0.0.1:${port}/postgres` };
}

/** Opens the database the way a server of the site does on its first request (lib/db.ts), in a process of its own. */
const firstUse = (url) =>
  promisify(execFile)(
    process.execPath,
    [
      "--input-type=module",
      "-e",
      `import { register } from "node:module";
       register(${JSON.stringify(new URL("./tsx-hooks.mjs", import.meta.url).href)});
       const { db } = await import(${JSON.stringify(new URL("../lib/db.ts", import.meta.url).href)});
       const { loadBlog } = await import(${JSON.stringify(new URL("../lib/blog/store.ts", import.meta.url).href)});
       const pool = await db();
       const blog = await loadBlog(pool);
       await pool.end();
       console.log(blog.posts.length);`,
    ],
    { env: { ...process.env, DATABASE_URL: url, POSTGRES_URL: "" }, timeout: 60_000 },
  ).then((r) => Number(r.stdout.trim().split("\n").pop()));

let sql, store, pool;
const one = async (q, v) => (await sql.query(q, v)).rows;

/** Every row and column the version before the split knew, as text. */
const oldRows = async () => {
  const posts = await one("select id, slug, category_id, author_id, status, publish_at, cover_url, toc, related_service, related_posts, updated_on::text as d, created_at, updated_at::text as u from posts order by id");
  const texts = await one("select post_id, lang, title, lead, summary, body, cover_alt, content_updated_at::text as c from post_translations order by post_id, lang");
  return JSON.stringify({ posts, texts });
};
const load = async () => (await store.loadBlog(pool)).posts;
const article = async (slug, lang) => (await load()).find((p) => p.slug === slug && p.lang === lang);
/** An article as the editor sends it back, with changes. */
const input = (p, over = {}) => ({
  id: p.id,
  lang: p.lang,
  version: p.version,
  status: p.status,
  publishAt: p.publishAt ?? "",
  categoryId: p.categoryId,
  authorId: p.authorId,
  toc: p.toc,
  relatedService: p.relatedService,
  relatedPosts: p.relatedPosts,
  cover: p.cover,
  updatedOn: p.updatedOn ?? "",
  title: p.title,
  lead: p.lead,
  summary: p.summary,
  body: p.body,
  coverAlt: p.coverAlt,
  ...over,
});
const save = async (p, over, force) => store.savePost(input(p, over), ["seo", "paid-ads"], force);

before(async () => {
  const { db, url } = await startDb();
  sql = db;
  process.env.DATABASE_URL = url;
  process.env.POSTGRES_URL = "";
  await sql.exec("create table site_settings (key text primary key, value text not null, updated_at timestamptz not null default now()); insert into site_settings (key, value) values ('blog.imported', '1');");
  for (const f of BEFORE) await sql.exec(migration(f));
  await sql.exec("insert into blog_categories (slug, position) values ('ads', 0), ('seo', 1); insert into authors (slug) values ('omar'), ('sara');");
  await sql.exec("insert into blog_category_translations values (1, 'ar', 'إعلانات', ''), (1, 'en', 'Ads', ''), (2, 'ar', 'سيو', ''), (2, 'en', 'SEO', '');");
  const post = async (slug, status, at, cover, related) => {
    const { rows } = await sql.query(
      `insert into posts (slug, category_id, author_id, status, publish_at, cover_url, toc, related_service, related_posts, updated_on, created_at, updated_at)
       values ($1, 1, 1, $2, $3, $4, true, 'seo', $5, null, '2026-12-01T08:00:00Z', '2026-12-10T08:00:00.123456Z') returning id`,
      [slug, status, at, cover, related],
    );
    for (const [lang, w] of [["ar", "عربي"], ["en", "English"]]) {
      await sql.query("insert into post_translations (post_id, lang, title, lead, summary, body, cover_alt, content_updated_at) values ($1, $2, $3, $4, $5, $6::jsonb, $7, $8)", [
        rows[0].id, lang, `${w} ${slug}`, `${w} lead`, `${w} point`, JSON.stringify(doc(`${w} text`)), cover ? `${w} alt` : "", lang === "ar" ? "2026-12-05T08:00:00Z" : null,
      ]);
    }
  };
  await post("one", "published", "2026-12-02T08:00:00Z", IMG, [2]);
  await post("two", "published", "2026-12-03T08:00:00Z", null, []);
  await post("three", "draft", null, null, []);
});
after(async () => {
  await pool?.end();
  for (const { db, server } of servers) {
    await server.stop();
    await db.close();
  }
});

test("the upgrade adds empty columns only: twice at once and again later, every row stays as it was", async () => {
  const was = await oldRows();
  assert.deepEqual(await Promise.all([firstUse(process.env.DATABASE_URL), firstUse(process.env.DATABASE_URL)]), [6, 6], "two servers at once");
  assert.equal(await firstUse(process.env.DATABASE_URL), 6, "and once more");
  assert.equal(await oldRows(), was);
  const cols = await one("select column_name, is_nullable, column_default from information_schema.columns where table_name = 'post_translations' order by ordinal_position");
  const added = cols.slice(cols.findIndex((c) => c.column_name === "content_updated_at") + 1);
  assert.equal(added.length, 10);
  assert.ok(added.every((c) => c.is_nullable === "YES" && c.column_default === null), JSON.stringify(added));
  assert.equal((await one("select count(*)::int as n from post_translations where saved_at is not null or status is not null"))[0].n, 0, "nothing is copied");
  const checks = await one("select conname from pg_constraint where conrelid = 'post_translations'::regclass and contype in ('c', 'f')");
  assert.equal(checks.length, 5, `running it again adds no second constraint: ${checks.map((c) => c.conname)}`);

  store = await import("../lib/blog/store.ts");
  pool = await (await import("../lib/db.ts")).db();
});

test("after the upgrade every post is two articles, each with the settings and dates the post had", async () => {
  const posts = await load();
  assert.deepEqual(posts.map((p) => `${p.slug} ${p.lang}`), ["two ar", "two en", "one ar", "one en", "three ar", "three en"], "in blog order");
  for (const lang of ["ar", "en"]) {
    const p = await article("one", lang);
    const w = lang === "ar" ? "عربي" : "English";
    assert.deepEqual(
      { ...p, version: undefined },
      {
        id: 1, lang, slug: "one", categoryId: 1, authorId: 1, status: "published", publishAt: "2026-12-02T08:00:00.000Z", createdAt: "2026-12-01T08:00:00.000Z",
        updatedAt: "2026-12-10T08:00:00.123Z", updatedOn: null, contentAt: lang === "ar" ? "2026-12-05T08:00:00.000Z" : "2026-12-10T08:00:00.123Z",
        cover: IMG, toc: true, relatedService: "seo", relatedPosts: [2], title: `${w} one`, lead: `${w} lead`, summary: `${w} point`, body: doc(`${w} text`), coverAlt: `${w} alt`, version: undefined,
      },
    );
  }
});

test("a save, an unpublish and a conflict in one language leave the other article exactly as it was", async () => {
  const en = await article("one", "en");
  const ar = await article("one", "ar");
  const res = await save(ar, {
    status: "draft", publishAt: "2026-12-04T08:00:00.000Z", categoryId: 2, authorId: 2, toc: false, relatedService: "paid-ads", relatedPosts: [3], cover: IMG2, updatedOn: "2026-12-06", title: "عنوان جديد", coverAlt: "غلاف جديد",
  });
  assert.equal(res.ok, true, JSON.stringify(res));
  const now = await article("one", "ar");
  assert.deepEqual(
    [now.status, now.publishAt, now.categoryId, now.authorId, now.toc, now.relatedService, now.relatedPosts, now.cover, now.updatedOn, now.title],
    ["draft", "2026-12-04T08:00:00.000Z", 2, 2, false, "paid-ads", [3], IMG2, "2026-12-06", "عنوان جديد"],
  );
  assert.equal(now.version, res.version);
  assert.deepEqual(await article("one", "en"), en, "the English article: same state, settings, dates and version");

  // the English editor was open since before the Arabic save: no conflict there
  const enSaved = await save(en, { toc: false });
  assert.equal(enSaved.ok, true, JSON.stringify(enSaved));
  // an editor of the Arabic article opened before its save gets one, and changes nothing
  const late = await save(ar, { title: "قديم" });
  assert.equal(late.ok, false);
  assert.equal(late.conflict, true);
  assert.equal((await article("one", "ar")).title, "عنوان جديد");
  assert.equal((await save(ar, { title: "بالقوة", coverAlt: "غلاف" }, true)).ok, true, "save anyway");
});

test("the text date moves with the article's own text or cover only", async () => {
  const date = async (lang) => (await article("two", lang)).contentAt;
  const [ar0, en0] = [await date("ar"), await date("en")];
  assert.equal((await save(await article("two", "ar"), { categoryId: 2, status: "published" })).ok, true);
  assert.equal(await date("ar"), ar0, "settings only: the date stays");
  assert.equal((await save(await article("two", "en"), {})).ok, true);
  assert.equal(await date("en"), en0, "a date from before the column stays the post's last save");
  assert.equal((await save(await article("two", "en"), { cover: IMG, coverAlt: "Alt" })).ok, true);
  assert.notEqual(await date("en"), en0, "a new cover");
  assert.equal(await date("ar"), ar0);
  assert.equal((await article("two", "ar")).cover, null, "the Arabic article has no cover of its own");
});

test("the same slug once in Arabic and once in English; an article in one language only", async () => {
  const make = (slug, lang, categoryId = null) => store.createPost({ slug, lang, categoryId });
  const a = await make("solo", "ar", 1);
  assert.equal(a.ok, true, JSON.stringify(a));
  const p = await article("solo", "ar");
  assert.deepEqual([p.status, p.categoryId, p.title, p.body, p.publishAt], ["draft", 1, "", EMPTY, null]);
  assert.equal(await article("solo", "en"), undefined, "no English article");
  assert.equal((await save({ ...p, lang: "en" }, {})).ok, false, "and none can be saved");
  const again = await make("solo", "ar");
  assert.deepEqual([again.ok, again.field], [false, "slug"], "taken in Arabic");
  assert.deepEqual(Object.keys((await make("solo", "fr")).ok ? {} : { refused: 1 }), ["refused"], "a language it does not know");

  assert.equal((await save(p, { status: "published", publishAt: "2026-12-07T08:00:00.000Z", title: "وحيد", lead: "مقدمة", body: doc("نص") })).ok, true, "published without an English one");
  const b = await make("solo", "en", 2);
  assert.deepEqual(b, { ok: true, id: a.id }, "free in English: the same address, another article");
  assert.deepEqual([(await article("solo", "en")).status, (await article("solo", "en")).categoryId], ["draft", 2]);
  assert.deepEqual([(await article("solo", "ar")).status, (await article("solo", "ar")).categoryId], ["published", 1]);
  assert.equal((await make("solo", "en")).ok, false, "now taken in English too");
  assert.equal((await make("one", "ar")).ok, false, "an imported post has both");

  // two people at once: one of them gets the address
  const race = await Promise.all([make("race", "en"), make("race", "en"), make("race", "ar")]);
  assert.deepEqual(race.map((r) => r.ok).sort(), [false, true, true]);
  assert.equal(race[2].ok, true);
});

test("a related post must exist in the article's own language", async () => {
  await store.createPost({ slug: "english-only", lang: "en", categoryId: null });
  const { id } = await article("english-only", "en");
  assert.equal((await save(await article("two", "en"), { relatedPosts: [id] })).ok, true);
  const res = await save(await article("two", "ar"), { relatedPosts: [id] });
  assert.deepEqual([res.ok, res.field], [false, "relatedPosts"]);
});

test("an address taken by a moved page or a redirect is taken in that language only", async () => {
  await sql.exec(`insert into page_translations (page_key, lang, path) values ('/blog/one', 'ar', '/blog/moved');
    insert into redirects (from_path, to_path) values ('/en/blog/old-en', '/en/blog');`);
  assert.equal((await store.createPost({ slug: "moved", lang: "ar", categoryId: null })).ok, false, "the Arabic article 'one' lives there");
  assert.equal((await store.createPost({ slug: "moved", lang: "en", categoryId: null })).ok, true);
  assert.equal((await store.createPost({ slug: "old-en", lang: "en", categoryId: null })).ok, false, "a redirect from the English address");
  assert.equal((await store.createPost({ slug: "old-en", lang: "ar", categoryId: null })).ok, true);

  // changing a URL in /admin/pages follows the same rule
  const pages = await import("../lib/pages/store.ts");
  const move = (lang, path) => pages.saveTranslation({ key: "/blog/two", lang, values: { ...pages.emptyTranslation("/blog/two", lang), path }, version: "", force: true, allKeys: [] });
  const refused = await move("ar", "/blog/solo");
  assert.deepEqual([refused.ok, refused.field], [false, "path"]);
  assert.equal((await move("ar", "/blog/english-only")).ok, true, "no Arabic article has this address");
});

test("the pages, sitemap and llms.txt lists: an article counts in its own language and only while it is live", async () => {
  const { allEffective, effectivePages, pageDefaults, pageKeys, livePublicPaths } = await import("../lib/pages/registry.ts");
  const { loadSiteData } = await import("../lib/pages/store.ts");
  const data = await loadSiteData();
  const articles = (all) => effectivePages(data, all).filter((e) => e.type === "article").map((e) => e.url);
  assert.deepEqual(articles(false), ["/blog/solo", "/blog/english-only", "/en/blog/two", "/blog/moved", "/en/blog/one"], "live ones, newest first (the Arabic 'two' and 'one' live at their new URLs)");
  assert.ok(articles(true).includes("/en/blog/solo"), "the admin lists drafts too");
  assert.ok(!articles(true).includes("/en/blog/old-en"), "but not an article that does not exist");
  assert.equal(pageDefaults("en", "/blog/old-en", data.blog), null);
  assert.ok(pageKeys(data, "ar", true).includes("/blog/old-en") && !pageKeys(data, "en", true).includes("/blog/old-en"));
  assert.ok(!livePublicPaths(data).has("/blog/moved-nowhere") && livePublicPaths(data).has("/blog/moved"));
  assert.ok(allEffective(data).filter((p) => p.type === "article").every((p) => (p.ar === null) !== (p.en === null)), "no article is paired with the other language");
  assert.ok(allEffective(data).filter((p) => p.type !== "article").every((p) => p.ar && p.en), "every other page is");

  const { blogMetadata, homePosts } = await import("../lib/site/blog-pages.tsx");
  assert.deepEqual(homePosts("ar", data, 9).map((p) => p.key), ["/blog/solo", "/blog/two", "/blog/one"]);
  assert.deepEqual(homePosts("en", data, 9).map((p) => p.key), ["/blog/two", "/blog/one"]);
  const m = await blogMetadata("ar", "/blog/solo");
  assert.equal(m.title, "وحيد | OGP");
  assert.equal(m.alternates.canonical, "/blog/solo");
  assert.equal(m.alternates.languages, undefined);
  assert.deepEqual(await blogMetadata("en", "/blog/solo"), {}, "a draft in English");
});

test("the schema type picked for an article is its own; one picked for both languages before stays until then", async () => {
  const { loadSiteData, setSchemaType } = await import("../lib/pages/store.ts");
  const { effective } = await import("../lib/pages/rules.ts");
  const { pageDefaults } = await import("../lib/pages/registry.ts");
  const types = async (key) => {
    const data = await loadSiteData();
    return ["ar", "en"].map((l) => effective(pageDefaults(l, key, data.blog), data).schemaType);
  };
  await sql.query("insert into pages (key, type, schema_type) values ('/blog/two', 'article', 'none')");
  assert.deepEqual(await types("/blog/two"), ["none", "none"], "as picked before the split");
  await setSchemaType("/blog/two", "en", "article", "auto");
  assert.deepEqual(await types("/blog/two"), ["none", null], "the English article is automatic again, the Arabic one as it was");
  await setSchemaType("/blog/two", "ar", "article", "Article");
  assert.deepEqual(await types("/blog/two"), ["Article", null]);
  await setSchemaType("/services/seo", "en", "service", "Article");
  assert.deepEqual(await types("/services/seo"), ["Article", "Article"], "any other page: both languages");
  await setSchemaType("/services/seo", "ar", "service", "auto");
  assert.deepEqual(await types("/services/seo"), [null, null]);
});

test("the version before the split still works on the upgraded database: it shows the existing posts and hides new one-language articles", async () => {
  await sql.exec(migration("2026-12-20-blog.sql")); // what it runs on its first use
  const old = await oldLoad(sql);
  const of = (slug) => old.find((p) => p.slug === slug);
  for (const [slug, ar, en] of [["one", "بالقوة", "English one"], ["two", "عربي two", "English two"]]) {
    assert.equal(of(slug).live, true, slug);
    assert.deepEqual([of(slug).ar.title, of(slug).en.title], [ar, en], "with the texts as last edited in either version");
  }
  assert.equal(of("one").category_id, 1, "and the settings from before the split");
  for (const slug of ["solo", "race", "english-only", "moved", "old-en"]) assert.equal(of(slug).live, false, `${slug}: a draft there, never an empty page`);
});

test("what the version before the split saves is seen by the new one: the last save wins, in either order", async () => {
  // it edits a post whose articles were saved on their own (a rollback, or an editor open in the old version during a deploy)
  const texts = { ar: ["قديم", "مقدمة", "", doc("نص"), ""], en: ["Old editor", "Lead", "", doc("Text"), ""] };
  const version = await oldSave(sql, 1, { categoryId: 2, authorId: null, status: "published", publishAt: "2026-12-09T08:00:00Z", cover: null, toc: true, relatedService: null, relatedPosts: [], updatedOn: null }, texts);
  for (const lang of ["ar", "en"]) {
    const p = await article("one", lang);
    assert.deepEqual([p.status, p.publishAt, p.categoryId, p.authorId, p.cover, p.toc, p.title, p.version], ["published", "2026-12-09T08:00:00.000Z", 2, null, null, true, texts[lang][0], version], lang);
  }
  const en = await article("one", "en");
  assert.equal((await save(await article("one", "ar"), { status: "draft" })).ok, true);
  assert.equal((await article("one", "ar")).status, "draft", "saved here afterwards: its own settings again");
  assert.deepEqual(await article("one", "en"), en);

  await oldCreate(sql, "from-old", 1);
  assert.deepEqual((await load()).filter((p) => p.slug === "from-old").map((p) => [p.lang, p.status, p.categoryId]), [["ar", "draft", 1], ["en", "draft", 1]]);
});

test("an empty database: the first use imports the articles of the code as before, shared settings and no own ones", async () => {
  const { db, url } = await startDb();
  assert.deepEqual(await Promise.all([firstUse(url), firstUse(url)]), [12, 12], "six articles in two languages, imported once");
  const posts = (await db.query("select id, slug, status from posts order by id")).rows;
  assert.deepEqual(posts.map((p) => p.id), [1, 2, 3, 4, 5, 6]);
  assert.ok(posts.every((p) => p.status === "published"));
  assert.deepEqual((await db.query("select lang, count(*)::int as n, count(saved_at)::int as own, count(content_updated_at)::int as dated from post_translations group by lang order by lang")).rows, [
    { lang: "ar", n: 6, own: 0, dated: 0 },
    { lang: "en", n: 6, own: 0, dated: 0 },
  ]);
  assert.equal((await oldLoad(db)).filter((p) => p.live && p.ar.title && p.en.title).length, 6, "the version before the split shows them too");
});
