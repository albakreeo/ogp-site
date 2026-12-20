// End-to-end check of /admin/pages and /admin/redirects against Omar's acceptance list, on a local stack
// (PGlite + `next start`, see stack.mjs) driven by headless Chromium. Not part of `node --test test/*.test.mjs`.
// Run after `npm run build`:
//   PLAYWRIGHT_CORE=<path to a playwright-core package> CHROMIUM=<chrome-headless-shell binary> node --test test/e2e/admin.e2e.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test as nodeTest } from "node:test";
import { readPage } from "../site.mjs";
import { ADMIN, startStack } from "./stack.mjs";

const { chromium } = await import(`${process.env.PLAYWRIGHT_CORE}/index.mjs`);

let stack, browser, ctx, page;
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
        await page.screenshot({ path: `${process.env.E2E_SHOTS}/${name.replace(/[^a-z0-9]+/gi, "-").slice(0, 60)}.png`, fullPage: true }).catch(() => {});
      }
      throw err;
    }
  });

const html = async (p) => (await fetch(stack.base + p)).text();
const head = (p) => fetch(stack.base + p, { redirect: "manual" });
/** Where a redirect points (the Location header may be relative). */
const target = (res) => {
  const u = new URL(res.headers.get("location"), stack.base);
  return u.pathname + u.search;
};
const sitemap = async () => [...(await html("/sitemap.xml")).matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
const jsonLd = (h) => [...h.matchAll(/<script type="application\/ld\+json"[^>]*>(.*?)<\/script>/gs)].map((m) => JSON.parse(m[1]));
const routes = () => new Promise((r) => setTimeout(r, 1200)); // the proxy re-reads its route table every 500 ms here

async function edit(key, lang, p = page) {
  await p.goto(`${stack.base}/admin/pages/edit?key=${encodeURIComponent(key)}&lang=${lang}`);
  await p.waitForSelector('form textarea[name="metaTitle"], form input[name="metaTitle"]');
}
async function save(p = page, button = "Save") {
  await p.getByRole("button", { name: button, exact: true }).click();
  await p.waitForSelector('[role="status"]:has-text("Saved"), [role="alert"]:not(:empty)');
  return (await p.locator('[role="alert"]').allTextContents()).join(" ").trim();
}

test("the Pages list shows every URL", async () => {
  await page.goto(`${stack.base}/admin/pages`);
  await page.getByText(/98 of 98/).waitFor();
  await page.goto(`${stack.base}/admin/pages?lang=en&type=service`);
  await page.getByText(/8 of 98/).waitFor();
});

test("1. a new meta title for /services/seo is in the page source right after saving", async () => {
  await edit("/services/seo", "ar");
  await page.fill('[name="metaTitle"]', "تحسين محركات البحث في الرياض: اختبار | OGP");
  assert.equal(await save(), "");
  const d = readPage(await html("/services/seo"));
  assert.equal(d.title, "تحسين محركات البحث في الرياض: اختبار | OGP");
  assert.equal(d.ogTitle, d.title);
  const row = (await stack.sql("select meta_title, meta_description, h1, path from page_translations where page_key = '/services/seo' and lang = 'ar'")).rows[0];
  assert.deepEqual({ ...row, meta_title: undefined }, { meta_title: undefined, meta_description: null, h1: null, path: null }, "unchanged fields stay on the code default");
});

test("4. three questions added to a page without FAQ show on it and in FAQPage schema", async () => {
  const qs = [1, 2, 3].map((n) => ({ q: `سؤال تجريبي ${n}؟`, a: `جواب تجريبي رقم ${n}.` }));
  await edit("/work/drive-7", "ar");
  for (const _ of qs) await page.getByRole("button", { name: "Add question" }).click();
  const items = page.locator(".faq-item");
  for (const [n, x] of qs.entries()) {
    await items.nth(n).locator("input").fill(x.q);
    await items.nth(n).locator("textarea").fill(x.a);
  }
  assert.equal(await save(), "");
  const h = await html("/work/drive-7");
  for (const x of qs) assert.ok(h.includes(x.q) && h.includes(x.a), x.q);
  const faq = jsonLd(h).find((d) => d["@type"] === "FAQPage");
  assert.deepEqual(faq.mainEntity.map((m) => [m.name, m.acceptedAnswer.text]), qs.map((x) => [x.q, x.a]));
  assert.equal(readPage(await html("/en/work/drive-7")).jsonLd.some((x) => x.startsWith("FAQPage")), false, "the English page is untouched");
});

test("5. editing the English page leaves the Arabic one as it was, and hreflang links both", async () => {
  const arBefore = readPage(await html("/services/paid-ads"));
  await edit("/services/paid-ads", "en");
  await page.fill('[name="metaTitle"]', "Paid Ads Management in Riyadh | E2E | OGP");
  await page.fill('[name="h1"]', "Paid advertising that pays back, tested");
  assert.equal(await save(), "");
  const en = readPage(await html("/en/services/paid-ads"));
  assert.equal(en.title, "Paid Ads Management in Riyadh | E2E | OGP");
  assert.ok((await html("/en/services/paid-ads")).includes("Paid advertising that pays back, tested"));
  assert.deepEqual(readPage(await html("/services/paid-ads")), arBefore);
  assert.deepEqual(Object.keys(en.hreflang).sort(), ["ar", "en", "x-default"]);
});

test("3. a noindex page carries noindex and leaves sitemap.xml", async () => {
  assert.ok((await sitemap()).includes("/en/about"));
  await edit("/about", "en");
  await page.selectOption('[name="noindex"]', "noindex");
  assert.equal(await save(), "");
  assert.equal(readPage(await html("/en/about")).robots, "noindex, follow");
  const urls = await sitemap();
  assert.ok(!urls.includes("/en/about") && urls.includes("/about"));
  assert.deepEqual(readPage(await html("/about")).hreflang, {}, "no hreflang pair while one language is noindex");
});

test("2. a new URL answers, and the old one returns a 301 to it", async () => {
  await edit("/services/seo", "ar");
  await page.fill('[name="path"]', "/services/seo-riyadh");
  assert.equal(await save(), "");
  await page.getByText("/services/seo → /services/seo-riyadh").waitFor();
  await routes();
  const old = await head("/services/seo?utm_source=x");
  assert.equal(old.status, 301);
  assert.equal(target(old), "/services/seo-riyadh?utm_source=x");
  const moved = readPage(await html("/services/seo-riyadh"));
  assert.equal(moved.title, "تحسين محركات البحث في الرياض: اختبار | OGP");
  assert.equal(moved.canonical, "https://www.ogpdigital.com/services/seo-riyadh");
  assert.equal(readPage(await html("/en/services/seo")).hreflang.ar, "https://www.ogpdigital.com/services/seo-riyadh");
  const home = await html("/");
  assert.ok(home.includes('href="/services/seo-riyadh"') && !home.includes('href="/services/seo"'), "menus link to the new URL");
  const urls = await sitemap();
  assert.ok(urls.includes("/services/seo-riyadh") && !urls.includes("/services/seo"));
});

test("two pages cannot share a URL", async () => {
  await edit("/services/cro", "ar");
  await page.fill('[name="path"]', "/services/seo-riyadh");
  assert.match(await save(), /already the address/);
});

test("Redirects screen: add a 301, refuse loops and live pages", async () => {
  await page.goto(`${stack.base}/admin/redirects`);
  await page.getByText("/services/seo → /services/seo-riyadh").or(page.getByText("/services/seo-riyadh")).first().waitFor();
  await page.fill('[name="from"]', "/old-offer");
  await page.fill('[name="to"]', "/free-audit");
  await page.getByRole("button", { name: "Add redirect" }).click();
  await page.locator("td, li, div").filter({ hasText: /^\/old-offer$/ }).first().waitFor();
  await routes();
  const r = await head("/old-offer");
  assert.equal(r.status, 301);
  assert.equal(target(r), "/free-audit");
  // old-site file addresses and Arabic addresses fire too
  for (const [from, to] of [["/old-page.html", "/services"], ["/عروض-قديمة", "/free-audit"]]) {
    await page.fill('[name="from"]', from);
    await page.fill('[name="to"]', to);
    await page.getByRole("button", { name: "Add redirect" }).click();
    await page.locator("td, li, div").filter({ hasText: new RegExp(`^${from.replace(".", "\\.")}$`) }).first().waitFor();
  }
  await routes();
  const html301 = await head("/old-page.html?ref=1");
  assert.equal(html301.status, 301);
  assert.equal(target(html301), "/services?ref=1");
  const ar301 = await head(encodeURI("/عروض-قديمة"));
  assert.equal(ar301.status, 301);
  assert.equal(target(ar301), "/free-audit");
  await page.fill('[name="from"]', "/free-audit");
  await page.fill('[name="to"]', "/old-offer");
  await page.getByRole("button", { name: "Add redirect" }).click();
  await page.locator('[role="alert"]').filter({ hasText: /live page/ }).waitFor();
});

test("two editors saving the same page get a conflict warning", async () => {
  const other = await ctx.newPage();
  await edit("/process", "ar");
  await edit("/process", "ar", other);
  await page.fill('[name="metaTitle"]', "منهجية العمل: الأول | OGP");
  assert.equal(await save(), "");
  await other.fill('[name="metaTitle"]', "منهجية العمل: الثاني | OGP");
  assert.match(await save(other), /Someone saved/);
  assert.equal(await save(other, "Save anyway"), "");
  assert.equal(readPage(await html("/process")).title, "منهجية العمل: الثاني | OGP");
  await other.close();
});

test("restoring the first version brings back the default title and URL", async () => {
  await edit("/services/seo", "ar");
  const restore = page.getByRole("button", { name: "Restore" });
  assert.ok((await restore.count()) >= 2);
  page.once("dialog", (d) => d.accept());
  await restore.last().click();
  await page.waitForURL(/restored/);
  await routes();
  const d = readPage(await html("/services/seo"));
  assert.equal(d.status ?? 200, 200);
  assert.equal(d.canonical, "https://www.ogpdigital.com/services/seo");
  assert.notEqual(d.title, "تحسين محركات البحث في الرياض: اختبار | OGP");
  const back = await head("/services/seo-riyadh");
  assert.equal(back.status, 301);
  assert.equal(target(back), "/services/seo");
});
