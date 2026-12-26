// End-to-end check of the blog in the admin (/admin/blog) and on the site, on the local stack (PGlite +
// `next start`, see stack.mjs) driven by headless Chromium. Not part of `node --test test/*.test.mjs`.
// Run after `npm run build`:
//   PLAYWRIGHT_CORE=<path to a playwright-core package> CHROMIUM=<chrome-headless-shell binary> node --test test/e2e/blog.e2e.mjs
// The stack shortens the pages' refresh time (BLOG_REVALIDATE_S) so a scheduled post shows up in seconds.
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test as nodeTest } from "node:test";
import { postProblems } from "../jsonld-check.mjs";
import { metaTags, readPage, visibleText } from "../site.mjs";
import { ADMIN, startStack } from "./stack.mjs";

const { chromium } = await import(`${process.env.PLAYWRIGHT_CORE}/index.mjs`);
const baseline = JSON.parse(fs.readFileSync(new URL("../baseline.json", import.meta.url), "utf8"));
const BLOG_PATHS = Object.keys(baseline.pages).filter((p) => /^(\/en)?\/blog(\/|$)/.test(p));
const IMG = "https://e2etest.public.blob.vercel-storage.com/blog/roas-chart-x1.png";
const UPLOAD_OFF = "Image upload is off: connect a Vercel Blob store (BLOB_READ_WRITE_TOKEN)";
// a 1x1 PNG: stands in for every picture of the store, so the browser never goes out to the network
const PNG = Buffer.from("iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==", "base64");

