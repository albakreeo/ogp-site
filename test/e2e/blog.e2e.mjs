// End-to-end check of the blog in the admin (/admin/blog) and on the site, on the local stack (PGlite +
// `next start`, see stack.mjs) driven by headless Chromium. Not part of `node --test test/*.test.mjs`.
// Run after `npm run build`:
//   PLAYWRIGHT_CORE=<path to a playwright-core package> CHROMIUM=<chrome-headless-shell binary> node --test test/e2e/blog.e2e.mjs
// The stack shortens the pages' refresh time (BLOG_REVALIDATE_S) so a scheduled post shows up in seconds.
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test as nodeTest } from "node:test";
import { readPage } from "../site.mjs";
import { ADMIN, startStack } from "./stack.mjs";

const { chromium } = await import(`${process.env.PLAYWRIGHT_CORE}/index.mjs`);
const baseline = JSON.parse(fs.readFileSync(new URL("../baseline.json", import.meta.url), "utf8"));
const BLOG_PATHS = Object.keys(baseline.pages).filter((p) => /^(\/en)?\/blog(\/|$)/.test(p));
const IMG = "https://e2etest.public.blob.vercel-storage.com/blog/roas-chart-x1.png";
const UPLOAD_OFF = "Image upload is off: connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN)";

let stack, browser, ctx, page, postId;
before(async () => {
  stack = await startStack();
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  ctx = await browser.newContext({ httpCredentials: ADMIN, viewport: { width: 1440, height: 900 } });
  page = await ctx.newPage();
});
after(async () => {
  await browser?.close();
  await stack?.stop();
});

/** A failing step leaves a screenshot of the browser in E2E_SHOTS (when set). */
const test = (name, fn) =>
  nodeTest(name, async (t) => {
    try {
      await fn(t);
    } catch (err) {
      if (process.env.E2E_SHOTS) {
        fs.mkdirSync(process.env.E2E_SHOTS, { recursive: true });
        await page.screenshot({ path: `${process.env.E2E_SHOTS}/blog-${name.replace(/[^a-z0-9]+/gi, "-").slice(0, 60)}.png`, fullPage: true }).catch(() => {});
      }
      throw err;
    }
  });

