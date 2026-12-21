// Every public URL keeps its address, SEO tags, structured data and lead form.
// Record a new baseline on purpose only: `npm run build && UPDATE_BASELINE=1 node --test test/*.test.mjs`.
// `text` and `links` are hashes of the visible words and the link targets: DUMP_TEXT=<dir> writes the words of
// every page to files, so two builds can be compared with diff when a hash changes.
import assert from "node:assert/strict";
import fs from "node:fs";
import { after, before, test } from "node:test";
import path from "node:path";
import { readPage, startSite, visibleText } from "./site.mjs";

const FILE = new URL("./baseline.json", import.meta.url);
const HEADERS = ["x-content-type-options", "x-frame-options", "referrer-policy", "permissions-policy", "content-security-policy-report-only"];
let site;
before(async () => {
  site = await startSite();
});
after(() => site?.stop());

async function snapshot() {
  const sitemap = await (await fetch(`${site.base}/sitemap.xml`)).text();
  const paths = [...sitemap.matchAll(/<loc>(.*?)<\/loc>/g)].map((m) => new URL(m[1]).pathname);
  const home = await fetch(site.base);
  const pages = {};
  for (const p of paths) {
    const res = await fetch(site.base + p);
    const html = await res.text();
    pages[p] = { status: res.status, ...readPage(html) };
    if (process.env.DUMP_TEXT) {
      fs.mkdirSync(process.env.DUMP_TEXT, { recursive: true });
      fs.writeFileSync(path.join(process.env.DUMP_TEXT, `${p.replace(/\//g, "_") || "_"}.txt`), visibleText(html).replace(/([.!?؟:|]) /g, "$1\n"));
    }
  }
  return {
    headers: Object.fromEntries(HEADERS.map((h) => [h, home.headers.get(h)])),
    llms: (await (await fetch(`${site.base}/llms.txt`)).text()).length > 500,
    notFound: (await fetch(`${site.base}/no-such-page`)).status,
    pages,
  };
}

test("the public URLs match the recorded baseline", async (t) => {
  const now = await snapshot();
  if (process.env.UPDATE_BASELINE) fs.writeFileSync(FILE, `${JSON.stringify(now, null, 1)}\n`);
  const was = JSON.parse(fs.readFileSync(FILE, "utf8"));
  assert.deepEqual(Object.keys(was.pages).filter((p) => !now.pages[p]), [], "pages that left the sitemap");
  assert.deepEqual({ ...now, pages: 0 }, { ...was, pages: 0 });
  for (const p of Object.keys(was.pages)) await t.test(p, () => assert.deepEqual(now.pages[p], was.pages[p]));
});

/** A blog post: each language is a separate article, with no hreflang to the other. */
const isPost = (p) => /^(\/en)?\/blog\/(?!category\/)[a-z0-9-]+$/.test(p);

test("every page has one H1, a canonical, both languages (posts: none) and the lead form", async () => {
  const { pages } = await snapshot();
  assert.ok(Object.keys(pages).filter(isPost).length >= 12, "the posts are in the sitemap");
  for (const [p, d] of Object.entries(pages)) {
    assert.equal(d.status, 200, p);
    assert.equal(d.h1, 1, p);
    assert.ok(d.title && d.description && d.canonical && d.gtm, p);
    assert.equal(d.canonical, `https://www.ogpdigital.com${p === "/" ? "" : p}`, `${p} is canonical to itself`);
    assert.deepEqual(Object.keys(d.hreflang).sort(), isPost(p) ? [] : ["ar", "en", "x-default"], p);
    if (!p.endsWith("/privacy")) assert.deepEqual(d.formFields, ["company", "name required", "phone required", "email", "site", "need", "consent required"], p);
  }
});

test("a post's language switch (header button and mobile menu) goes to the blog in the other language; other pages keep their pair", async () => {
  const switches = async (p) => [...(await (await fetch(site.base + p)).text()).matchAll(/<a\b[^>]*\shref="([^"]*)"[^>]*\shrefLang="(ar|en)"/gi)].map((m) => `${m[2]} ${m[1]}`);
  assert.deepEqual(await switches("/blog/roas-vs-roi"), ["en /en/blog", "en /en/blog"]);
  assert.deepEqual(await switches("/en/blog/roas-vs-roi"), ["ar /blog", "ar /blog"]);
  assert.deepEqual(await switches("/blog/category/paid-advertising"), ["en /en/blog/category/paid-advertising", "en /en/blog/category/paid-advertising"]);
  assert.deepEqual(await switches("/en/services/seo"), ["ar /services/seo", "ar /services/seo"]);
});