let stack, browser, ctx, page, postId;
before(async () => {
  stack = await startStack();
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  ctx = await browser.newContext({ httpCredentials: ADMIN, viewport: { width: 1440, height: 900 } });
  await ctx.route(/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//, (r) => r.fulfill({ status: 200, contentType: "image/png", body: PNG }));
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
/** llms.txt split into its parts: the Blog section's categories and the articles per language. */
async function llms() {
  const text = await html("/llms.txt");
  const [, blog = ""] = text.split(/^## Blog$/m);
  const part = (h) => blog.split(/^### /m).find((x) => x.startsWith(`${h}\n`)) ?? "";
  return { text, cats: part("Categories"), ar: part("Articles in Arabic"), en: part("Articles in English") };
}
/** The lastmod of one URL in sitemap.xml ("" when it is not listed). */
const lastmodOf = async (p) =>
  new RegExp(`<loc>https://www\\.ogpdigital\\.com${p}</loc>(?:(?!</url>)[^])*?<lastmod>([^<]+)</lastmod>`).exec(await html("/sitemap.xml"))?.[1] ?? "";
/** Riyadh wall-clock time `ms` from now, as the date-time picker takes it. */
const riyadh = (ms) => new Date(Date.now() + ms + 3 * 3600e3).toISOString().slice(0, 19);
/** The Riyadh date `days` from today, as the date picker takes it. */
const riyadhDay = (days) => riyadh(days * 86400e3).slice(0, 10);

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
async function setBody(d) {
  await page.$eval('form#post input[name="body"]', (el, v) => (el.value = v), JSON.stringify(d));
}
async function savePost() {
  await page.locator("form#post").getByRole("button", { name: "Save post", exact: true }).click();
  await page.waitForSelector('form#post [role="status"]:has-text("Saved"), form#post [role="alert"]:not(:empty)');
  return (await page.locator('form#post [role="alert"]').allTextContents()).join(" ").trim();
}
/** Fills New post in and creates the draft; the browser ends up in its editor. */
async function newPost(lang, slug, category = "") {
  await page.goto(`${stack.base}/admin/blog/new`);
  await page.selectOption('[name="lang"]', lang);
  await page.fill('[name="slug"]', slug);
  if (category) await page.selectOption('[name="category"]', { label: category });
  await page.getByRole("button", { name: "Create draft" }).click();
  await page.waitForURL(new RegExp(`/admin/blog/edit\\?id=\\d+&lang=${lang}$`));
  await page.waitForSelector("form#post");
  return Number(new URL(page.url()).searchParams.get("id"));
}
const TEXT = {
  ar: { title: "مقال الاختبار المجدول", lead: "مقدمة مقال الاختبار.", body: doc(h2("القسم الأول"), para("نص القسم الأول."), h2("القسم الثاني"), para("نص القسم الثاني.")) },
  en: { title: "The scheduled test article", lead: "Lead of the test article.", body: doc(h2("Part one"), para("<script>alert(1)</script>"), { type: "image", attrs: { src: IMG, alt: "Chart of ROAS by month" } }, h2("Part two"), para("Text two.")) },
};
async function fillText({ title, lead, body }) {
  await page.fill('form#post [name="title"]', title);
  await page.fill('form#post [name="lead"]', lead);
  await setBody(body);
}
/** The article rows of the list on screen: [title, language, state]. */
const rows = () => page.locator(".tbl tbody tr").evaluateAll((trs) => trs.map((tr) => [tr.querySelector("td a").textContent, ...["Language", "State"].map((l) => tr.querySelector(`[data-label="${l}"]`).textContent)]));
/** Everything stored for one article, to see that a save of the other one left it alone. */
const stored = async (lang) => (await stack.sql("select to_jsonb(t) as row from post_translations t where post_id = $1 and lang = $2", [postId, lang])).rows[0].row;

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

test("the blog admin lists every article once per language, with a language filter next to the state filter", async () => {
  await page.goto(`${stack.base}/admin/blog`);
  await page.getByRole("heading", { name: "Blog", exact: true }).waitFor();
  const chips = async (nav) => Object.fromEntries((await page.getByRole("navigation", { name: nav }).locator("a").allInnerTexts()).map((t) => /^(\w+)\s+(\d+)$/.exec(t).slice(1)));
  assert.deepEqual(await chips("State"), { All: "12", Published: "12", Scheduled: "0", Drafts: "0" });
  assert.deepEqual(await chips("Language"), { All: "12", Arabic: "6", English: "6" });
  assert.equal((await rows()).length, 12);

  await page.getByRole("navigation", { name: "Language" }).getByRole("link", { name: /^Arabic/ }).click();
  await page.waitForURL("**/admin/blog?lang=ar");
  assert.ok((await rows()).every((r) => r[1] === "Arabic" && /[\u0600-\u06ff]/.test(r[0])), "Arabic articles by their Arabic titles");
  assert.equal((await rows()).length, 6);
  assert.deepEqual(await chips("State"), { All: "6", Published: "6", Scheduled: "0", Drafts: "0" }, "the state counts follow the language");
  assert.deepEqual(await chips("Language"), { All: "12", Arabic: "6", English: "6" });
  // the state filter keeps the language, and the other way round
  await page.getByRole("navigation", { name: "State" }).getByRole("link", { name: /^Published/ }).click();
  await page.waitForURL("**/admin/blog?state=published&lang=ar");
  await page.getByRole("navigation", { name: "Language" }).getByRole("link", { name: /^English/ }).click();
  await page.waitForURL("**/admin/blog?state=published&lang=en");
  const en = await rows();
  assert.ok(en.length === 6 && en.every((r) => r[1] === "English" && r[2] === "Published" && !/[\u0600-\u06ff]/.test(r[0])));
  assert.equal(await page.locator(".tbl tbody tr").first().getByRole("link", { name: /^View/ }).count(), 1, "one address each");
  await page.goto(`${stack.base}/admin/blog?state=drafts&lang=en`);
  await page.getByText("No posts here yet").waitFor();
  assert.ok((await page.getByRole("link", { name: "New post" }).getAttribute("href")).endsWith("?lang=en"), "New post starts with the language on screen");
});

test("a new post asks for its language and is written in that one only: 404 on the site and listed nowhere", async () => {
  await page.goto(`${stack.base}/admin/blog/new`);
  await page.fill('[name="slug"]', "e2e-post");
  assert.equal(await page.inputValue('[name="lang"]'), "", "no language is assumed");
  await page.getByRole("button", { name: "Create draft" }).click();
  assert.equal(await page.$eval('[name="lang"]', (el) => el.matches(":invalid")), true, "it has to be chosen");
  assert.equal(new URL(page.url()).pathname, "/admin/blog/new");
  const prefix = page.locator(".with-prefix span");
  await page.selectOption('[name="lang"]', "en");
  assert.equal(await prefix.innerText(), "/en/blog/");
  await page.selectOption('[name="lang"]', "ar");
  assert.equal(await prefix.innerText(), "/blog/");

  postId = await newPost("ar", "e2e-post", "Paid advertising in Saudi Arabia");
  const langs = async () => (await stack.sql("select lang from post_translations where post_id = $1 order by lang", [postId])).rows.map((r) => r.lang);
  assert.deepEqual(await langs(), ["ar"], "an Arabic article, no empty English one");
  await page.goto(`${stack.base}/admin/blog/edit?id=${postId}&lang=en`);
  await page.getByText("Post not found").waitFor();

  await page.goto(`${stack.base}/admin/blog/new?lang=ar`);
  await page.fill('[name="slug"]', "e2e-post");
  await page.getByRole("button", { name: "Create draft" }).click();
  await page.locator('[role="alert"].err').waitFor();
  assert.equal(await page.getAttribute('[name="slug"]', "aria-invalid"), "true", "the address is taken in Arabic");
  assert.equal(await newPost("en", "e2e-post"), postId, "and free in English");
  assert.deepEqual(await langs(), ["ar", "en"]);
  for (const p of ["/blog/e2e-post", "/en/blog/e2e-post"]) assert.equal((await get(p)).status, 404, p);
  assert.ok(!(await html("/blog")).includes("/blog/e2e-post"));
  assert.ok(!(await sitemap()).includes("/blog/e2e-post"));
});

test("the editor holds one article: its texts, its settings, its search fields and address, nothing of the other language", async () => {
  for (const [lang, dir, name, url, other] of [["ar", "rtl", "Arabic", "/blog/e2e-post", "/en/blog/e2e-post"], ["en", "ltr", "English", "/en/blog/e2e-post", "/blog/e2e-post"]]) {
    await openEditor(lang);
    await page.waitForSelector("form#post .rich[contenteditable]");
    for (const field of ["title", "lead", "summary", "coverAlt"]) {
      const el = page.locator(`form#post [name="${field}"]`);
      assert.equal(await el.count(), 1, field);
      assert.deepEqual([await el.getAttribute("dir"), await el.getAttribute("lang")], [dir, lang], field);
    }
    assert.equal(await page.locator("form#post .rich").getAttribute("dir"), dir);
    assert.equal(await page.locator("form#post .rich").count(), 1);
    assert.equal(await page.locator('[name$="_ar"], [name$="_en"], [role="tab"], main .tabs').count(), 0, "no tabs, no fields per language");
    assert.equal(await page.locator('form.editor input[name="lang"]').inputValue(), lang);
    const text = await page.locator("main").innerText();
    assert.ok(text.includes(`${name} article: ${url}`) && text.includes(`Saves the ${name} article only.`));
    assert.ok(!new RegExp(`(^|\\s)${other}\\b`).test(text), "the other address is not mentioned");
  }
});

test("publishing needs the article's own texts only, and every image needs alt text", async () => {
  await openEditor("en");
  await page.selectOption('form#post [name="status"]', "published");
  await page.fill('form#post [name="publishAt"]', riyadh(-60_000));
  assert.match(await savePost(), /title/i, "no title yet");
  assert.equal(await page.evaluate(() => document.activeElement.getAttribute("name")), "title", "the cursor is on the refused field");
  await fillText({ ...TEXT.en, body: doc(h2("Part one"), { type: "image", attrs: { src: IMG } }) });
  assert.match(await savePost(), /alt text/);
  assert.equal((await get("/en/blog/e2e-post")).status, 404, "nothing was published");
  assert.equal((await stored("en")).title, "", "nor stored");
});

test("the browser asks before leaving with changes that are not saved, in the article and in its search fields", async () => {
  /** What the browser asks when "← Blog" is clicked ("" = it leaves without a word, and the editor is opened again). */
  const leave = async () => {
    let asked = "";
    const on = (d) => ((asked = d.type()), d.dismiss());
    page.on("dialog", on);
    await page.getByRole("link", { name: "← Blog" }).click();
    await page.waitForTimeout(700);
    page.off("dialog", on);
    if (!asked) await openEditor("ar");
    return asked;
  };
  await openEditor("ar");
  assert.equal(await leave(), "", "nothing was changed");
  await page.fill('form#post [name="lead"]', "مسودة");
  assert.equal(await leave(), "beforeunload");
  assert.equal(await page.inputValue('form#post [name="lead"]'), "مسودة", "staying keeps the text");
  assert.equal(await savePost(), "");
  assert.equal(await leave(), "", "saved");
  const seo = page.locator("form.editor");
  await seo.locator('[name="focusKeyword"]').fill("اختبار");
  assert.equal(await leave(), "beforeunload");
  await seo.getByRole("button", { name: "Save", exact: true }).click();
  await seo.locator('[role="status"]:has-text("Saved")').waitFor();
  assert.equal(await leave(), "");
});

test("each language is published on its own; a scheduled article appears on its page, in the lists and in the sitemap once its time passes", async () => {
  await openEditor("ar");
  await fillText(TEXT.ar);
  await page.selectOption('form#post [name="status"]', "published");
  const due = Date.now() + 20_000;
  await page.fill('form#post [name="publishAt"]', riyadh(20_000));
  assert.equal(await savePost(), "", "the empty English draft is not in the way");
  const arabic = await stored("ar");

  await openEditor("en");
  await fillText(TEXT.en);
  await page.selectOption('form#post [name="status"]', "published");
  await page.selectOption('form#post [name="category"]', { label: "Paid advertising in Saudi Arabia" });
  await page.fill('form#post [name="publishAt"]', riyadh(-60_000));
  assert.equal(await savePost(), "");
  await until(async () => (await get("/en/blog/e2e-post")).status === 200, "the English article", due - Date.now());
  assert.deepEqual(await stored("ar"), arabic, "publishing in English leaves the Arabic article as it was");
  assert.equal((await get("/blog/e2e-post")).status, 404, "not before its time");
  assert.ok(!(await html("/blog")).includes("/blog/e2e-post"));
  await page.goto(`${stack.base}/admin/blog`);
  const mine = (await rows()).filter((r) => [TEXT.ar.title, TEXT.en.title].includes(r[0]));
  assert.deepEqual(mine.sort((a, b) => a[1].localeCompare(b[1])), [[TEXT.ar.title, "Arabic", "Scheduled"], [TEXT.en.title, "English", "Published"]]);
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
  assert.deepEqual(d.hreflang, {}, "the Arabic and English posts are separate articles: no hreflang");
  assert.equal(d.canonical, "https://www.ogpdigital.com/en/blog/e2e-post");
  assert.match(en, /<a[^>]*class="btn o lang"[^>]*href="\/blog"/, "the language switch goes to the Arabic blog");
  assert.doesNotMatch(await html("/sitemap.xml"), /<xhtml:link[^>]+e2e-post/, "no language alternates for the post in sitemap.xml");
  const listed = await until(async () => {
    const l = await llms();
    return l.ar.includes("- [مقال الاختبار المجدول](https://www.ogpdigital.com/blog/e2e-post)") && l;
  }, "the new post in llms.txt");
  assert.ok(listed.en.includes("- [The scheduled test article](https://www.ogpdigital.com/en/blog/e2e-post)"), "and its English article");
  const post = jsonLd(en).find((x) => x["@type"] === "BlogPosting");
  assert.equal(post.headline, "The scheduled test article");
  assert.match(post.datePublished, /^\d{4}-\d{2}-\d{2}$/);
  assert.deepEqual(post.author, { "@id": "https://www.ogpdigital.com/#organization" }, "no author: the organisation");
});

test("the table of contents can be switched on", async () => {
  assert.ok(!(await html("/blog/e2e-post")).includes("محتويات المقال"));
  await openEditor("ar");
  await page.check('form#post [name="toc"]');
  assert.equal(await savePost(), "");
  const h = await until(async () => {
    const x = await html("/blog/e2e-post");
    return x.includes("محتويات المقال") && x;
  }, "the contents box");
  assert.ok(h.includes('href="#s-1"') && h.includes('id="s-1"') && h.includes('href="#s-2"'));
  assert.ok(!(await html("/en/blog/e2e-post")).includes('class="toc"'), "the English article has its own switch");
  await openEditor("en");
  assert.equal(await page.isChecked('form#post [name="toc"]'), false);
  await page.check('form#post [name="toc"]');
  assert.equal(await savePost(), "");
  await until(async () => (await html("/en/blog/e2e-post")).includes('class="toc"'), "the English contents box");
});

test("the text editor writes headings, links and lists into the body, refuses unsafe links, and leaves the other language alone", async () => {
  await openEditor("en");
  const panel = page.locator("form#post");
  const ed = panel.locator(".rich");
  await ed.waitFor();
  assert.ok(await panel.getByRole("button", { name: UPLOAD_OFF }).isDisabled(), "no picture upload without a Blob store");
  await ed.click();
  await page.keyboard.press("Control+End");
  await page.keyboard.press("Enter");
  await panel.getByRole("button", { name: "Heading (H2)" }).click();
  await page.keyboard.type("Part three");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Read the guide");
  for (let i = 0; i < 5; i++) await page.keyboard.press("Shift+ArrowLeft");
  await panel.getByRole("button", { name: "Link", exact: true }).click();
  const address = panel.getByLabel("Link address");
  await address.fill("javascript:alert(1)");
  await address.press("Enter");
  await panel.locator('.rte-panel [role="alert"]').waitFor();
  await address.fill("/services/seo");
  await address.press("Enter");
  // the editor takes the focus back on the next frame
  await page.waitForFunction(() => document.activeElement?.classList.contains("rich"));
  await page.keyboard.press("End");
  await page.keyboard.press("Enter");
  await panel.getByRole("button", { name: "Bulleted list" }).click();
  await page.keyboard.type("First point");
  await page.keyboard.press("Enter");
  await page.keyboard.type("Second point");
  assert.equal(await savePost(), "");

  const body = async (lang) => (await stack.sql("select body from post_translations where post_id = $1 and lang = $2", [postId, lang])).rows[0].body;
  const en = await body("en");
  const at = en.content.findIndex((n) => n.type === "heading" && n.content?.[0]?.text === "Part three");
  assert.ok(at > 0, "the new heading is saved");
  assert.deepEqual(en.content.slice(at + 1), [
    { type: "paragraph", content: [{ type: "text", text: "Read the " }, { type: "text", text: "guide", marks: [{ type: "link", attrs: { href: "/services/seo" } }] }] },
    { type: "bulletList", content: ["First point", "Second point"].map((t) => ({ type: "listItem", content: [para(t)] })) },
  ]);
  assert.ok(en.content.some((n) => n.type === "image" && n.attrs.alt === "Chart of ROAS by month"), "the picture loaded into the editor is kept");
  assert.deepEqual(await body("ar"), doc(h2("القسم الأول"), para("نص القسم الأول."), h2("القسم الثاني"), para("نص القسم الثاني.")), "the Arabic text is untouched");

  const h = await until(async () => {
    const x = await html("/en/blog/e2e-post");
    return x.includes("Part three") && x;
  }, "the edited text on the site");
  assert.ok(h.includes('<h2 id="s-3">Part three</h2>'), "the new heading joins the table of contents");
  assert.ok(h.includes('<a href="/en/services/seo">guide</a>'), "a link to a page goes to its English address");
  assert.ok(h.includes("First point") && h.includes("Second point"));
});

const TABLES = {
  ar: [
    ["المؤشر", "المعادلة", "مثال"],
    ["العائد على الإنفاق", "الإيرادات ÷ الإنفاق", "4.0"],
    ["تكلفة الاكتساب", "الإنفاق ÷ التحويلات", "80 ريال"],
  ],
  en: [
    ["Metric", "Formula", "Example"],
    ["ROAS", "Revenue ÷ spend", "4.0"],
    ["CPA", "Spend ÷ conversions", "80 SAR"],
  ],
};

test("a table typed in the editor (rows, columns, header row) reaches the article in Arabic and English", async () => {
  for (const lang of ["ar", "en"]) {
    await openEditor(lang);
    const panel = page.locator("form#post");
    const ed = panel.locator(".rich");
    await ed.click();
    await page.keyboard.press("Control+End");
    await page.keyboard.press("Enter");
    // the English text ends in a list (see above): a second Enter on the empty item leaves it
    if (lang === "en") await page.keyboard.press("Enter");
    await panel.getByRole("button", { name: "Insert a table" }).click();
    const tools = panel.getByRole("toolbar", { name: /^Table/ });
    await tools.waitFor();
    // a new table is 3 x 3 with a header row; Tab goes to the next cell
    const cells = TABLES[lang];
    for (const [i, r] of cells.entries()) {
      for (const [j, x] of r.entries()) {
        await page.keyboard.type(x);
        if (i < 2 || j < 2) await page.keyboard.press("Tab");
      }
    }
    const rows = ed.locator("table tr");
    await tools.getByRole("button", { name: "Add a row below" }).click();
    assert.equal(await rows.count(), 4);
    await ed.locator("table tr").last().locator("td").first().click();
    await tools.getByRole("button", { name: "Remove this row" }).click();
    assert.equal(await rows.count(), 3);
    await ed.locator("table tr").last().locator("td").last().click();
    await tools.getByRole("button", { name: "Add a column after this one" }).click();
    assert.equal(await rows.first().locator("th").count(), 4);
    await ed.locator("table tr").last().locator("td").last().click();
    await tools.getByRole("button", { name: "Remove this column" }).click();
    assert.equal(await rows.first().locator("th").count(), 3);
    // a cell holds plain text: a list there is refused with a word
    await panel.getByRole("button", { name: "Bulleted list" }).click();
    await panel.getByText("A table cell holds plain text only", { exact: false }).waitFor();
    // the header row can be switched off and on (the next table command also clears the word above)
    const header = tools.getByRole("button", { name: "First row as a header row" });
    assert.equal(await header.getAttribute("aria-pressed"), "true");
    await header.click();
    assert.equal(await header.getAttribute("aria-pressed"), "false");
    await header.click();
    assert.equal(await header.getAttribute("aria-pressed"), "true");
    assert.equal(await savePost(), "");

    const body = (await stack.sql("select body from post_translations where post_id = $1 and lang = $2", [postId, lang])).rows[0].body;
    const table = body.content.find((n) => n.type === "table");
    const text = (c) => c.content.map((p) => (p.content ?? []).map((x) => x.text).join("")).join("|");
    assert.deepEqual(
      table.content.map((r) => r.content.map((c) => [c.type, text(c)])),
      cells.map((r, i) => r.map((x) => [i === 0 ? "tableHeader" : "tableCell", x])),
      "saved as typed: a header row and two data rows",
    );
    assert.ok(!JSON.stringify(table).includes("colwidth"), "the whitelist keeps no cell sizes");

    const url = lang === "ar" ? "/blog/e2e-post" : "/en/blog/e2e-post";
    const h = await until(async () => {
      const x = await html(url);
      return x.includes(cells[2][1]) && x;
    }, `the table on ${url}`);
    const head = cells[0].map((x) => `<th scope="col">${x}</th>`).join("");
    const first = cells[1].map((x) => `<td>${x}</td>`).join("");
    assert.ok(h.includes(`<div class="tblw"><table class="tbl"><thead><tr>${head}</tr></thead><tbody><tr>${first}</tr>`), "the site's table style, the header row as the head");
    assert.equal(readPage(h).dir, lang === "ar" ? "rtl" : "ltr");
  }
  // on a phone the table scrolls sideways inside its box; the page itself does not
  const phone = await ctx.newPage();
  try {
    await phone.setViewportSize({ width: 390, height: 844 });
    await phone.goto(`${stack.base}/blog/e2e-post`);
    const box = await phone.locator("#article .tblw").evaluate((el) => ({ overflow: getComputedStyle(el).overflowX, dir: getComputedStyle(el).direction }));
    assert.deepEqual(box, { overflow: "auto", dir: "rtl" });
    assert.ok(await phone.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), "no sideways scroll of the page");
  } finally {
    await phone.close();
  }
});

test("key takeaways show in a box above the contents, and not at all when empty; the CTA box comes after the article, before the related service", async () => {
  assert.ok(!(await html("/blog/e2e-post")).includes('class="takeaways"'), "no box before there are takeaways");
  for (const [lang, points] of [["ar", "النقطة الأولى للاختبار\nالنقطة الثانية للاختبار"], ["en", "First test takeaway\n\n• Second test takeaway"]]) {
    await openEditor(lang);
    await page.fill('form#post [name="summary"]', points);
    await page.selectOption('form#post [name="relatedService"]', "seo");
    assert.equal(await savePost(), "");
  }

  const ar = await until(async () => {
    const x = await html("/blog/e2e-post");
    return x.includes("النقطة الثانية للاختبار") && x;
  }, "the Arabic takeaways");
  assert.ok(ar.includes('<p id="takeaways-h">أهم النقاط</p>'));
  assert.ok(ar.indexOf('class="takeaways"') < ar.indexOf('class="toc"'), "the box is above the table of contents");
  const en = await until(async () => {
    const x = await html("/en/blog/e2e-post");
    return x.includes("Second test takeaway") && x;
  }, "the English takeaways");
  assert.ok(visibleText(en).includes("Key takeaways First test takeaway Second test takeaway"), "one point a line, typed bullets dropped");

  // the contents box links to every heading of the body, with the heading's own words
  const toc = /class="toc">(.*?)<\/nav>/s.exec(en)[1];
  const links = [...toc.matchAll(/<a href="#(s-\d+)">(.*?)<\/a>/g)].map((m) => [m[1], m[2]]);
  assert.deepEqual(links.map((l) => l[0]), ["s-1", "s-2", "s-3"]);
  for (const [id, words] of links) assert.match(en, new RegExp(`<h[23] id="${id}">${words}</h[23]>`), id);

  // the article band: the article, the CTA box, then the related service
  await page.goto(`${stack.base}/en/blog/e2e-post`);
  const band = await page.evaluate(() => {
    const wrap = document.querySelector("#article > .wrap");
    const cta = wrap.querySelector(".ctabox");
    return {
      order: [...wrap.children].map((el) => el.className),
      cta: cta.innerText.replace(/\s+/g, " ").trim(),
      buttons: [...cta.querySelectorAll("a")].map((a) => a.getAttribute("href")),
      service: wrap.querySelector(".ctabox + .rowc a")?.getAttribute("href"),
      form: Boolean(document.getElementById("contact")),
    };
  });
  assert.deepEqual(band.order, ["card prose article", "navy ctabox rv", "rowc c rv"]);
  assert.match(band.cta, /^Want to apply this to your business\? Get a free growth audit Free audit .+/);
  assert.deepEqual(band.buttons, ["#contact", "https://wa.me/966579294514"], "the site's audit and WhatsApp buttons");
  assert.equal(band.service, "/en/services/seo", "the related service link");
  assert.ok(band.form, "the audit button leads to the form on the page");
  assert.ok(ar.includes("هل تريد تطبيق هذا على نشاطك؟") && ar.includes('href="/services/seo"'));

  await openEditor("en");
  await page.fill('form#post [name="summary"]', "  \n ");
  assert.equal(await savePost(), "");
  await until(async () => !(await html("/en/blog/e2e-post")).includes('class="takeaways"'), "the English box to go");
  assert.ok((await html("/blog/e2e-post")).includes('class="takeaways"'), "the Arabic box stays");
});

test("the updated date: shown on the article, in BlogPosting dateModified and as the sitemap date; never in the future or before the publish date", async () => {
  const published = riyadhDay(-10);
  const updated = riyadhDay(-3);
  await openEditor("ar");
  await page.fill('form#post [name="publishAt"]', `${published}T09:00:00`);
  await page.fill('form#post [name="updatedOn"]', riyadhDay(2));
  assert.match(await savePost(), /future/);
  await page.fill('form#post [name="updatedOn"]', riyadhDay(-12));
  assert.match(await savePost(), /before the publish date/);
  await page.fill('form#post [name="updatedOn"]', updated);
  const english = await stored("en");
  assert.equal(await savePost(), "");
  assert.deepEqual(await stored("en"), english, "the English article keeps its own dates");

  const h = await until(async () => {
    const x = await html("/blog/e2e-post");
    return x.includes(`<time dateTime="${updated}">`) && x;
  }, "the updated date on the article");
  // (React puts <!-- --> between text pieces of one line)
  assert.match(h.replace(/<!-- -->/g, ""), new RegExp(`آخر تحديث <time dateTime="${updated}">`));
  const post = jsonLd(h).find((x) => x["@type"] === "BlogPosting");
  assert.equal(post.datePublished, published);
  assert.equal(post.dateModified, updated);
  const lastmod = async () => /<loc>https:\/\/www\.ogpdigital\.com\/blog\/e2e-post<\/loc>(?:(?!<\/url>)[^])*?<lastmod>([^<]+)<\/lastmod>/.exec(await html("/sitemap.xml"))?.[1] ?? "";
  await until(async () => (await lastmod()).startsWith(updated), "the sitemap date");

  // cleared: the date of the last text change again (today: the texts were written in this run), which the editor shows next to the empty field
  await openEditor("ar");
  assert.equal(await page.inputValue('form#post [name="updatedOn"]'), updated);
  await page.getByRole("button", { name: "Last text change" }).click();
  assert.equal(await savePost(), "");
  const today = riyadhDay(0);
  const again = await until(async () => {
    const x = await html("/blog/e2e-post");
    return x.includes(`<time dateTime="${today}">`) && x;
  }, "the last text change as the updated date");
  assert.equal(jsonLd(again).find((x) => x["@type"] === "BlogPosting").dateModified, today);
  await openEditor("ar");
  assert.equal(await page.inputValue('form#post [name="updatedOn"]'), "");
  await page.getByText(`the date of the last text change (now ${today})`, { exact: false }).waitFor();
});

test("the date follows real text changes only: a save that changes nothing keeps it; an English edit moves the English date alone", async () => {
  await openEditor("en");
  await page.fill('form#post [name="publishAt"]', `${riyadhDay(-10)}T09:00:00`);
  assert.equal(await savePost(), "");
  // the texts were last changed five days ago (the editor cannot write a past time)
  await stack.sql("update post_translations set content_updated_at = now() - interval '5 days' where post_id = $1", [postId]);
  const old = riyadhDay(-5);
  const today = riyadhDay(0);
  const shows = async (p, day) => (await html(p)).includes(`<time dateTime="${day}">`);
  const dates = async () => (await stack.sql("select lang, content_updated_at::text as at from post_translations where post_id = $1 order by lang", [postId])).rows;
  const version = async () => (await stored("ar")).saved_at;
  await until(async () => (await shows("/blog/e2e-post", old)) && (await shows("/en/blog/e2e-post", old)), "the older date on both articles");

  const before = await dates();
  const v = await version();
  await openEditor("ar");
  assert.equal(await savePost(), "");
  assert.notEqual(await version(), v, "the save went through");
  assert.deepEqual(await dates(), before, "nothing changed in the texts: their dates stay");
  await page.getByText(`(now ${old})`, { exact: false }).waitFor();

  await openEditor("en");
  await page.fill('form#post [name="lead"]', "Lead of the test article, edited.");
  assert.equal(await savePost(), "");
  const after = await dates();
  assert.equal(after.find((r) => r.lang === "ar").at, before.find((r) => r.lang === "ar").at, "the Arabic date stays");
  assert.notEqual(after.find((r) => r.lang === "en").at, before.find((r) => r.lang === "en").at, "the English date moves");

  const en = await until(async () => {
    const x = await html("/en/blog/e2e-post");
    return x.includes(`<time dateTime="${today}">`) && x;
  }, "the new English date on the article");
  assert.equal(jsonLd(en).find((x) => x["@type"] === "BlogPosting").dateModified, today);
  assert.equal(metaTags(en)["article:modified_time"]?.[0], today);
  assert.ok(await shows("/blog/e2e-post", old), "the Arabic article keeps its date");
  await until(async () => (await lastmodOf("/en/blog/e2e-post")).startsWith(today), "the English sitemap date");
  assert.ok((await lastmodOf("/blog/e2e-post")).startsWith(old), "the Arabic sitemap date stays");
  await openEditor("en");
  await page.getByText(`(now ${today})`, { exact: false }).waitFor();
});

test("questions added in the post's SEO panel show on the article and as matching FAQPage schema, which goes with them", async () => {
  const qs = [
    { q: "Does the test article answer questions?", a: "Yes: this is the first test answer." },
    { q: "Is there a second test question?", a: "There is, with a second answer." },
  ];
  const faqOf = (h) => jsonLd(h).find((d) => d["@type"] === "FAQPage");
  assert.equal(faqOf(await html("/en/blog/e2e-post")), undefined, "no FAQPage without questions");
  await openEditor("en");
  const seo = page.locator("form.editor");
  const saveSeo = async () => {
    await seo.getByRole("button", { name: "Save", exact: true }).click();
    await seo.locator('[role="status"]:has-text("Saved"), [role="alert"]:not(:empty)').first().waitFor();
    return (await seo.locator('[role="alert"]').allTextContents()).join(" ").trim();
  };
  for (const _ of qs) await seo.getByRole("button", { name: "Add question" }).click();
  const items = seo.locator(".faq-item");
  for (const [n, x] of qs.entries()) {
    await items.nth(n).locator("input").fill(x.q);
    await items.nth(n).locator("textarea").fill(x.a);
  }
  assert.equal(await saveSeo(), "");
  const h = await until(async () => {
    const x = await html("/en/blog/e2e-post");
    return x.includes(qs[1].a) && x;
  }, "the questions on the article");
  const text = visibleText(h);
  assert.ok(h.includes('id="faq"'), "the questions band");
  for (const x of qs) assert.ok(text.includes(x.q) && text.includes(x.a), x.q);
  assert.deepEqual(faqOf(h).mainEntity.map((m) => [m.name, m.acceptedAnswer.text]), qs.map((x) => [x.q, x.a]), "the schema says what the page shows");
  const ar = await html("/blog/e2e-post");
  assert.equal(faqOf(ar), undefined, "the Arabic page keeps its own (no) questions");
  assert.ok(!ar.includes('id="faq"'));

  await openEditor("en");
  for (const _ of qs) await seo.getByRole("button", { name: "Remove question 1" }).click();
  assert.equal(await saveSeo(), "");
  const gone = await until(async () => {
    const x = await html("/en/blog/e2e-post");
    return !x.includes(qs[0].q) && x;
  }, "the questions to go");
  assert.equal(faqOf(gone), undefined, "no FAQPage once the questions are removed");
  assert.ok(!gone.includes('id="faq"'), "and no questions band");
  assert.ok((await lastmodOf("/blog/e2e-post")).startsWith(riyadhDay(-5)), "saving the SEO panel does not move the post's sitemap date");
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
  const enPage = await html("/en/authors/e2e-writer");
  assert.ok(enPage.includes("Test Writer"));
  assert.ok(!enPage.includes("/blog/e2e-post"), "the English article has no author yet: its page does not list it");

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

test("a post with questions, its own search and share texts: the share tags and the JSON-LD say what the article shows", async () => {
  await openEditor("en");
  const seo = page.locator("form.editor");
  const share = { title: "The scheduled test article, shared", description: "What the test article says, for social cards." };
  const metaDescription = "A search description for the test article that the page itself does not show.";
  await seo.locator('[name="metaDescription"]').fill(metaDescription);
  await seo.locator('[name="ogTitle"]').fill(share.title);
  await seo.locator('[name="ogDescription"]').fill(share.description);
  const card = seo.getByTestId("share-card");
  assert.equal(await card.locator("b").innerText(), share.title, "the preview shows the share title");
  await seo.getByText("Image: the default OGP card").waitFor();
  await seo.getByRole("button", { name: "Add question" }).click();
  await seo.locator(".faq-item input").fill("Is the schema checked against the page?");
  await seo.locator(".faq-item textarea").fill("Yes: every question and answer in FAQPage is shown on the article.");
  await seo.getByRole("button", { name: "Save", exact: true }).click();
  await seo.locator('[role="status"]:has-text("Saved"), [role="alert"]:not(:empty)').first().waitFor();
  assert.equal((await seo.locator('[role="alert"]').allTextContents()).join(" ").trim(), "");

  const h = await until(async () => {
    const x = await html("/en/blog/e2e-post");
    return x.includes("every question and answer in FAQPage") && x.includes(share.title) && x;
  }, "the questions and share texts on the article");
  const m = metaTags(h);
  const one = (k) => m[k]?.join(" | ");
  assert.equal(readPage(h).description, metaDescription, "search results get the meta description");
  assert.equal(one("og:type"), "article");
  assert.equal(one("og:title"), share.title);
  assert.equal(one("og:description"), share.description);
  assert.equal(one("twitter:title"), share.title);
  assert.equal(one("twitter:description"), share.description);
  assert.match(one("og:image"), /\/og-default\.png$/, "no cover, no share image: the default card");
  assert.equal(one("og:image:alt"), "OGP logo: Online Growth Partner, Riyadh. Performance marketing that proves its return.");
  const post = jsonLd(h).find((x) => x["@type"] === "BlogPosting");
  assert.equal(one("article:published_time"), post.datePublished, "the share dates are the article's dates");
  assert.equal(one("article:modified_time"), post.dateModified);
  assert.equal(post.description, "Lead of the test article, edited.", "BlogPosting describes the article with the lead it shows (as edited in the date test)");
  assert.ok(jsonLd(h).some((x) => x["@type"] === "FAQPage"));
  assert.deepEqual(postProblems(h, "/en/blog/e2e-post"), [], "headline, author, category, dates, breadcrumbs and questions agree with the page");
  assert.deepEqual(postProblems(await html("/blog/e2e-post"), "/blog/e2e-post"), [], "the Arabic article too");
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
  const l = await until(async () => {
    const x = await llms();
    return x.ar.includes("(https://www.ogpdigital.com/blog/e2e-renamed)") && x;
  }, "llms.txt to list the new URL");
  assert.ok(!l.text.includes("https://www.ogpdigital.com/blog/e2e-post)"), "and not the old one");
  assert.ok(l.en.includes("(https://www.ogpdigital.com/en/blog/e2e-post)"), "the English article keeps its address");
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
  const l = await until(async () => {
    const x = await llms();
    return x.cats.includes("- [Test category](https://www.ogpdigital.com/en/blog/category/e2e-cat) ([Arabic: تصنيف الاختبار](https://www.ogpdigital.com/blog/category/e2e-cat))") && x;
  }, "the category in llms.txt");
  assert.equal(l.cats.split("\n").filter((x) => x.startsWith("- [")).length, 5, "the four categories of the import and the new one");
});

test("a save conflict stays in its language", async () => {
  const other = await ctx.newPage();
  try {
    await openEditor("ar"); // opened before the saves below
    await other.goto(`${stack.base}/admin/blog/edit?id=${postId}&lang=en`);
    const saveOther = async () => {
      await other.locator("form#post").getByRole("button", { name: "Save post", exact: true }).click();
      await other.waitForSelector('form#post [role="status"]:has-text("Saved")');
    };
    await other.waitForSelector("form#post");
    await saveOther();
    assert.equal(await savePost(), "", "an English save in between is no conflict for the Arabic article");
    await other.goto(`${stack.base}/admin/blog/edit?id=${postId}&lang=ar`);
    await other.waitForSelector("form#post");
    await saveOther();
    const [ar, en] = [await stored("ar"), await stored("en")];
    await page.fill('form#post [name="title"]', "عنوان من نافذة قديمة");
    assert.match(await savePost(), /Save anyway/, "someone saved this article in between");
    assert.deepEqual([await stored("ar"), await stored("en")], [ar, en], "nothing was changed in either language");
    assert.equal(await page.locator("form#post").getByRole("link", { name: "Reload" }).getAttribute("href"), `/admin/blog/edit?id=${postId}&lang=ar`);
  } finally {
    await other.close();
  }
});

/** Saves the SEO panel of the post editor on `p`; returns the text of its alert, "" when it saved. */
async function saveSeo(p, keyword) {
  const seo = p.locator("form.editor");
  await seo.locator('[name="focusKeyword"]').fill(keyword);
  await seo.getByRole("button", { name: "Save", exact: true }).click();
  await seo.locator('[role="status"]:has-text("Saved"), [role="alert"]:not(:empty)').first().waitFor();
  return (await seo.locator('[role="alert"]').allTextContents()).join(" ").trim();
}

test("a save of the SEO panel does not let the article form overwrite what someone else saved", async () => {
  const other = await ctx.newPage();
  try {
    await openEditor("ar");
    await other.goto(page.url());
    await other.fill('form#post [name="lead"]', "نص المحرر الثاني");
    await other.locator("form#post").getByRole("button", { name: "Save post", exact: true }).click();
    await other.locator('form#post [role="status"]:has-text("Saved")').waitFor();
    const theirs = await stored("ar");
    const mine = await page.inputValue('form#post [name="lead"]');
    // the SEO save refreshes this page with what is stored now
    assert.equal(await saveSeo(page, "تعارض"), "");
    assert.equal(await page.inputValue('form#post [name="lead"]'), mine, "the fields stay as they were loaded");
    await page.fill('form#post [name="title"]', "عنوان المحرر الأول");
    assert.match(await savePost(), /Save anyway/, "someone saved this article in between");
    assert.deepEqual(await stored("ar"), theirs, "their text stays");
  } finally {
    await other.close();
  }
});

test("a save of the article does not let the SEO panel overwrite what someone else saved", async () => {
  const other = await ctx.newPage();
  try {
    await openEditor("ar");
    await other.goto(page.url());
    assert.equal(await saveSeo(other, "المحرر الثاني"), "");
    assert.equal(await savePost(), "");
    assert.match(await saveSeo(page, "المحرر الأول"), /Save anyway/, "someone saved these fields in between");
    const { rows } = await stack.sql("select 1 from page_translations where to_jsonb(page_translations)::text like '%المحرر الثاني%'");
    assert.equal(rows.length, 1, "their keyword stays");
  } finally {
    await other.close();
  }
});

test("an article in one language only: the other language's address is the ordinary 404 and lists it nowhere", async () => {
  const id = await newPost("en", "e2e-solo", "Test category");
  await fillText({ title: "English only article", lead: "Only in English.", body: doc(para("Text.")) });
  await page.selectOption('form#post [name="author"]', { label: "Test Writer" });
  await page.selectOption('form#post [name="status"]', "published");
  await page.fill('form#post [name="publishAt"]', riyadh(-60_000));
  const related = await page.locator('form#post [name="relatedPosts"]').first().locator("option").allTextContents();
  assert.ok(related.includes("The scheduled test article") && !related.some((x) => /[\u0600-\u06ff]/.test(x)), "related posts offer the English articles only");
  assert.equal(await savePost(), "");
  const en = await until(async () => {
    const r = await get("/en/blog/e2e-solo");
    return r.status === 200 && (await r.text());
  }, "the English article");
  assert.match(en, /<a[^>]*class="btn o lang"[^>]*href="\/blog"/, "the language switch goes to the Arabic blog");
  assert.deepEqual(readPage(en).hreflang, {});
  const gone = await get("/blog/e2e-solo");
  assert.equal(gone.status, 404);
  assert.equal(visibleText(await gone.text()), visibleText(await html("/blog/no-such-article")), "the ordinary not found page");
  await until(async () => (await html("/en/blog")).includes('href="/en/blog/e2e-solo"'), "the English blog");
  await until(async () => (await html("/en/authors/e2e-writer")).includes('href="/en/blog/e2e-solo"'), "the English author page");
  await until(async () => (await html("/en/blog/category/e2e-cat")).includes('href="/en/blog/e2e-solo"'), "the English category page");
  for (const p of ["/blog", "/authors/e2e-writer", "/blog/category/e2e-cat", "/"]) assert.ok(!(await html(p)).includes("e2e-solo"), p);
  const listed = (await sitemap()).filter((p) => p.includes("e2e-solo"));
  assert.deepEqual(listed, ["/en/blog/e2e-solo"]);
  const l = await until(async () => {
    const x = await llms();
    return x.en.includes("/en/blog/e2e-solo") && x;
  }, "llms.txt");
  assert.ok(!l.ar.includes("e2e-solo"));

  // the Pages screens know it in English only
  await page.goto(`${stack.base}/admin/pages?q=e2e-solo`);
  assert.deepEqual(await page.locator('.tbl tbody [data-label="Language"]').allTextContents(), ["English"]);
  await page.goto(`${stack.base}/admin/pages/edit?key=/blog/e2e-solo&lang=en`);
  assert.equal(await page.getByRole("link", { name: "Post editor" }).getAttribute("href"), `/admin/blog/edit?id=${id}&lang=en`);
  assert.equal(await page.getByText("Linked translation").count(), 0);
  assert.equal(await page.getByRole("heading", { name: "Page (both languages)" }).count(), 0);
  await page.getByRole("heading", { name: "English article" }).waitFor();
  await page.goto(`${stack.base}/admin/pages/edit?key=/blog/e2e-solo&lang=ar`);
  await page.getByText("Page not found").waitFor();
});

test("the blog admin has no sideways scroll on a phone", async () => {
  const phone = await ctx.newPage();
  try {
    for (const width of [320, 390]) {
      await phone.setViewportSize({ width, height: 800 });
      for (const p of ["/admin/blog", "/admin/blog?lang=ar", "/admin/blog?lang=en", "/admin/blog/new", `/admin/blog/edit?id=${postId}&lang=ar`, `/admin/blog/edit?id=${postId}&lang=en`]) {
        await phone.goto(stack.base + p);
        if (p.includes("/edit")) await phone.waitForSelector("form#post .rich[contenteditable]");
        assert.equal(await phone.evaluate(() => document.documentElement.scrollWidth - window.innerWidth), 0, `${p} at ${width}`);
      }
    }
  } finally {
    await phone.close();
  }
});

test("back to draft: the article leaves the site in its language only", async () => {
  await openEditor("ar");
  await page.selectOption('form#post [name="status"]', "draft");
  const english = await stored("en");
  assert.equal(await savePost(), "");
  await until(async () => (await get("/blog/e2e-renamed")).status === 404, "the Arabic page to go");
  await until(async () => !(await html("/blog")).includes("e2e-renamed"), "the article to leave /blog");
  await until(async () => !(await sitemap()).includes("/blog/e2e-renamed"), "the article to leave sitemap.xml");
  assert.deepEqual(await stored("en"), english);
  assert.equal((await get("/en/blog/e2e-post")).status, 200, "the English article stays");
  assert.ok((await html("/en/blog")).includes('href="/en/blog/e2e-post"') && (await sitemap()).includes("/en/blog/e2e-post"));
  const half = await until(async () => {
    const x = await llms();
    return !x.ar.includes("e2e-") && x;
  }, "the article to leave llms.txt");
  assert.ok(half.en.includes("/en/blog/e2e-post"));

  await openEditor("en");
  await page.selectOption('form#post [name="status"]', "draft");
  assert.equal(await savePost(), "");
  await until(async () => (await get("/en/blog/e2e-post")).status === 404, "the English page to go");
  const l = await until(async () => {
    const x = await llms();
    return !/e2e-(post|renamed)/.test(x.text) && x;
  }, "both to leave llms.txt");
  assert.equal(l.ar.split("\n").filter((x) => x.startsWith("- [")).length, 6, "the six imported articles stay");
  assert.equal((await get("/authors/e2e-writer")).status, 200, "the author page stays");
});

test("with a Blob store connected, pictures need alt text before they upload, and the route gives a permit for pictures only", async () => {
  // a made-up token: a permit is signed locally with it, and nothing in this test reaches the store
  const token = ["vercel", "blob", "rw", "e2estore", "local-test-only"].join("_");
  const s2 = await startStack({ env: { BLOB_READ_WRITE_TOKEN: token } });
  const p2 = await ctx.newPage();
  try {
    await fetch(s2.base + "/blog"); // the import
    await p2.goto(`${s2.base}/admin/blog/edit?id=1&lang=ar`);
    await p2.waitForSelector("form#post .rich");
    assert.equal(await p2.getByText(UPLOAD_OFF).count(), 0, "upload is on");
    await p2.getByLabel("Cover: choose a file").waitFor();
    const panel = p2.locator("form#post");
    // not in a list: the editor says where a picture can go
    await panel.locator(".rich li").first().click();
    await panel.getByRole("button", { name: "Insert an image" }).click();
    await panel.getByText("Put the cursor in a plain paragraph", { exact: false }).waitFor();
    await panel.locator(".rich p").first().click();
    await panel.getByRole("button", { name: "Insert an image" }).click();
    const go = panel.getByRole("button", { name: "Upload and insert" });
    assert.ok(await go.isDisabled(), "nothing to upload yet");
    await panel.getByLabel("Image file").setInputFiles({ name: "Chart 1.png", mimeType: "image/png", buffer: PNG });
    assert.ok(await go.isDisabled(), "a picture without a description does not upload");
    await panel.getByText("Describe the image to insert it", { exact: false }).waitFor();
    await panel.getByLabel("Description of the image (alt text, required)").fill("رسم بياني للعائد");
    assert.ok(await go.isEnabled());

    // the whole browser path: a permit from the admin, then the file to the store (Vercel's API, answered here)
    const stored = "https://e2estore.public.blob.vercel-storage.com/blog/posts/chart-1-Xy7Qz.png";
    const sent = [];
    await p2.route("https://vercel.com/api/blob/**", async (r) => {
      const req = r.request();
      if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "PUT" } });
      const h = await req.allHeaders();
      sent.push({ method: req.method(), url: req.url(), auth: h.authorization ?? "", size: Number(h["x-content-length"]) });
      await r.fulfill({
        status: 200,
        headers: { "access-control-allow-origin": "*", "content-type": "application/json" },
        body: JSON.stringify({ url: stored, downloadUrl: `${stored}?download=1`, pathname: "blog/posts/chart-1-Xy7Qz.png", contentType: "image/png", contentDisposition: 'inline; filename="chart-1-Xy7Qz.png"' }),
      });
    });
    await go.click();
    await panel.locator(`.rich img[src="${stored}"]`).waitFor();
    assert.equal(sent.length, 1);
    assert.equal(sent[0].method, "PUT");
    assert.equal(new URL(sent[0].url).searchParams.get("pathname"), "blog/posts/chart-1.png");
    assert.match(sent[0].auth, /^Bearer vercel_blob_client_e2estore_/, "the file goes with the permit, never with the store token");
    assert.equal(sent[0].size, PNG.length);
    await p2.locator("form#post").getByRole("button", { name: "Save post", exact: true }).click();
    await p2.waitForSelector('form#post [role="status"]:has-text("Saved"), form#post [role="alert"]:not(:empty)');
    assert.equal((await p2.locator('form#post [role="alert"]').allTextContents()).join(" ").trim(), "");
    const saved = (await s2.sql("select body from post_translations where post_id = 1 and lang = 'ar'")).rows[0].body;
    assert.deepEqual(saved.content.find((n) => n.type === "image"), { type: "image", attrs: { src: stored, alt: "رسم بياني للعائد", width: 1, height: 1 } });

    const auth = `Basic ${Buffer.from(`${ADMIN.username}:${ADMIN.password}`).toString("base64")}`;
    const ask = (body, headers = {}) =>
      fetch(`${s2.base}/admin/blog/upload`, { method: "POST", headers: { authorization: auth, "content-type": "application/json", ...headers }, body: JSON.stringify(body) });
    const permit = (pathname) => ask({ type: "blob.generate-client-token", payload: { pathname, clientPayload: null, multipart: false } });
    const res = await permit("blog/posts/chart-1.png");
    assert.equal(res.status, 200);
    const { clientToken } = await res.json();
    const prefix = "vercel_blob_client_e2estore_";
    assert.ok(clientToken.startsWith(prefix));
    const signed = Buffer.from(clientToken.slice(prefix.length), "base64").toString();
    const claims = JSON.parse(Buffer.from(signed.slice(signed.indexOf(".") + 1), "base64").toString());
    assert.equal(claims.pathname, "blog/posts/chart-1.png");
    assert.deepEqual(claims.allowedContentTypes, ["image/png", "image/jpeg", "image/webp", "image/avif"]);
    assert.equal(claims.maximumSizeInBytes, 8 * 1024 * 1024);
    assert.equal(claims.addRandomSuffix, true);
    assert.equal(claims.allowOverwrite, false, "an upload never replaces a picture");
    assert.equal(claims.cacheControlMaxAge, 365 * 24 * 3600);
    assert.ok(claims.validUntil > Date.now() && claims.validUntil <= Date.now() + 11 * 60_000, "the permit expires within minutes");
    assert.equal(claims.onUploadCompleted, undefined, "no callback into the admin");

    for (const bad of ["blog/posts/x.svg", "blog/../x.png", "other/x.png", "blog/posts/x.png.html"]) assert.equal((await permit(bad)).status, 400, bad);
    assert.equal((await ask({ type: "blob.upload-completed", payload: { blob: {} } })).status, 400, "no upload callbacks");
    assert.equal((await ask({ type: "blob.generate-client-token", payload: { pathname: "blog/posts/a.png" } }, { origin: "https://evil.example" })).status, 403);
    assert.equal((await fetch(`${s2.base}/admin/blog/upload`, { method: "POST", body: "{}" })).status, 401);
  } finally {
    await p2.close();
    await s2.stop();
  }
});
