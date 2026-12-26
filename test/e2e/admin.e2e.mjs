// End-to-end check of /admin/pages and /admin/redirects against Omar's acceptance list, on a local stack
// (PGlite + `next start`, see stack.mjs) driven by headless Chromium. Not part of `node --test test/*.test.mjs`.
// Run after `npm run build`:
//   PLAYWRIGHT_CORE=<path to a playwright-core package> CHROMIUM=<chrome-headless-shell binary> node --test test/e2e/admin.e2e.mjs
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test as nodeTest } from "node:test";
import { metaTags, readPage } from "../site.mjs";
import { ADMIN, startStack } from "./stack.mjs";

const { chromium } = await import(`${process.env.PLAYWRIGHT_CORE}/index.mjs`);

// a made-up Blob token: upload permits are signed locally with it, and the store itself is answered in the browser
const TOKEN = ["vercel", "blob", "rw", "e2estore", "local-test-only"].join("_");
// the default share card (1200×630) stands in for every picture of the store
const CARD = fs.readFileSync(new URL("../../public/og-default.png", import.meta.url));
const fixture = (f) => fs.readFileSync(new URL(`../fixtures/${f}`, import.meta.url), "utf8");

let stack, browser, ctx, page;
before(async () => {
  stack = await startStack({ env: { BLOB_READ_WRITE_TOKEN: TOKEN } });
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM });
  ctx = await browser.newContext({ httpCredentials: ADMIN, viewport: { width: 1440, height: 900 } });
  await ctx.route(/^https:\/\/[a-z0-9-]+\.public\.blob\.vercel-storage\.com\//, (r) => r.fulfill({ status: 200, contentType: "image/png", body: CARD }));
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
// Next's route announcer is a role="alert" too: after a save it may read out the page title
const ALERT = '[role="alert"]:not(#__next-route-announcer__)';
async function save(p = page, button = "Save") {
  await p.getByRole("button", { name: button, exact: true }).click();
  await p.waitForSelector(`[role="status"]:has-text("Saved"), ${ALERT}:not(:empty)`);
  return (await p.locator(ALERT).allTextContents()).join(" ").trim();
}

test("the Pages list shows every URL", async () => {
  await page.goto(`${stack.base}/admin/pages`);
  await page.getByText(/98 of 98/).waitFor();
  await page.goto(`${stack.base}/admin/pages?lang=en&type=service`);
  await page.getByText(/8 of 98/).waitFor();
});

/** Answers Vercel's Blob API in the browser: every upload "lands" at `url`. Returns the requests it got. */
async function fakeStore(p, url) {
  const sent = [];
  await p.route("https://vercel.com/api/blob/**", async (r) => {
    const req = r.request();
    if (req.method() === "OPTIONS") return r.fulfill({ status: 204, headers: { "access-control-allow-origin": "*", "access-control-allow-headers": "*", "access-control-allow-methods": "PUT" } });
    sent.push({ method: req.method(), url: req.url() });
    const pathname = new URL(url).pathname.slice(1);
    await r.fulfill({
      status: 200,
      headers: { "access-control-allow-origin": "*", "content-type": "application/json" },
      body: JSON.stringify({ url, downloadUrl: `${url}?download=1`, pathname, contentType: "image/png", contentDisposition: `inline; filename="${pathname.split("/").pop()}"` }),
    });
  });
  return sent;
}

test("social sharing: the fields become the page's Open Graph and Twitter tags; a share image needs alt text", async () => {
  const stored = "https://e2estore.public.blob.vercel-storage.com/og/seo-card-Ab12x.png";
  const sent = await fakeStore(page, stored);
  await edit("/services/seo", "en");
  const card = page.getByTestId("share-card");
  // the preview starts from the meta tags and the default card
  assert.equal(await card.locator("b").innerText(), await page.inputValue('[name="metaTitle"]'));
  assert.match(await card.locator("img").getAttribute("src"), /\/og-default\.png$/);
  await page.getByText("Image: the default OGP card").waitFor();
  const title = "SEO that brings customers from Google | Share test";
  const text = "Technical SEO, Arabic and English content and Google Maps: the shared description.";
  await page.fill('[name="ogTitle"]', title);
  await page.fill('[name="ogDescription"]', text);
  assert.equal(await card.locator("b").innerText(), title, "the preview follows the typing");
  assert.equal(await card.locator("p").innerText(), text);
  await page.getByLabel("Share image: choose a file").setInputFiles({ name: "SEO Card.png", mimeType: "image/png", buffer: CARD });
  await card.locator(`img[src="${stored}"]`).waitFor();
  assert.equal(new URL(sent[0].url).searchParams.get("pathname"), "og/seo-card.png", "uploaded to the share-image folder");
  await page.getByText("(1200 × 630 px)").waitFor();

  assert.match(await save(), /alt text/, "a share image without alt text is refused");
  const stored0 = (await stack.sql("select og_image from page_translations where page_key = '/services/seo' and lang = 'en'")).rows[0];
  assert.equal(stored0?.og_image ?? null, null, "nothing stored");
  await page.fill('[name="ogImageAlt"]', "OGP card: SEO in Saudi Arabia");
  assert.equal(await save(), "");

  const h = await html("/en/services/seo");
  const m = metaTags(h);
  const pick = (...keys) => Object.fromEntries(keys.map((k) => [k, m[k]?.join(" | ")]));
  assert.deepEqual(pick("og:type", "og:title", "og:description", "og:image", "og:image:width", "og:image:height", "og:image:alt"), {
    "og:type": "website",
    "og:title": title,
    "og:description": text,
    "og:image": stored,
    "og:image:width": "1200",
    "og:image:height": "630",
    "og:image:alt": "OGP card: SEO in Saudi Arabia",
  });
  assert.deepEqual(pick("twitter:card", "twitter:title", "twitter:description", "twitter:image", "twitter:image:alt"), {
    "twitter:card": "summary_large_image",
    "twitter:title": title,
    "twitter:description": text,
    "twitter:image": stored,
    "twitter:image:alt": "OGP card: SEO in Saudi Arabia",
  });
  assert.notEqual(readPage(h).title, title, "the search title stays the meta title");
  assert.match(metaTags(await html("/services/seo"))["og:image"][0], /\/og-default\.png$/, "the Arabic page keeps its own (default) image");

  // removing the image goes back to the default card; the title stays
  await edit("/services/seo", "en");
  await page.locator("#wrap-ogImage").getByRole("button", { name: "Remove" }).click();
  await page.getByText("Image: the default OGP card").waitFor();
  assert.equal(await save(), "");
  const back = metaTags(await html("/en/services/seo"));
  assert.match(back["og:image"][0], /\/og-default\.png$/);
  assert.equal(back["og:image:width"][0], "1200");
  assert.equal(back["og:title"][0], title);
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

test("a page refresh under an open editor does not let it overwrite what someone else saved", async () => {
  const other = await ctx.newPage();
  await edit("/process", "ar");
  await edit("/process", "ar", other);
  await other.fill('[name="metaTitle"]', "منهجية العمل: الثالث | OGP");
  assert.equal(await save(other), "");
  const mine = await page.inputValue('[name="metaTitle"]');
  // saving the schema type refreshes this page with what is stored now
  await page.getByRole("button", { name: "Save schema type" }).click();
  await page.locator('[role="status"]:has-text("Saved.")').waitFor();
  assert.equal(await page.inputValue('[name="metaTitle"]'), mine, "the fields stay as they were loaded");
  await page.getByRole("button", { name: "Save", exact: true }).click();
  await page.locator(ALERT).filter({ hasText: /Someone saved/ }).waitFor();
  assert.equal(readPage(await html("/process")).title, "منهجية العمل: الثالث | OGP");
  await other.close();
});

test("restoring the first version brings back the default title and URL", async () => {
  await edit("/services/seo", "ar");
  const restore = page.getByRole("button", { name: "Restore" });
  assert.ok((await restore.count()) >= 2);
  // (no confirmation box here: a dialog handler left over would also answer the next test's box)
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

test("robots.txt: edited in /admin/files and served as saved; bad lines refused; the Sitemap line kept; Disallow: / needs a confirmation; reset", async () => {
  const DEFAULT = fixture("robots.txt");
  const robots = async () => (await fetch(`${stack.base}/robots.txt`)).text();
  assert.equal(await robots(), DEFAULT);
  await page.goto(`${stack.base}/admin/files`);
  const form = page.locator("form", { has: page.getByRole("heading", { name: "robots.txt", exact: true }) });
  const box = form.locator('textarea[name="text"]');
  assert.equal(await box.inputValue(), DEFAULT);
  const saveIt = () => form.getByRole("button", { name: "Save robots.txt" }).click();

  await box.fill("User-agent: *\nDisallow: /admin\nNoindex: /x\n");
  await saveIt();
  await form.getByRole("alert").filter({ hasText: /Line 3: .*Noindex/ }).waitFor();
  assert.equal(await robots(), DEFAULT, "a refused text is not served");
  assert.equal(await box.inputValue(), "User-agent: *\nDisallow: /admin\nNoindex: /x\n", "the text stays to be fixed");

  await box.fill("User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /tmp/\n");
  await saveIt();
  await form.getByRole("status").filter({ hasText: "Saved" }).waitFor();
  await form.getByText("was added back").waitFor();
  const saved = "User-agent: *\nDisallow: /admin\nDisallow: /api/\nDisallow: /tmp/\n\nSitemap: https://www.ogpdigital.com/sitemap.xml\n";
  assert.equal(await robots(), saved, "served at once, with the Sitemap line back");
  assert.equal(await box.inputValue(), saved, "the box shows what is served");
  assert.equal(await form.locator(".badge").innerText(), "Edited");

  await box.fill("User-agent: *\nDisallow: /\n");
  await saveIt();
  const warn = form.getByRole("alert").filter({ hasText: "hides the whole site" });
  await warn.waitFor();
  const anyway = warn.getByRole("button", { name: "Save anyway" });
  assert.ok(await anyway.isDisabled(), "only after ticking the box");
  assert.equal(await robots(), saved, "not saved yet");
  await warn.getByLabel("Yes, hide the whole site from search engines").check();
  await anyway.click();
  await form.getByRole("status").filter({ hasText: "Saved" }).waitFor();
  assert.equal(await robots(), "User-agent: *\nDisallow: /\n\nSitemap: https://www.ogpdigital.com/sitemap.xml\n");

  let asked = "";
  page.once("dialog", (d) => {
    asked = d.message();
    return d.accept();
  });
  await form.getByRole("button", { name: "Reset to default" }).click();
  await form.getByRole("status").filter({ hasText: "default" }).waitFor();
  assert.match(asked, /^Replace robots\.txt with the default text\?/, "asked first");
  assert.equal(await robots(), DEFAULT);
  assert.equal(await box.inputValue(), DEFAULT);
  assert.equal(await form.locator(".badge").innerText(), "Default");
  assert.equal((await stack.sql("select count(*)::int as n from site_settings where key = 'files.robots'")).rows[0].n, 0, "the default is not stored");
});

test("llms.txt: edited in /admin/files and served as saved, with the Blog section below; a missing title or HTML is refused", async () => {
  const llms = () => fetch(`${stack.base}/llms.txt`);
  const first = await (await llms()).text();
  assert.ok(first.startsWith(`${fixture("llms.txt")}\n## Blog\n`), "the default text, then the generated Blog section");
  const blog = first.slice(fixture("llms.txt").length);
  assert.match(blog, /^### Articles in Arabic$/m);
  assert.match(blog, /^- \[[^\]]+\]\(https:\/\/www\.ogpdigital\.com\/en\/blog\/roas-vs-roi\)$/m, "an imported article, under its live URL");
  await page.goto(`${stack.base}/admin/files`);
  await page.getByText("adds a Blog section below this text by itself", { exact: false }).waitFor();
  const form = page.locator("form", { has: page.getByRole("heading", { name: "llms.txt", exact: true }) });
  const box = form.locator('textarea[name="text"]');
  const saveIt = () => form.getByRole("button", { name: "Save llms.txt" }).click();
  await box.fill("OGP\n\nNo title line.\n");
  await saveIt();
  await form.getByRole("alert").filter({ hasText: 'start with "# "' }).waitFor();
  await box.fill("# OGP\n\n<b>Bold</b> text\n");
  await saveIt();
  await form.getByRole("alert").filter({ hasText: /Line 3: HTML/ }).waitFor();
  const text = "# OGP — Online Growth Partner\n\n> A performance marketing agency in Riyadh (test summary).\n\n- Site: <https://www.ogpdigital.com/>\n";
  await box.fill(text);
  await saveIt();
  await form.getByRole("status").filter({ hasText: "Saved" }).waitFor();
  const res = await llms();
  assert.equal(res.headers.get("content-type"), "text/plain; charset=utf-8");
  assert.equal(await res.text(), `${text}${blog}`, "the saved text as typed, then the same Blog section");
  assert.equal(await form.locator('textarea[name="text"]').inputValue(), text, "the editor holds the edited part only");
});

test("sitemap rules: a page type left out leaves sitemap.xml but stays indexable; this screen and Pages say why", async () => {
  const industries = (urls) => urls.filter((u) => /^(\/en)?\/industries\/[a-z-]+$/.test(u));
  assert.equal(industries(await sitemap()).length, 8);
  await page.goto(`${stack.base}/admin/files`);
  const rules = page.locator("form", { has: page.getByRole("heading", { name: "Sitemap rules" }) });
  await rules.getByLabel(/^Industry \(4\)/).check();
  await rules.getByRole("button", { name: "Save rules" }).click();
  await rules.getByRole("status").filter({ hasText: "Saved" }).waitFor();
  const urls = await sitemap();
  assert.deepEqual(industries(urls), [], "no industry page in sitemap.xml");
  assert.ok(urls.includes("/industries") && urls.includes("/en/industries"), "the Industries hub is a hub page: still listed");
  assert.equal(readPage(await html("/en/industries/education")).robots, undefined, "still indexable");
  assert.equal((await stack.sql("select value from site_settings where key = 'sitemap.exclude_types'")).rows[0].value, "industry");

  const out = page.locator("table.tbl tbody tr", { hasText: "/en/industries/education" });
  await out.waitFor();
  await out.getByText("Industry pages left out").waitFor();
  await page.goto(`${stack.base}/admin/pages?type=industry&lang=en`);
  await page.getByText(/4 of 98/).waitFor();
  assert.equal(await page.locator("table.tbl tbody tr", { hasText: "not in sitemap" }).count(), 4, "the Pages badges agree");

  await page.goto(`${stack.base}/admin/files`);
  await rules.getByLabel(/^Industry \(4\)/).uncheck();
  await rules.getByRole("button", { name: "Save rules" }).click();
  await rules.getByRole("status").filter({ hasText: "Saved" }).waitFor();
  assert.equal(industries(await sitemap()).length, 8, "back in sitemap.xml");
  assert.equal((await stack.sql("select count(*)::int as n from site_settings where key = 'sitemap.exclude_types'")).rows[0].n, 0);
});