const get = (p) => fetch(stack.base + p, { redirect: "manual" });
const html = async (p) => (await fetch(stack.base + p)).text();
const target = (res) => {
  const u = new URL(res.headers.get("location"), stack.base);
  return u.pathname + u.search;
};
const sitemap = async () => [...(await html("/sitemap.xml")).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const jsonLd = (h) => [...h.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
const routes = () => new Promise((r) => setTimeout(r, 1200)); // the proxy re-reads its route table every 500 ms here
/** Riyadh wall-clock time `ms` from now, as the date-time picker takes it. */
const riyadh = (ms) => new Date(Date.now() + ms + 3 * 3600e3).toISOString().slice(0, 19);

/** Polls until `check` returns something truthy (pages refresh in the background every couple of seconds here). */
async function until(check, what, ms = 45_000) {
  const end = Date.now() + ms;
  let last;
  while (Date.now() < end) {
    try {
      last = await check();
      if (last) return last;
    } catch (err) {
      last = err;
    }
    await new Promise((r) => setTimeout(r, 700));
  }
  throw new Error(`timed out waiting for ${what} (${last instanceof Error ? last.message : JSON.stringify(last)?.slice(0, 200)})`);
}

const doc = (...content) => ({ type: "doc", content });
const para = (text) => ({ type: "paragraph", content: [{ type: "text", text }] });
const h2 = (text) => ({ type: "heading", attrs: { level: 2 }, content: [{ type: "text", text }] });

async function openEditor(lang = "ar") {
  await page.goto(`${stack.base}/admin/blog/edit?id=${postId}&lang=${lang}`);
  await page.waitForSelector("form#post");
}
async function tab(lang) {
  await page.locator("form#post").getByRole("tab", { name: lang === "ar" ? "العربية" : "English" }).click();
}
async function setBody(lang, d) {
  await page.$eval(`form#post input[name="body_${lang}"]`, (el, v) => (el.value = v), JSON.stringify(d));
}
async function savePost() {
  await page.locator("form#post").getByRole("button", { name: "Save post", exact: true }).click();
  await page.waitForSelector('form#post [role="status"]:has-text("Saved"), form#post [role="alert"]:not(:empty)');
  return (await page.locator('form#post [role="alert"]').allTextContents()).join(" ").trim();
}

test("after the import the 22 blog URLs are exactly as before, now read from the database", async () => {
  assert.equal(BLOG_PATHS.length, 22);
  for (const p of BLOG_PATHS) {
    const res = await fetch(stack.base + p);
    assert.deepEqual({ status: res.status, ...readPage(await res.text()) }, baseline.pages[p], p);
  }
  const n = async (sql) => (await stack.sql(sql)).rows[0].n;
  assert.equal(await n("select count(*)::int as n from posts where status = 'published'"), 6);
  assert.equal(await n("select count(*)::int as n from blog_categories"), 4);
  assert.equal(await n("select count(*)::int as n from post_translations"), 12);
  assert.equal(await n("select count(*)::int as n from site_settings where key = 'blog.imported'"), 1, "the import leaves its flag");
  assert.equal(await n("select count(*)::int as n from authors"), 0, "imported posts are by the OGP organisation");
});

test("the blog admin lists the imported posts as published", async () => {
  await page.goto(`${stack.base}/admin/blog`);
  await page.getByRole("heading", { name: "Blog", exact: true }).waitFor();
  assert.match(await page.locator("a.chip", { hasText: "Published" }).innerText(), /6/);
  assert.match(await page.locator("a.chip", { hasText: "Drafts" }).innerText(), /0/);
  await page.getByText("ROAS", { exact: false }).first().waitFor();
});

test("a new post starts as a draft: 404 on the site and listed nowhere", async () => {
  await page.goto(`${stack.base}/admin/blog/new`);
  await page.fill('[name="slug"]', "e2e-post");
  await page.selectOption('[name="category"]', { label: "Paid advertising in Saudi Arabia" });
  await page.getByRole("button", { name: "Create draft" }).click();
  await page.waitForURL(/\/admin\/blog\/edit\?id=\d+/);
  postId = Number(new URL(page.url()).searchParams.get("id"));
  for (const p of ["/blog/e2e-post", "/en/blog/e2e-post"]) assert.equal((await get(p)).status, 404, p);
  assert.ok(!(await html("/blog")).includes("/blog/e2e-post"));
  assert.ok(!(await sitemap()).includes("/blog/e2e-post"));
});

test("publishing needs both languages, and every image needs alt text", async () => {
  await openEditor();
  await tab("ar");
  await page.fill('form#post [name="title_ar"]', "مقال الاختبار المجدول");
  await page.fill('form#post [name="lead_ar"]', "مقدمة مقال الاختبار.");
  await setBody("ar", doc(h2("القسم الأول"), para("نص القسم الأول."), h2("القسم الثاني"), para("نص القسم الثاني.")));
  await page.selectOption('form#post [name="status"]', "published");
  await page.fill('form#post [name="publishAt"]', riyadh(-60_000));
  assert.match(await savePost(), /English/, "the English version is missing");

  await tab("en");
  await page.fill('form#post [name="title_en"]', "The scheduled test article");
  await page.fill('form#post [name="lead_en"]', "Lead of the test article.");
  await setBody("en", doc(h2("Part one"), para("<script>alert(1)</script>"), { type: "image", attrs: { src: IMG } }, h2("Part two"), para("Text two.")));
  assert.match(await savePost(), /alt text/);
  assert.equal((await get("/en/blog/e2e-post")).status, 404, "nothing was published");
});

test("a scheduled post appears on its page, in the lists and in the sitemap once its time passes", async () => {
  // the refused saves above stored nothing, so both languages are filled in again
  await openEditor("en");
  await tab("ar");
  await page.fill('form#post [name="title_ar"]', "مقال الاختبار المجدول");
  await page.fill('form#post [name="lead_ar"]', "مقدمة مقال الاختبار.");
  await setBody("ar", doc(h2("القسم الأول"), para("نص القسم الأول."), h2("القسم الثاني"), para("نص القسم الثاني.")));
  await tab("en");
  await page.fill('form#post [name="title_en"]', "The scheduled test article");
  await page.fill('form#post [name="lead_en"]', "Lead of the test article.");
  await setBody("en", doc(h2("Part one"), para("<script>alert(1)</script>"), { type: "image", attrs: { src: IMG, alt: "Chart of ROAS by month" } }, h2("Part two"), para("Text two.")));
  await page.selectOption('form#post [name="status"]', "published");
  await page.fill('form#post [name="publishAt"]', riyadh(15_000));
  assert.equal(await savePost(), "");
  const due = Date.now() + 15_000;
  assert.equal((await get("/blog/e2e-post")).status, 404, "not before its time");
  assert.ok(!(await html("/blog")).includes("/blog/e2e-post"));
  await new Promise((r) => setTimeout(r, Math.max(0, due - Date.now())));
  const ar = await until(async () => {
    const r = await get("/blog/e2e-post");
    return r.status === 200 && (await r.text());
  }, "the Arabic post page");
  assert.ok(ar.includes("مقال الاختبار المجدول"));
  await until(async () => (await html("/blog")).includes('href="/blog/e2e-post"'), "the post on /blog");
  await until(async () => (await html("/en/blog/category/paid-advertising")).includes('href="/en/blog/e2e-post"'), "the post on its English category page");
  await until(async () => (await sitemap()).includes("/en/blog/e2e-post"), "the post in sitemap.xml");
  const en = await html("/en/blog/e2e-post");
  assert.ok(!en.includes("<script>alert(1)"), "text from the body is escaped");
  assert.ok(en.includes("&lt;script&gt;alert(1)&lt;/script&gt;"));
  assert.match(en, /<img[^>]+alt="Chart of ROAS by month"/);
  assert.ok(en.includes(encodeURIComponent(IMG)), "the image goes through the image optimizer");
  const d = readPage(en);
  assert.equal(d.h1, 1);
  assert.deepEqual(Object.keys(d.hreflang).sort(), ["ar", "en", "x-default"]);
  const post = jsonLd(en).find((x) => x["@type"] === "BlogPosting");
  assert.equal(post.headline, "The scheduled test article");
  assert.match(post.datePublished, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(post.author, { "@id": "https://www.ogpdigital.com/#organization" }, "no author: the organisation");
});

test("the table of contents can be switched on", async () => {
  assert.ok(!(await html("/blog/e2e-post")).includes("محتويات المقال"));
  await openEditor();
  await page.check('form#post [name="toc"]');
  assert.equal(await savePost(), "");
  const h = await until(async () => {
    const x = await html("/blog/e2e-post");
    return x.includes("محتويات المقال") && x;
  }, "the contents box");
  assert.ok(h.includes('href="#s-1"') && h.includes('id="s-1"') && h.includes('href="#s-2"'));
});

test("an author gets a page in both languages, the post a byline and a Person author", async () => {
  assert.equal((await get("/authors/e2e-writer")).status, 404, "no page before the author exists");
  await page.goto(`${stack.base}/admin/blog/authors`);
  await page.fill('[name="slug"]', "e2e-writer");
  await page.fill('[name="name_ar"]', "كاتب الاختبار");
  await page.fill('[name="name_en"]', "Test Writer");
  await page.fill('[name="jobTitle_ar"]', "مختص تسويق بالأداء");
  await page.fill('[name="jobTitle_en"]', "Performance marketing specialist");
  await page.fill('[name="bio_ar"]', "يكتب عن الإعلانات المدفوعة وتتبع التحويلات في السعودية.");
  await page.fill('[name="bio_en"]', "Writes about paid ads and conversion tracking in Saudi Arabia.");
  await page.getByRole("button", { name: "Add author" }).click();
  await page.getByText("Test Writer").first().waitFor();
  await page.getByText(UPLOAD_OFF).first().waitFor(); // the photo upload says it is off

  await openEditor();
  await page.selectOption('form#post [name="author"]', { label: "Test Writer" });
  assert.equal(await savePost(), "");

  const a = await until(async () => {
    const r = await get("/authors/e2e-writer");
    return r.status === 200 && (await r.text());
  }, "the author page");
  const d = readPage(a);
  assert.equal(d.h1, 1);
  assert.ok(d.title.includes("كاتب الاختبار"));
  assert.deepEqual(Object.keys(d.hreflang).sort(), ["ar", "en", "x-default"]);
  assert.equal(d.hreflang.en, "https://www.ogpdigital.com/en/authors/e2e-writer");
  assert.ok(a.includes('href="/blog/e2e-post"'), "the author's posts are listed");
  const person = jsonLd(a).map((x) => (x["@type"] === "Person" ? x : x.mainEntity)).find((x) => x?.["@type"] === "Person");
  assert.equal(person.name, "كاتب الاختبار");
  assert.equal(person.jobTitle, "مختص تسويق بالأداء");
  assert.ok((await html("/en/authors/e2e-writer")).includes("Test Writer"));

  const post = await until(async () => {
    const x = await html("/blog/e2e-post");
    return x.includes("بقلم") && x;
  }, "the byline");
  assert.ok(post.includes('href="/authors/e2e-writer"'));
  const author = jsonLd(post).find((x) => x["@type"] === "BlogPosting").author;
  assert.equal(author["@type"], "Person");
  assert.equal(author.name, "كاتب الاختبار");
  assert.ok((await sitemap()).includes("/authors/e2e-writer"));
});

test("a new URL for the post answers, and the old one returns a 301 to it", async () => {
  await openEditor("ar");
  const seo = page.locator("form.editor");
  await seo.locator('[name="path"]').fill("/blog/e2e-renamed");
  await seo.getByRole("button", { name: "Save", exact: true }).click();
  await seo.locator('[role="status"]:has-text("Saved"), [role="alert"]:not(:empty)').first().waitFor();
  assert.equal((await seo.locator('[role="alert"]').allTextContents()).join(" ").trim(), "");
  await routes();
  const old = await get("/blog/e2e-post?utm_source=x");
  assert.equal(old.status, 301);
  assert.equal(target(old), "/blog/e2e-renamed?utm_source=x");
  const moved = await until(async () => {
    const r = await get("/blog/e2e-renamed");
    return r.status === 200 && (await r.text());
  }, "the new URL");
  assert.equal(readPage(moved).canonical, "https://www.ogpdigital.com/blog/e2e-renamed");
  assert.equal((await get("/en/blog/e2e-post")).status, 200, "the English URL is its own");
  await until(async () => (await html("/blog")).includes('href="/blog/e2e-renamed"'), "lists link to the new URL");
});

test("without the Blob token, image upload says so and everything else works", async () => {
  await openEditor();
  await page.getByText(UPLOAD_OFF).first().waitFor();
  const auth = `Basic ${Buffer.from(`${ADMIN.username}:${ADMIN.password}`).toString("base64")}`;
  const res = await fetch(`${stack.base}/admin/blog/upload`, { method: "POST", headers: { authorization: auth, "content-type": "application/json" }, body: "{}" });
  assert.equal(res.status, 503);
  assert.equal((await res.json()).error, UPLOAD_OFF);
  assert.equal((await fetch(`${stack.base}/admin/blog/upload`, { method: "POST", body: "{}" })).status, 401, "the upload sits behind the admin login");
});

test("a new category gets its page and a place in the category strip", async () => {
  await page.goto(`${stack.base}/admin/blog/categories`);
  await page.fill('[name="slug"]', "e2e-cat");
  await page.fill('[name="name_ar"]', "تصنيف الاختبار");
  await page.fill('[name="name_en"]', "Test category");
  await page.fill('[name="description_ar"]', "وصف تصنيف الاختبار.");
  await page.fill('[name="description_en"]', "Description of the test category.");
  await page.getByRole("button", { name: "Add category" }).click();
  await page.getByText("Test category").first().waitFor();
  const h = await until(async () => {
    const r = await get("/en/blog/category/e2e-cat");
    return r.status === 200 && (await r.text());
  }, "the category page");
  assert.ok(h.includes("Test category"));
  await until(async () => (await html("/en/blog")).includes('href="/en/blog/category/e2e-cat"'), "the category strip");
});

test("back to draft: the post leaves the site", async () => {
  await openEditor();
  await page.selectOption('form#post [name="status"]', "draft");
  assert.equal(await savePost(), "");
  await until(async () => (await get("/blog/e2e-renamed")).status === 404, "the post page to go");
  await until(async () => !(await html("/blog")).includes("e2e-renamed"), "the post to leave /blog");
  await until(async () => !(await sitemap()).some((p) => /e2e-(post|renamed)/.test(p)), "the post to leave sitemap.xml");
  assert.equal((await get("/authors/e2e-writer")).status, 200, "the author page stays");
});
